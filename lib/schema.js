// lib/schema.js
// Drizzle ORM schema - maps directly to PostgreSQL tables
// Run: npm run db:push to create tables on Neon

import { pgTable, serial, text, integer, timestamp, pgEnum, boolean, date } from 'drizzle-orm/pg-core'

// ── Enums ────────────────────────────────────────────
export const roleEnum = pgEnum('role', ['ADMIN', 'DOCTOR', 'STAFF', 'PATIENT'])
export const availabilityEnum = pgEnum('availability_status', ['AVAILABLE', 'BUSY', 'OFF_DUTY'])
export const appointmentStatusEnum = pgEnum('appointment_status', ['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'])
export const notificationTypeEnum = pgEnum('notification_type', ['APPOINTMENT_BOOKED', 'APPOINTMENT_CANCELLED', 'DOCTOR_AVAILABILITY_CHANGED', 'PATIENT_ADMITTED', 'PATIENT_DISCHARGED', 'EMERGENCY_ALERT'])

// ── Users (Auth) ─────────────────────────────────────
export const users = pgTable('users', {
  id:        serial('id').primaryKey(),
  name:      text('name').notNull(),
  email:     text('email').notNull().unique(),
  password:  text('password').notNull(),
  role:      roleEnum('role').notNull().default('PATIENT'),
  createdAt: timestamp('created_at').defaultNow(),
})

// ── Departments ──────────────────────────────────────
export const departments = pgTable('departments', {
  id:           serial('id').primaryKey(),
  name:         text('name').notNull().unique(),
  floor:        text('floor'),
  totalBeds:    integer('total_beds').default(0),
  occupiedBeds: integer('occupied_beds').default(0),
})

// ── Doctors ──────────────────────────────────────────
export const doctors = pgTable('doctors', {
  id:                 serial('id').primaryKey(),
  name:               text('name').notNull(),
  specialization:     text('specialization').notNull(),
  email:              text('email'),
  phone:              text('phone'),
  availabilityStatus: availabilityEnum('availability_status').default('AVAILABLE'),
  departmentId:       integer('department_id').references(() => departments.id),
})

// ── Patients ─────────────────────────────────────────
export const patients = pgTable('patients', {
  id:             serial('id').primaryKey(),
  name:           text('name').notNull(),
  age:            integer('age').notNull(),
  gender:         text('gender').notNull(),
  phone:          text('phone').unique(),
  address:        text('address'),
  medicalHistory: text('medical_history'),
  createdAt:      timestamp('created_at').defaultNow(),
})

// ── Appointments ─────────────────────────────────────
export const appointments = pgTable('appointments', {
  id:              serial('id').primaryKey(),
  patientId:       integer('patient_id').references(() => patients.id).notNull(),
  doctorId:        integer('doctor_id').references(() => doctors.id).notNull(),
  appointmentTime: timestamp('appointment_time').notNull(),
  status:          appointmentStatusEnum('status').default('PENDING'),
  notes:           text('notes'),
  createdAt:       timestamp('created_at').defaultNow(),
})

// ── Treatments ───────────────────────────────────────
export const treatments = pgTable('treatments', {
  id:            serial('id').primaryKey(),
  patientId:     integer('patient_id').references(() => patients.id).notNull(),
  doctorId:      integer('doctor_id').references(() => doctors.id).notNull(),
  diagnosis:     text('diagnosis').notNull(),
  prescription:  text('prescription'),
  treatmentDate: date('treatment_date').defaultNow(),
  createdAt:     timestamp('created_at').defaultNow(),
})

// ── Notifications ─────────────────────────────────────
export const notifications = pgTable('notifications', {
  id:        serial('id').primaryKey(),
  message:   text('message').notNull(),
  type:      notificationTypeEnum('type'),
  isRead:    boolean('is_read').default(false),
  timestamp: timestamp('timestamp').defaultNow(),
})
