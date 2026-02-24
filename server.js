require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const issueRoutes = require('./routes/issueRoutes');

const app = express();

// ──── CORS ────
// Allow all origins for mobile app development (Expo Go, emulators, etc.)
app.use(cors());

// ──── Body Parsers ────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ──── Routes ────
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/issues', issueRoutes);

// ──── 404 ────
app.use((_req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// ──── Error Handler ────
app.use(errorHandler);

// ──── Start Server ────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`🚀 CivicSafe API running on port ${PORT}`);
    });
});
