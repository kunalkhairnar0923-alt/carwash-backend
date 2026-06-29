require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'carwash_db',
  password: process.env.DB_PASSWORD || 'password',
  port: process.env.DB_PORT || 5432,
});

async function seedDatabase() {
  try {
    console.log('Seeding database...');

    // Hash sample passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const customerPassword = await bcrypt.hash('customer123', 10);

    // Insert sample users
    const usersResult = await pool.query(
      `INSERT INTO users (email, password, first_name, last_name, phone, role)
       VALUES ($1, $2, $3, $4, $5, $6),
              ($7, $8, $9, $10, $11, $12)
       RETURNING id, email`,
      ['admin@carwash.com', adminPassword, 'Admin', 'User', '555-0001', 'admin',
       'customer@carwash.com', customerPassword, 'John', 'Doe', '555-0002', 'customer']
    );
    console.log('Inserted users:', usersResult.rows);

    // Insert sample services
    const servicesResult = await pool.query(
      `INSERT INTO services (name, description, price, duration)
       VALUES ($1, $2, $3, $4),
              ($5, $6, $7, $8),
              ($9, $10, $11, $12),
              ($13, $14, $15, $16)
       RETURNING id, name, price`,
      ['Basic Wash', 'Standard exterior wash', 25.00, 20,
       'Premium Wash', 'Exterior wash with wax', 40.00, 30,
       'Interior Clean', 'Full interior vacuum and cleaning', 35.00, 30,
       'Complete Detail', 'Full exterior and interior detailing', 75.00, 60]
    );
    console.log('Inserted services:', servicesResult.rows);

    console.log('Database seeding completed successfully!');
  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await pool.end();
  }
}

seedDatabase();
