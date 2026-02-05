const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

// 1. View All Active Schemes (Public or Private)
router.get('/schemes', verifyToken, async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM schemes WHERE is_active = TRUE');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Apply for a Scheme
router.post('/apply', verifyToken, async (req, res) => {
    // We now accept 'form_details' from the frontend
    const { scheme_id, form_details } = req.body; 
    
    try {
        // Store form_details as a JSON string
        const result = await pool.query(
            `INSERT INTO applications (citizen_id, scheme_id, form_details) 
             VALUES ($1, $2, $3) RETURNING app_id`,
            [req.user.uid, scheme_id, JSON.stringify(form_details)]
        );
        
        res.json({ message: "Application submitted successfully", app_id: result.rows[0].app_id });
    } catch (err) {
        // Prevent duplicate applications
        if (err.code === '23505') {
            return res.status(400).json({ message: "You have already applied for this scheme" });
        }
        res.status(500).json({ error: err.message });
    }
});
// 3. Track My Applications
router.get('/my-applications', verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT a.app_id, s.name as scheme_name, a.status, a.hod_remarks 
             FROM applications a
             JOIN schemes s ON a.scheme_id = s.scheme_id
             WHERE a.citizen_id = $1`,
            [req.user.uid]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ... existing routes ...

// 4. Submit a Grievance
router.post('/grievance', verifyToken, async (req, res) => {
    const { description } = req.body;
    try {
        await pool.query(
            `INSERT INTO grievances (user_id, description) VALUES ($1, $2)`,
            [req.user.uid, description]
        );
        res.json({ message: "Grievance submitted successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. View My Grievances
router.get('/my-grievances', verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT * FROM grievances WHERE user_id = $1 ORDER BY created_at DESC`,
            [req.user.uid]
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

module.exports = router;