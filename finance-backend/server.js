const express = require('express');
const cors = require('cors');
const pool = require('./config/db'); // <--- ADDED THIS (Required for database)
const { verifyToken } = require('./middleware/authMiddleware'); // <--- ADDED THIS (Required for security)

const app = express();

const adminRoutes = require('./routes/adminRoutes');
const hodRoutes = require('./routes/hodRoutes');
const citizenRoutes = require('./routes/citizenRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Mount Routes
app.use('/api/admin', adminRoutes);
app.use('/api/hod', hodRoutes);
app.use('/api/citizen', citizenRoutes);

// --- AUTH ROUTE (This was causing the error) ---
app.get('/api/auth/get-role', verifyToken, async (req, res) => {
    try {
        const result = await pool.query('SELECT role FROM users WHERE user_id = $1', [req.user.uid]);
        if (result.rows.length > 0) {
            res.json({ role: result.rows[0].role });
        } else {
            res.status(404).json({ message: "User not found in DB" });
        }
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});
// ... existing get-role route ...

// --- NEW REGISTER ROUTE ---
app.post('/api/auth/register', verifyToken, async (req, res) => {
    const { full_name, email, role } = req.body;
    try {
        // Default role to 'citizen' if not provided
        const userRole = role || 'citizen'; 
        
        const newUser = await pool.query(
            `INSERT INTO users (user_id, email, full_name, role) 
             VALUES ($1, $2, $3, $4) RETURNING *`,
            [req.user.uid, email, full_name, userRole]
        );
        
        res.json({ message: "User registered successfully", user: newUser.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});
// Test Route
app.get('/', (req, res) => {
    res.send('Finance Ministry API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});