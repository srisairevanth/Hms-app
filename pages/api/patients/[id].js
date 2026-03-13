// pages/api/patients/[id].js
import { db } from '../../../lib/db'
import { patients } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'

async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'GET') {
    try {
      const [patient] = await db.select().from(patients).where(eq(patients.id, parseInt(id)))
      if (!patient) return res.status(404).json({ error: 'Patient not found' })
      return res.status(200).json(patient)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch patient' })
    }
  }

  if (req.method === 'PUT') {
    try {
      const [updated] = await db.update(patients).set(req.body).where(eq(patients.id, parseInt(id))).returning()
      return res.status(200).json(updated)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update patient' })
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.delete(patients).where(eq(patients.id, parseInt(id)))
      return res.status(200).json({ message: 'Patient deleted' })
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete patient' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
