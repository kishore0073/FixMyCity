const Issue = require('../models/Issue');

// ─── @desc    Create a new issue
// ─── @route   POST /api/issues
// ─── @access  Private (citizen or admin)
const createIssue = async (req, res) => {
  try {
    const { title, description, category, priority, location, assignedDepartment } = req.body;

    // Collect uploaded image paths (relative, served as static)
    const images = req.files ? req.files.map((f) => `/uploads/${f.filename}`) : [];

    // Parse location if sent as JSON string (common with multipart forms)
    let parsedLocation = {};
    if (location) {
      try {
        parsedLocation = typeof location === 'string' ? JSON.parse(location) : location;
      } catch {
        parsedLocation = {};
      }
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      priority,
      location: parsedLocation,
      images,
      assignedDepartment,
      reportedBy: req.user._id,
    });

    res.status(201).json({ success: true, message: 'Issue reported successfully', issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── @desc    Get all issues (with optional filters & pagination)
// ─── @route   GET /api/issues
// ─── @access  Public
const getAllIssues = async (req, res) => {
  try {
    const { status, category, priority, page = 1, limit = 10 } = req.query;

    // Build filter object dynamically
    const filter = {};
    if (status)   filter.status   = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Issue.countDocuments(filter);

    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name email role')
      .sort({ priorityScore: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      issues,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── @desc    Get single issue by ID
// ─── @route   GET /api/issues/:id
// ─── @access  Public
const getIssueById = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate('reportedBy', 'name email role');

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    res.status(200).json({ success: true, issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── @desc    Update issue status / assignedDepartment
// ─── @route   PATCH /api/issues/:id
// ─── @access  Private — admin only
const updateIssueStatus = async (req, res) => {
  try {
    const { status, assignedDepartment } = req.body;

    const updateFields = {};
    if (status)             updateFields.status             = status;
    if (assignedDepartment) updateFields.assignedDepartment = assignedDepartment;

    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name email');

    if (!issue) {
      return res.status(404).json({ success: false, message: 'Issue not found' });
    }

    res.status(200).json({ success: true, message: 'Issue updated successfully', issue });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createIssue, getAllIssues, getIssueById, updateIssueStatus };
