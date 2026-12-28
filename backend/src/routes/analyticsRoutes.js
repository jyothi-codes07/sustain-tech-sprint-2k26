import { Router } from 'express';
import Issue from '../models/Issue.js';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

// Admin: database-backed operational analytics
router.get('/analytics', protect, authorize('admin'), async (_req, res, next) => {
  try {
    const [total, byStatusAgg, byCategoryAgg, hotspotsAgg] = await Promise.all([
      Issue.countDocuments(),
      Issue.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Issue.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Issue.aggregate([
        { $group: { _id: { building: '$building', category: '$category' }, count: { $sum: 1 } } },
        { $match: { count: { $gte: 2 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
    ]);

    const byStatus = Object.fromEntries(byStatusAgg.map((r) => [r._id, r.count]));
    const byCategory = Object.fromEntries(byCategoryAgg.map((r) => [r._id, r.count]));
    const resolved = byStatus.Resolved || 0;
    const eligible = total - (byStatus['Duplicate Confirmed'] || 0);
    const resolutionRate = eligible > 0 ? Math.round((resolved / eligible) * 100) : null;

    return res.json({
      total,
      eligible,
      resolved,
      pending: byStatus.Pending || 0,
      assigned: byStatus.Assigned || 0,
      inProgress: byStatus['In Progress'] || 0,
      awaitingVerification: byStatus['Awaiting Verification'] || 0,
      resolutionRate,
      byStatus,
      byCategory,
      hotspots: hotspotsAgg.map((h) => ({
        building: h._id.building,
        category: h._id.category,
        count: h.count,
      })),
      dataNote:
        eligible < 5
          ? 'Building baseline — insufficient data for a reliable Campus Sustainability Index.'
          : 'Operational metrics only — not proof of measured environmental savings.',
    });
  } catch (err) {
    return next(err);
  }
});

// Admin: maintenance staff list with active workload
router.get('/users/staff', protect, authorize('admin'), async (_req, res, next) => {
  try {
    const staff = await User.find({ role: 'maintenance' }).sort({ name: 1 });
    const workload = await Issue.aggregate([
      {
        $match: {
          assignedTo: { $ne: null },
          status: { $nin: ['Resolved', 'Duplicate Confirmed'] },
        },
      },
      { $group: { _id: '$assignedTo', activeCount: { $sum: 1 }, ids: { $push: '$trackingId' } } },
    ]);

    const workloadMap = new Map(workload.map((w) => [w._id.toString(), w]));
    return res.json({
      staff: staff.map((member) => {
        const w = workloadMap.get(member._id.toString());
        return {
          ...member.toSafeJSON(),
          activeCount: w?.activeCount || 0,
          activeIds: w?.ids || [],
        };
      }),
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
