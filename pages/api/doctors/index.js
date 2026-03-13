// pages/api/doctors/index.js
import { db } from '../../../lib/db'
import { doctors, departments } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq, ilike, desc } from 'drizzle-orm'

async function handler(req, res) {
  if (req.method === 'GET') {
    const { search, status, departmentId } = req.query
    try {
      let query = db.select({
        id: doctors.id, name: doctors.name, specialization: doctors.specialization,
        email: doctors.email, phone: doctors.phone,
        availabilityStatus: doctors.availabilityStatus,
        departmentId: doctors.departmentId,
        departmentName: departments.name,
      }).from(doctors).leftJoin(departments, eq(doctors.departmentId, departments.id))

      const result = await query
      let filtered = result
      if (search) filtered = filtered.filter(d => d.name.toLowerCase().includes(search.toLowerCase()) || d.specialization.toLowerCase().includes(search.toLowerCase()))
      if (status) filtered = filtered.filter(d => d.availabilityStatus === status)
      if (departmentId) filtered = filtered.filter(d => d.departmentId === parseInt(departmentId))
      return res.status(200).json(filtered)
    } catch (err) {
      console.error(err)
      return res.status(500).json({ error: 'Failed to fetch doctors' })
    }
  }

  if (req.method === 'POST') {
    const { name, specialization, email, phone, availabilityStatus, departmentId } = req.body
    if (!name || !specialization) return res.status(400).json({ error: 'Name and specialization are required' })
    try {
      const [doctor] = await db.insert(doctors).values({
        name, specialization, email, phone,
        availabilityStatus: availabilityStatus || 'AVAILABLE',
        departmentId: departmentId ? parseInt(departmentId) : null,
      }).returning()
      return res.status(201).json(doctor)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create doctor' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
