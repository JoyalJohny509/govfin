const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'finance', // Matching the DB name in your image
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

module.exports = pool;