const multer = require('multer');
const { storage } = require('../config/cloudinary');

/**
 * Upload middleware using Cloudinary storage.
 *
 * MODULAR DESIGN NOTE:
 * ─────────────────────
 * To add ML-based image validation in the future, create a new middleware
 * (e.g., mlValidationMiddleware.js) and insert it in the route chain
 * BETWEEN this upload middleware and the controller:
 *
 *   router.post(
 *     '/',
 *     protect,
 *     upload.single('image'),       // ← this middleware (uploads to Cloudinary)
 *     mlValidationMiddleware,        // ← future ML validation step
 *     issueController.createIssue    // ← controller persists to DB
 *   );
 *
 * The ML middleware would receive `req.file` (with Cloudinary URL) and can
 * reject the request or proceed by calling next().
 */
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter: (_req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Only JPEG, PNG, and WebP images are allowed'), false);
        }
    },
});

module.exports = { upload };
