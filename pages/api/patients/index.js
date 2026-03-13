// pages/api/patients/index.js
import { db } from '../../../lib/db'
import { patients } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { ilike, desc } from 'drizzle-orm'

async function handler(req, res) {
  if (req.method === 'GET') {
    const { search } = req.query
    try {
      const result = search
        ? await db.select().from(patients).where(ilike(patients.name, `%${search}%`)).orderBy(desc(patients.createdAt))
        : await db.select().from(patients).orderBy(desc(patients.createdAt))
      return res.status(200).json(result)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch patients' })
    }
  }

  if (req.method === 'POST') {
    const { name, age, gender, phone, address, medicalHistory } = req.body
    if (!name || !age || !gender)
      return res.status(400).json({ error: 'Name, age and gender are required' })
    try {
      const [patient] = await db.insert(patients).values({
        name, age: parseInt(age), gender, phone, address, medicalHistory
      }).returning()
      return res.status(201).json(patient)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create patient' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
