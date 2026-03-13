// scripts/seed.js
// Run: node scripts/seed.js
// Creates demo admin user + sample data

import { neon } from '@neondatabase/serverless'
import bcrypt from 'bcryptjs'

const sql = neon(process.env.DATABASE_URL)

async function seed() {
  console.log('🌱 Seeding database...')

  // Create enums & tables (run db:push first instead, but this is a fallback)
  await sql`
    DO $$ BEGIN
      CREATE TYPE role AS ENUM ('ADMIN', 'DOCTOR', 'STAFF', 'PATIENT');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `
  await sql`
    DO $$ BEGIN
      CREATE TYPE availability_status AS ENUM ('AVAILABLE', 'BUSY', 'OFF_DUTY');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `
  await sql`
    DO $$ BEGIN
      CREATE TYPE appointment_status AS ENUM ('PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `

  // Admin user
  const hashed = await bcrypt.hash('admin123', 12)
  await sql`
    INSERT INTO users (name, email, password, role)
    VALUES ('Admin User', 'admin@hms.com', ${hashed}, 'ADMIN')
    ON CONFLICT (email) DO NOTHING
  `

  // Departments
  await sql`
    INSERT INTO departments (name, floor, total_beds, occupied_beds) VALUES
      ('Cardiology',    '3rd Floor', 30, 18),
      ('Neurology',     '4th Floor', 25, 12),
      ('Orthopedics',   '2nd Floor', 40, 22),
      ('Pediatrics',    '1st Floor', 35, 15),
      ('Emergency',     'Ground',    20, 14)
    ON CONFLICT (name) DO NOTHING
  `

  // Doctors
  await sql`
    INSERT INTO doctors (name, specialization, email, phone, availability_status, department_id)
    SELECT 'Dr. Arjun Sharma', 'Cardiology', 'arjun@hms.com', '+91 9876543210', 'AVAILABLE', id FROM departments WHERE name='Cardiology'
    ON CONFLICT DO NOTHING
  `
  await sql`
    INSERT INTO doctors (name, specialization, email, phone, availability_status, department_id)
    SELECT 'Dr. Priya Nair', 'Neurology', 'priya@hms.com', '+91 9876543211', 'BUSY', id FROM departments WHERE name='Neurology'
    ON CONFLICT DO NOTHING
  `
  await sql`
    INSERT INTO doctors (name, specialization, email, phone, availability_status, department_id)
    SELECT 'Dr. Rahul Mehta', 'Orthopedics', 'rahul@hms.com', '+91 9876543212', 'AVAILABLE', id FROM departments WHERE name='Orthopedics'
    ON CONFLICT DO NOTHING
  `

  // Patients
  await sql`
    INSERT INTO patients (name, age, gender, phone, address, medical_history) VALUES
      ('Ravi Kumar',    45, 'Male',   '+91 9000000001', 'Hyderabad', 'Hypertension'),
      ('Sunita Devi',   32, 'Female', '+91 9000000002', 'Secunderabad', 'Diabetes Type 2'),
      ('Mohan Reddy',   58, 'Male',   '+91 9000000003', 'Warangal', 'Knee pain, Arthritis')
    ON CONFLICT (phone) DO NOTHING
  `

  console.log('✅ Seed complete!')
  console.log('   Login: admin@hms.com / admin123')
}

seed().catch(console.error)
