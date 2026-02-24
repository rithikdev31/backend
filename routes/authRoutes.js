const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
    register,
    login,
    getMe,
    registerRules,
    loginRules,
} = require('../controllers/authController');

router.post('/register', registerRules, register);
router.post('/login', loginRules, login);
router.get('/me', protect, getMe);

module.exports = router;
