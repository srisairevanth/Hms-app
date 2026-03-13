// pages/api/treatments/index.js
import { db } from '../../../lib/db'
import { treatments, patients, doctors } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq, desc } from 'drizzle-orm'

async function handler(req, res) {
  if (req.method === 'GET') {
    const { patientId, doctorId } = req.query
    try {
      const result = await db.select({
        id: treatments.id,
        diagnosis: treatments.diagnosis,
        prescription: treatments.prescription,
        treatmentDate: treatments.treatmentDate,
        createdAt: treatments.createdAt,
        patientId: treatments.patientId,
        doctorId: treatments.doctorId,
        patientName: patients.name,
        doctorName: doctors.name,
      })
      .from(treatments)
      .leftJoin(patients, eq(treatments.patientId, patients.id))
      .leftJoin(doctors, eq(treatments.doctorId, doctors.id))
      .orderBy(desc(treatments.createdAt))

      let filtered = result
      if (patientId) filtered = filtered.filter(t => t.patientId === parseInt(patientId))
      if (doctorId)  filtered = filtered.filter(t => t.doctorId  === parseInt(doctorId))
      return res.status(200).json(filtered)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch treatments' })
    }
  }

  if (req.method === 'POST') {
    const { patientId, doctorId, diagnosis, prescription, treatmentDate } = req.body
    if (!patientId || !doctorId || !diagnosis)
      return res.status(400).json({ error: 'patientId, doctorId and diagnosis are required' })
    try {
      const [treatment] = await db.insert(treatments).values({
        patientId: parseInt(patientId), doctorId: parseInt(doctorId),
        diagnosis, prescription, treatmentDate: treatmentDate || new Date().toISOString().split('T')[0],
      }).returning()
      return res.status(201).json(treatment)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create treatment' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
