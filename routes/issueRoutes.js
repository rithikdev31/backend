const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const {
    createIssue,
    getMyIssues,
    getAllIssues,
    updateIssue,
    createIssueRules,
    updateIssueRules,
} = require('../controllers/issueController');

// User routes
router.post('/', protect, upload.single('image'), createIssueRules, createIssue);
router.get('/my', protect, getMyIssues);

// Admin routes
router.get('/', protect, authorize('admin'), getAllIssues);
router.put('/:id', protect, authorize('admin'), updateIssueRules, updateIssue);

module.exports = router;
