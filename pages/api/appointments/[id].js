// pages/api/appointments/[id].js
import { db } from '../../../lib/db'
import { appointments } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'
import { broadcastEvent, CHANNELS, EVENTS } from '../../../lib/pusher'

async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'PUT') {
    try {
      const [updated] = await db.update(appointments).set(req.body).where(eq(appointments.id, parseInt(id))).returning()
      const event = req.body.status === 'CANCELLED' ? EVENTS.APPOINTMENT_CANCELLED : EVENTS.APPOINTMENT_UPDATED
      await broadcastEvent(CHANNELS.APPOINTMENTS, event, updated)
      return res.status(200).json(updated)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update appointment' })
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.delete(appointments).where(eq(appointments.id, parseInt(id)))
      return res.status(200).json({ message: 'Appointment deleted' })
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete appointment' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
