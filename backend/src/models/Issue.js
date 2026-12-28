import mongoose from 'mongoose';

const timelineItemSchema = new mongoose.Schema(
  {
    stage: { type: String, required: true },
    detail: { type: String, required: true },
    state: {
      type: String,
      enum: ['done', 'current', 'upcoming', 'rework'],
      default: 'upcoming',
    },
    actor: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const checklistItemSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    done: { type: Boolean, default: false },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Water', 'Electricity', 'Waste', 'GreenCare'],
      required: true,
    },
    building: {
      type: String,
      required: true,
      trim: true,
    },
    area: {
      type: String,
      required: true,
      trim: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    status: {
      type: String,
      enum: [
        'Pending',
        'Assigned',
        'In Progress',
        'Awaiting Verification',
        'Resolved',
        'Rework Required',
        'Unable to Complete',
        'Duplicate Confirmed',
      ],
      default: 'Pending',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    beforeImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    afterImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    instructions: { type: String, default: '' },
    completionNote: { type: String, default: '' },
    verificationNote: { type: String, default: '' },
    dueDate: { type: String, default: 'Pending review' },
    supportedBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    possibleDuplicateOf: {
      type: String,
      default: null,
    },
    duplicateReason: {
      type: String,
      default: '',
    },
    duplicateStatus: {
      type: String,
      enum: ['none', 'pending_review', 'confirmed', 'dismissed'],
      default: 'none',
    },
    pointsAwarded: {
      type: Boolean,
      default: false,
    },
    ecoSuggestion: {
      category: { type: String, default: '' },
      categoryDisplay: { type: String, default: '' },
      priority: { type: String, default: 'Medium' },
      summary: { type: String, default: '' },
      reason: { type: String, default: '' },
      recommendedAction: { type: String, default: '' },
      source: { type: String, enum: ['gemini', 'fallback'], default: 'fallback' },
      note: { type: String, default: 'Advisory suggestion — Administrator decides.' },
    },
    checklist: [checklistItemSchema],
    timeline: [timelineItemSchema],
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

issueSchema.index({ status: 1, category: 1, building: 1 });
issueSchema.index({ reportedBy: 1 });
issueSchema.index({ assignedTo: 1 });

export default mongoose.model('Issue', issueSchema);
