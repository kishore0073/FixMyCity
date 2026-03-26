const mongoose = require('mongoose');

// Category → base weight for priority scoring
const CATEGORY_WEIGHTS = {
  hazard: 5,
  pothole: 4,
  drainage: 4,
  streetlight: 3,
  traffic: 3,
  water: 3,
  garbage: 2,
};

const PRIORITY_WEIGHTS = {
  high: 3,
  medium: 2,
  low: 1,
};

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['pothole', 'garbage', 'streetlight', 'drainage', 'water', 'traffic', 'hazard'],
        message: 'Invalid category: {VALUE}',
      },
    },
    images: {
      type: [String],
      default: [],
    },
    location: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
      address: { type: String, trim: true, default: '' },
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'low',
    },
    status: {
      type: String,
      enum: ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'],
      default: 'Submitted',
    },
    priorityScore: {
      type: Number,
      default: 0,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Reporter is required'],
    },
    assignedDepartment: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

// ─── Auto-calculate priorityScore before saving ───────────────────────────────
issueSchema.pre('save', function (next) {
  const categoryWeight = CATEGORY_WEIGHTS[this.category] || 1;
  const priorityWeight = PRIORITY_WEIGHTS[this.priority] || 1;
  this.priorityScore = categoryWeight * priorityWeight;
  next();
});

module.exports = mongoose.model('Issue', issueSchema);
