const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const admin = require('../config/firebase'); // Import Firebase Admin to create users
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');

// 1. Create a New Scheme
router.post('/create-scheme', verifyToken, requireAdmin, async (req, res) => {
    const { name, description, eligibility, budget, deadline } = req.body;
    try {
        const newScheme = await pool.query(
            `INSERT INTO schemes (name, description, eligibility_criteria, budget, deadline, created_by) 
             VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [name, description, eligibility, budget, deadline, req.user.uid]
        );
        res.json(newScheme.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Dashboard Stats
router.get('/stats', verifyToken, requireAdmin, async (req, res) => {
    try {
        const schemeCount = await pool.query('SELECT COUNT(*) FROM schemes');
        const userCount = await pool.query('SELECT role, COUNT(*) FROM users GROUP BY role');
        res.json({
            total_schemes: schemeCount.rows[0].count,
            user_distribution: userCount.rows
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- NEW ROUTE: Create HOD ---
router.post('/create-hod', verifyToken, requireAdmin, async (req, res) => {
    const { email, password, full_name } = req.body;

    if (!email || !password || !full_name) {
        return res.status(400).json({ error: "All fields are required" });
    }

    try {
        // A. Create User in Firebase Auth (Server-side)
        const userRecord = await admin.auth().createUser({
            email: email,
            password: password,
            displayName: full_name
        });

        // B. Add User to PostgreSQL with 'hod' role
        await pool.query(
            `INSERT INTO users (user_id, email, full_name, role) VALUES ($1, $2, $3, 'hod')`,
            [userRecord.uid, email, full_name]
        );

        res.json({ message: "HOD created successfully", uid: userRecord.uid });
    } catch (err) {
        console.error("Error creating HOD:", err);
        res.status(500).json({ error: err.message });
    }
});

// --- NEW ROUTE: Get All HODs ---
router.get('/hods', verifyToken, requireAdmin, async (req, res) => {
    try {
        const hods = await pool.query("SELECT full_name, email, created_at FROM users WHERE role = 'hod'");
        res.json(hods.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;