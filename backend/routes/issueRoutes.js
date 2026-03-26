const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const upload  = require('../middleware/uploadMiddleware');
const {
  createIssue,
  getAllIssues,
  getIssueById,
  updateIssueStatus,
} = require('../controllers/issueController');

// ─── Inline admin-only guard (avoids modifying authMiddleware.js) ─────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  return res.status(403).json({
    success: false,
    message: 'Access denied. Admins only.',
  });
};

// ─── Routes ───────────────────────────────────────────────────────────────────

// POST   /api/issues          — report a new issue (auth + image upload)
router.post('/', protect, upload, createIssue);

// GET    /api/issues          — list all issues (public, filterable)
router.get('/', getAllIssues);

// GET    /api/issues/:id      — get single issue (public)
router.get('/:id', getIssueById);

// PATCH  /api/issues/:id      — update status/department (admin only)
router.patch('/:id', protect, adminOnly, updateIssueStatus);

module.exports = router;
