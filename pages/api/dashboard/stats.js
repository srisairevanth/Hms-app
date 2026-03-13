// pages/api/dashboard/stats.js
import { db } from '../../../lib/db'
import { patients, doctors, appointments, departments } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq, count, desc } from 'drizzle-orm'

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  try {
    const [totalPatients]     = await db.select({ count: count() }).from(patients)
    const [totalDoctors]      = await db.select({ count: count() }).from(doctors)
    const [totalAppointments] = await db.select({ count: count() }).from(appointments)
    const [totalDepts]        = await db.select({ count: count() }).from(departments)

    const [pendingAppts]    = await db.select({ count: count() }).from(appointments).where(eq(appointments.status, 'PENDING'))
    const [confirmedAppts]  = await db.select({ count: count() }).from(appointments).where(eq(appointments.status, 'CONFIRMED'))
    const [completedAppts]  = await db.select({ count: count() }).from(appointments).where(eq(appointments.status, 'COMPLETED'))
    const [availableDoctors]= await db.select({ count: count() }).from(doctors).where(eq(doctors.availabilityStatus, 'AVAILABLE'))

    const recentAppointments = await db.select({
      id: appointments.id, status: appointments.status,
      appointmentTime: appointments.appointmentTime,
    }).from(appointments).orderBy(desc(appointments.createdAt)).limit(5)

    return res.status(200).json({
      totalPatients:     totalPatients.count,
      totalDoctors:      totalDoctors.count,
      totalAppointments: totalAppointments.count,
      totalDepartments:  totalDepts.count,
      pendingAppts:      pendingAppts.count,
      confirmedAppts:    confirmedAppts.count,
      completedAppts:    completedAppts.count,
      availableDoctors:  availableDoctors.count,
      recentAppointments,
    })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: 'Failed to fetch dashboard stats' })
  }
}

export default requireAuth(handler)
