import mongoose from 'mongoose';
import { Router } from 'express';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingleImage } from '../middleware/upload.js';
import { uploadImageBuffer } from '../config/cloudinary.js';
import { findPossibleDuplicate, generateEcoSuggestion } from '../utils/ecoSignal.js';

const router = Router();
const GREEN_POINTS_PER_VERIFIED_REPORT = 20;

async function generateTrackingId() {
  const count = await Issue.countDocuments();
  let num = 2051 + count;
  while (await Issue.exists({ trackingId: `GC-${num}` })) {
    num += 1;
  }
  return `GC-${num}`;
}

async function findIssueByIdOrTracking(idParam) {
  if (/^GC-\d+$/i.test(idParam)) {
    return Issue.findOne({ trackingId: idParam.toUpperCase() })
      .populate('reportedBy', 'name role email department')
      .populate('assignedTo', 'name role email specialty');
  }
  if (!mongoose.isValidObjectId(idParam)) {
    const err = new Error('Invalid issue ID format.');
    err.status = 400;
    throw err;
  }
  return Issue.findById(idParam)
    .populate('reportedBy', 'name role email department')
    .populate('assignedTo', 'name role email specialty');
}

function serializeIssue(issue, currentUserId) {
  const supportedBy = (issue.supportedBy || []).map((id) => id.toString());
  return {
    id: issue.trackingId,
    _id: issue._id,
    title: issue.title,
    description: issue.description,
    category: issue.category,
    building: issue.building,
    area: issue.area,
    priority: issue.priority,
    status: issue.status,
    reportedBy: issue.reportedBy?.name || 'Campus User',
    reportedById: issue.reportedBy?._id || issue.reportedBy,
    reportedByRole: issue.reportedBy?.role || 'student',
    assignedTo: issue.assignedTo?.name || null,
    assignedToId: issue.assignedTo?._id || issue.assignedTo || null,
    beforeImage: issue.beforeImage?.url || null,
    afterImage: issue.afterImage?.url || null,
    instructions: issue.instructions,
    completionNote: issue.completionNote,
    verificationNote: issue.verificationNote,
    dueDate: issue.dueDate,
    supporters: supportedBy.length,
    supportedByMe: currentUserId ? supportedBy.includes(currentUserId.toString()) : false,
    possibleDuplicateOf: issue.possibleDuplicateOf,
    duplicateReason: issue.duplicateReason,
    duplicateStatus: issue.duplicateStatus,
    pointsAwarded: issue.pointsAwarded,
    ecoSuggestion: issue.ecoSuggestion,
    checklist: issue.checklist,
    timeline: issue.timeline,
    createdAt: issue.createdAt,
    updatedAt: issue.updatedAt,
    resolvedAt: issue.resolvedAt,
  };
}

// Campus-wide read-only map feed for all authenticated roles.
// Never exposes private reporter identity/contact details and keeps GET /api/issues role-scoped.
router.get('/map', protect, async (req, res, next) => {
  try {
    const role = req.user.role;
    const docs = await Issue.find({ status: { $ne: 'Duplicate Confirmed' } })
      .sort({ createdAt: -1 })
      .select('trackingId title description category building area priority status assignedTo createdAt updatedAt resolvedAt')
      .populate('assignedTo', 'name');

    const issues = docs.map((issue) => {
      const assignedId = issue.assignedTo?._id?.toString() || null;
      const isAssignedToMe = role === 'maintenance' && assignedId === req.user._id.toString();
      const base = {
        id: issue.trackingId,
        title: issue.title,
        description: issue.description,
        category: issue.category,
        building: issue.building,
        area: issue.area,
        status: issue.status,
        createdAt: issue.createdAt,
        updatedAt: issue.updatedAt,
        resolvedAt: issue.resolvedAt,
        isAssignedToMe,
        canOpenDetails: role === 'maintenance' ? isAssignedToMe : true,
      };

      if (role === 'admin') {
        return {
          ...base,
          priority: issue.priority,
          assignedTo: issue.assignedTo?.name || null,
        };
      }
      if (role === 'maintenance') {
        return {
          ...base,
          assignedTo: issue.assignedTo?.name || null,
        };
      }
      return base;
    });

    return res.json({ issues });
  } catch (err) {
    return next(err);
  }
});

