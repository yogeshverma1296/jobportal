const mysql = require('mysql2');
require('dotenv').config();

// Connection pool -- works with XAMPP's MySQL server out of the box
// (default XAMPP MySQL: host=localhost, user=root, password='', port=3306)
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'job_portal',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

const promisePool = pool.promise();

// Quick connectivity check on startup
promisePool
  .query('SELECT 1')
  .then(() => console.log('✅ MySQL connected (job_portal database)'))
  .catch((err) => {
    console.error('❌ MySQL connection failed:', err.message);
    console.error('   Make sure XAMPP MySQL is running and job_portal DB is imported.');
  });

module.exports = promisePool;
