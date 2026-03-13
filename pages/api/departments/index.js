// pages/api/departments/index.js
import { db } from '../../../lib/db'
import { departments } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'

async function handler(req, res) {
  if (req.method === 'GET') {
    try {
      const result = await db.select().from(departments)
      return res.status(200).json(result)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to fetch departments' })
    }
  }

  if (req.method === 'POST') {
    const { name, floor, totalBeds } = req.body
    if (!name) return res.status(400).json({ error: 'Department name is required' })
    try {
      const [dept] = await db.insert(departments).values({ name, floor, totalBeds: totalBeds || 0 }).returning()
      return res.status(201).json(dept)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to create department' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
