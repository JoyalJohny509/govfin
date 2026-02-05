const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

// Middleware to ensure user is HOD
const requireHOD = async (req, res, next) => {
    const user = await pool.query('SELECT role FROM users WHERE user_id = $1', [req.user.uid]);
    if (user.rows[0].role === 'hod') next();
    else res.status(403).json({ message: "Access Denied. HODs only." });
};

// 1. Get All Pending Applications
router.get('/applications', verifyToken, requireHOD, async (req, res) => {
    try {
        // Added 'a.form_details' to the SELECT list
        const query = `
            SELECT a.app_id, u.full_name, s.name as scheme_name, a.status, a.applied_at, a.form_details 
            FROM applications a
            JOIN users u ON a.citizen_id = u.user_id
            JOIN schemes s ON a.scheme_id = s.scheme_id
            WHERE a.status = 'pending'
            ORDER BY a.applied_at DESC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. Review Application (Approve/Reject)
router.put('/review-application/:id', verifyToken, requireHOD, async (req, res) => {
    const { status, remarks } = req.body; // status should be 'approved' or 'rejected'
    const appId = req.params.id;

    try {
        const update = await pool.query(
            `UPDATE applications SET status = $1, hod_remarks = $2 WHERE app_id = $3 RETURNING *`,
            [status, remarks, appId]
        );
        res.json(update.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ... existing routes ...

// 3. View All Grievances
router.get('/grievances', verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT g.grievance_id, g.description, g.status, g.created_at, u.full_name 
             FROM grievances g
             JOIN users u ON g.user_id = u.user_id
             ORDER BY g.status ASC, g.created_at DESC` // Show 'open' first
        );
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. Resolve Grievance
router.put('/resolve-grievance/:id', verifyToken, async (req, res) => {
    try {
        await pool.query(
            `UPDATE grievances SET status = 'resolved' WHERE grievance_id = $1`,
            [req.params.id]
        );
        res.json({ message: "Grievance resolved" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


module.exports = router;