// List issues (role-scoped per PRD)
router.get('/', protect, async (req, res, next) => {
  try {
    const query = {};
    if (req.user.role === 'maintenance') {
      query.assignedTo = req.user._id;
    }

    if (req.query.category && req.query.category !== 'all') {
      query.category = req.query.category;
    }
    if (req.query.status && req.query.status !== 'all') {
      query.status = req.query.status;
    }
    if (req.query.priority && req.query.priority !== 'all') {
      query.priority = req.query.priority;
    }

    const docs = await Issue.find(query)
      .sort({ createdAt: -1 })
      .populate('reportedBy', 'name role email department')
      .populate('assignedTo', 'name role email specialty');

    return res.json({
      issues: docs.map((doc) => serializeIssue(doc, req.user._id)),
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (
      req.user.role === 'maintenance' &&
      issue.assignedTo?._id?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: 'Access denied to unassigned task.' });
    }

    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Create issue (with optional Cloudinary image upload + EcoSignal duplicate check)
router.post(
  '/',
  protect,
  authorize('student', 'faculty', 'admin'),
  uploadSingleImage,
  async (req, res, next) => {
    try {
      const { title, description, category, building, area } = req.body;
      if (!title?.trim() || !description?.trim() || !category || !building?.trim() || !area?.trim()) {
        return res.status(400).json({
          message: 'Title, description, category, building, and area are required.',
        });
      }

      if (!['Water', 'Electricity', 'Waste', 'GreenCare'].includes(category)) {
        return res.status(400).json({ message: 'Invalid issue category.' });
      }

      let beforeImage = { url: '', publicId: '' };
      if (req.file) {
        beforeImage = await uploadImageBuffer(req.file.buffer, 'greencampus/before');
      }

      const openIssues = await Issue.find({
        building: building.trim(),
        category,
        status: { $nin: ['Resolved', 'Duplicate Confirmed'] },
      }).select('trackingId title description building category status');

      const ecoSuggestion = await generateEcoSuggestion({
        title,
        description,
        category,
        building,
        area,
      });
      const dupMatch = findPossibleDuplicate({ title, description, building, category }, openIssues);
      const trackingId = await generateTrackingId();

      const issue = await Issue.create({
        trackingId,
        title: title.trim(),
        description: description.trim(),
        category,
        building: building.trim(),
        area: area.trim(),
        priority: ecoSuggestion.priority,
        status: 'Pending',
        reportedBy: req.user._id,
        beforeImage,
        instructions: ecoSuggestion.recommendedAction,
        supportedBy: [req.user._id],
        possibleDuplicateOf: dupMatch?.trackingId || null,
        duplicateReason: dupMatch?.reason || '',
        duplicateStatus: dupMatch ? 'pending_review' : 'none',
        ecoSuggestion,
        checklist: [
          { label: 'Inspect reported area', done: false },
          { label: 'Complete corrective action', done: false },
          { label: 'Capture completion evidence', done: false },
        ],
        timeline: [
          {
            stage: 'Submitted',
            detail: `Reported by ${req.user.name}${
              dupMatch ? ` (flagged similar to ${dupMatch.trackingId})` : ''
            }`,
            state: 'current',
            actor: req.user.name,
          },
          { stage: 'Assigned to Maintenance', detail: 'Pending administrator review', state: 'upcoming' },
          { stage: 'Work In Progress', detail: 'Not yet started', state: 'upcoming' },
          { stage: 'Awaiting Verification', detail: 'Completion photo required', state: 'upcoming' },
          { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
        ],
      });

      await issue.populate('reportedBy', 'name role email department');
      return res.status(201).json({ issue: serializeIssue(issue, req.user._id) });
    } catch (err) {
      return next(err);
    }
  }
);

// Toggle "Me Too" support
router.patch('/:id/support', protect, async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    const uid = req.user._id.toString();
    const idx = issue.supportedBy.findIndex((id) => id.toString() === uid);
    if (idx >= 0) {
      issue.supportedBy.splice(idx, 1);
    } else {
      issue.supportedBy.push(req.user._id);
    }

    await issue.save();
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Admin: override priority
router.patch('/:id/priority', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { priority } = req.body;
    if (!['Low', 'Medium', 'High', 'Urgent'].includes(priority)) {
      return res.status(400).json({ message: 'Invalid priority level.' });
    }

    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    issue.priority = priority;
    await issue.save();
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Admin: assign maintenance staff
router.patch('/:id/assign', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { staffId, priority, dueDate, instructions } = req.body;
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    const staff = await User.findOne({ _id: staffId, role: 'maintenance' });
    if (!staff) return res.status(404).json({ message: 'Maintenance staff account not found.' });

    issue.assignedTo = staff._id;
    issue.status = 'Assigned';
    if (priority && ['Low', 'Medium', 'High', 'Urgent'].includes(priority)) {
      issue.priority = priority;
    }
    if (dueDate) issue.dueDate = dueDate;
    if (instructions) issue.instructions = instructions;

    issue.timeline = [
      { stage: 'Submitted & Triaged', detail: `Reviewed by ${req.user.name}`, state: 'done', actor: req.user.name },
      { stage: 'Assigned to Maintenance', detail: `Assigned to ${staff.name}`, state: 'current', actor: req.user.name },
      { stage: 'Work In Progress', detail: 'Awaiting start by assigned specialist', state: 'upcoming' },
      { stage: 'Awaiting Verification', detail: 'Completion photo reviewed by admin', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ];

    await issue.save();
    await issue.populate('assignedTo', 'name role email specialty');
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Admin: confirm or dismiss flagged duplicate
router.patch('/:id/duplicate', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { decision, originalTrackingId } = req.body;
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (decision === 'confirm') {
      const targetTracking = originalTrackingId || issue.possibleDuplicateOf;
      issue.status = 'Duplicate Confirmed';
      issue.duplicateStatus = 'confirmed';
      issue.possibleDuplicateOf = targetTracking;
      issue.verificationNote = `Confirmed duplicate of ${targetTracking} by ${req.user.name}.`;
      issue.timeline.push({
        stage: 'Duplicate Confirmed',
        detail: `Linked to ${targetTracking} by ${req.user.name}`,
        state: 'rework',
        actor: req.user.name,
      });
      await issue.save();

      if (targetTracking) {
        await Issue.updateOne(
          { trackingId: targetTracking },
          { $addToSet: { supportedBy: issue.reportedBy._id || issue.reportedBy } }
        );
      }
    } else if (decision === 'dismiss') {
      issue.duplicateStatus = 'dismissed';
      await issue.save();
    } else {
      return res.status(400).json({ message: 'Decision must be confirm or dismiss.' });
    }

    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Maintenance: start work
router.patch('/:id/start', protect, authorize('maintenance'), async (req, res, next) => {
  try {
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (issue.assignedTo?._id?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the assigned specialist can start this task.' });
    }

    issue.status = 'In Progress';
    issue.timeline = [
      { stage: 'Submitted & Triaged', detail: 'Reviewed by administrator', state: 'done' },
      { stage: 'Assigned to Maintenance', detail: req.user.name, state: 'done' },
      { stage: 'Work In Progress', detail: `Started by ${req.user.name}`, state: 'current', actor: req.user.name },
      { stage: 'Awaiting Verification', detail: 'Completion photo reviewed by admin', state: 'upcoming' },
      { stage: 'Resolved', detail: 'Closed with verified evidence', state: 'upcoming' },
    ];

    await issue.save();
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Maintenance: submit completion evidence (NEVER sets Resolved!)
router.patch(
  '/:id/submit',
  protect,
  authorize('maintenance'),
  uploadSingleImage,
  async (req, res, next) => {
    try {
      const issue = await findIssueByIdOrTracking(req.params.id);
      if (!issue) return res.status(404).json({ message: 'Issue not found.' });

      if (issue.assignedTo?._id?.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Only the assigned specialist can submit evidence.' });
      }

      if (req.file) {
        issue.afterImage = await uploadImageBuffer(req.file.buffer, 'greencampus/after');
      }

      issue.status = 'Awaiting Verification';
      if (req.body.completionNote) issue.completionNote = req.body.completionNote.trim();
      if (req.body.checklist) {
        try {
          issue.checklist = JSON.parse(req.body.checklist);
        } catch {
          // Ignore malformed checklist JSON
        }
      }

      issue.timeline = [
        { stage: 'Submitted & Triaged', detail: 'Reviewed by administrator', state: 'done' },
        { stage: 'Assigned to Maintenance', detail: req.user.name, state: 'done' },
        { stage: 'Work Completed', detail: `Submitted by ${req.user.name}`, state: 'done', actor: req.user.name },
        { stage: 'Awaiting Verification', detail: 'Evidence submitted for admin review', state: 'current' },
        { stage: 'Resolved', detail: 'Awaiting administrator approval', state: 'upcoming' },
      ];

      await issue.save();
      return res.json({ issue: serializeIssue(issue, req.user._id) });
    } catch (err) {
      return next(err);
    }
  }
);

// Maintenance: unable to complete blocker
router.patch('/:id/unable', protect, authorize('maintenance'), async (req, res, next) => {
  try {
    const { reason } = req.body;
    if (!reason?.trim()) {
      return res.status(400).json({ message: 'Please provide a reason.' });
    }

    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (issue.assignedTo?._id?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the assigned specialist can report a blocker.' });
    }

    issue.status = 'Unable to Complete';
    issue.completionNote = `Blocker reported: ${reason.trim()}`;
    issue.timeline.push({
      stage: 'Unable to Complete',
      detail: `${req.user.name}: ${reason.trim()}`,
      state: 'rework',
      actor: req.user.name,
    });

    await issue.save();
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

// Admin: verify & resolve (one-time Green Points) OR request rework
router.patch('/:id/verify', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { decision, note } = req.body;
    const issue = await findIssueByIdOrTracking(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found.' });

    if (decision === 'resolved') {
      issue.status = 'Resolved';
      issue.resolvedAt = new Date();
      issue.verificationNote = note?.trim() || 'Approved with verified evidence.';

      let awarded = false;
      const reporterRole = issue.reportedBy?.role;
      const reporterId = issue.reportedBy?._id || issue.reportedBy;
      if (
        !issue.pointsAwarded &&
        issue.duplicateStatus !== 'confirmed' &&
        reporterRole !== 'admin' &&
        reporterId
      ) {
        issue.pointsAwarded = true;
        awarded = true;
        await User.updateOne(
          { _id: reporterId },
          { $inc: { greenPoints: GREEN_POINTS_PER_VERIFIED_REPORT } }
        );
      }

      issue.timeline = [
        { stage: 'Submitted & Triaged', detail: `Reported by ${issue.reportedBy?.name || 'User'}`, state: 'done' },
        { stage: 'Assigned to Maintenance', detail: issue.assignedTo?.name || 'Field Tech', state: 'done' },
        { stage: 'Work Completed', detail: issue.completionNote || 'Completion submitted', state: 'done' },
        { stage: 'Verified', detail: `Approved by ${req.user.name}`, state: 'done', actor: req.user.name },
        {
          stage: 'Resolved',
          detail: awarded
            ? `Closed • +${GREEN_POINTS_PER_VERIFIED_REPORT} Green Points awarded once`
            : 'Closed with verified evidence',
          state: 'done',
        },
      ];
    } else if (decision === 'rework') {
      issue.status = 'Rework Required';
      issue.verificationNote = note?.trim() || 'Please provide clearer completion evidence.';
      issue.timeline = [
        { stage: 'Submitted & Triaged', detail: `Reported by ${issue.reportedBy?.name || 'User'}`, state: 'done' },
        { stage: 'Assigned to Maintenance', detail: issue.assignedTo?.name || 'Field Tech', state: 'done' },
        {
          stage: 'Rework Required',
          detail: `${req.user.name}: ${issue.verificationNote}`,
          state: 'rework',
          actor: req.user.name,
        },
        { stage: 'Awaiting Verification', detail: 'Pending resubmission', state: 'upcoming' },
        { stage: 'Resolved', detail: 'Awaiting approval', state: 'upcoming' },
      ];
    } else {
      return res.status(400).json({ message: 'Decision must be resolved or rework.' });
    }

    await issue.save();
    return res.json({ issue: serializeIssue(issue, req.user._id) });
  } catch (err) {
    return next(err);
  }
});

export default router;
