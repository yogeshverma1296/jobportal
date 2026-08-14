// Run this once after importing schema.sql and starting MySQL (XAMPP):
//   node seedAdmin.js
// Creates (or resets) the default admin account:
//   email: admin@jobportal.com
//   password: Admin@123

const bcrypt = require('bcryptjs');
const db = require('./config/db');

async function seedAdmin() {
  const name = 'Super Admin';
  const email = 'admin@jobportal.com';
  const plainPassword = 'Admin@123';

  try {
    const hashed = await bcrypt.hash(plainPassword, 10);

    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);

    if (existing.length > 0) {
      await db.query('UPDATE users SET password = ?, role = "admin" WHERE email = ?', [hashed, email]);
      console.log('✅ Admin account already existed — password reset to Admin@123');
    } else {
      await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, "admin")',
        [name, email, hashed]
      );
      console.log('✅ Admin account created successfully.');
    }

    console.log('   Email:    admin@jobportal.com');
    console.log('   Password: Admin@123');
  } catch (err) {
    console.error('❌ Failed to seed admin:', err.message);
  } finally {
    process.exit();
  }
}

seedAdmin();
