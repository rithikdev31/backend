const { validationResult, body } = require('express-validator');
const Issue = require('../models/Issue');

/** Validation rules */
const createIssueRules = [
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('location').trim().notEmpty().withMessage('Location is required'),
];

const updateIssueRules = [
    body('status')
        .optional()
        .isIn(['processing', 'completed', 'rejected'])
        .withMessage('Status must be processing, completed, or rejected'),
    body('remarks').optional().trim(),
];

/**
 * @route   POST /api/issues
 * @desc    Create a new issue (user)
 * @access  Private
 */
const createIssue = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'Image is required' });
        }

        const { title, description, location } = req.body;

        const issue = await Issue.create({
            title,
            description,
            imageUrl: req.file.path, // Cloudinary secure_url
            location,
            createdBy: req.user._id,
        });

        res.status(201).json({ issue });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/issues/my
 * @desc    Get current user's issues
 * @access  Private
 */
const getMyIssues = async (req, res, next) => {
    try {
        const issues = await Issue.find({ createdBy: req.user._id }).sort({
            createdAt: -1,
        });
        res.json({ issues });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   GET /api/issues
 * @desc    Get all issues (admin only), optional ?status= filter
 * @access  Private/Admin
 */
const getAllIssues = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.status) {
            filter.status = req.query.status;
        }

        const issues = await Issue.find(filter)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({ issues });
    } catch (error) {
        next(error);
    }
};

/**
 * @route   PUT /api/issues/:id
 * @desc    Update issue status & remarks (admin only)
 * @access  Private/Admin
 */
const updateIssue = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ message: errors.array()[0].msg });
        }

        const { status, remarks } = req.body;

        const issue = await Issue.findById(req.params.id);
        if (!issue) {
            return res.status(404).json({ message: 'Issue not found' });
        }

        if (status) issue.status = status;
        if (remarks !== undefined) issue.remarks = remarks;

        await issue.save();

        const updated = await Issue.findById(issue._id).populate(
            'createdBy',
            'name email'
        );

        res.json({ issue: updated });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createIssue,
    getMyIssues,
    getAllIssues,
    updateIssue,
    createIssueRules,
    updateIssueRules,
};
