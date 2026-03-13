// pages/api/doctors/[id].js
import { db } from '../../../lib/db'
import { doctors } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'
import { broadcastEvent, CHANNELS, EVENTS } from '../../../lib/pusher'

async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const [doctor] = await db.select().from(doctors).where(eq(doctors.id, parseInt(id)))
      if (!doctor) return res.status(404).json({ error: 'Doctor not found' })
      return res.status(200).json(doctor)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch doctor' })
    }
  }

  if (req.method === 'PUT') {
    try {
      const [updated] = await db.update(doctors).set(req.body).where(eq(doctors.id, parseInt(id))).returning()
      await broadcastEvent(CHANNELS.APPOINTMENTS, EVENTS.DOCTOR_UPDATED, updated)
      return res.status(200).json(updated)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update doctor' })
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.delete(doctors).where(eq(doctors.id, parseInt(id)))
      return res.status(200).json({ message: 'Doctor deleted' })
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete doctor' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
