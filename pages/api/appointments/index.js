// pages/api/appointments/index.js
import { db } from '../../../lib/db'
import { appointments, patients, doctors } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq, desc } from 'drizzle-orm'
import { broadcastEvent, CHANNELS, EVENTS } from '../../../lib/pusher'

async function handler(req, res) {
  if (req.method === 'GET') {
    const { patientId, doctorId, status } = req.query
    try {
      const result = await db.select({
        id: appointments.id,
        appointmentTime: appointments.appointmentTime,
        status: appointments.status,
        notes: appointments.notes,
        createdAt: appointments.createdAt,
        patientId: appointments.patientId,
        doctorId: appointments.doctorId,
        patientName: patients.name,
        doctorName: doctors.name,
        doctorSpecialization: doctors.specialization,
      })
      .from(appointments)
      .leftJoin(patients, eq(appointments.patientId, patients.id))
      .leftJoin(doctors, eq(appointments.doctorId, doctors.id))
      .orderBy(desc(appointments.createdAt))

      let filtered = result
      if (patientId) filtered = filtered.filter(a => a.patientId === parseInt(patientId))
      if (doctorId)  filtered = filtered.filter(a => a.doctorId  === parseInt(doctorId))
      if (status)    filtered = filtered.filter(a => a.status    === status)
      return res.status(200).json(filtered)
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Failed to fetch appointments' })
    }
  }

  if (req.method === 'POST') {
    const { patientId, doctorId, appointmentTime, notes } = req.body
    if (!patientId || !doctorId || !appointmentTime)
      return res.status(400).json({ error: 'patientId, doctorId and appointmentTime are required' })
    try {
      const [appt] = await db.insert(appointments).values({
        patientId: parseInt(patientId),
        doctorId:  parseInt(doctorId),
        appointmentTime: new Date(appointmentTime),
        notes, status: 'PENDING',
      }).returning()

      await broadcastEvent(CHANNELS.APPOINTMENTS, EVENTS.APPOINTMENT_BOOKED, appt)
      return res.status(201).json(appt)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create appointment' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
