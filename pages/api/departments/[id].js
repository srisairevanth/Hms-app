// pages/api/departments/[id].js
import { db } from '../../../lib/db'
import { departments } from '../../../lib/schema'
import { requireAuth } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'

async function handler(req, res) {
  const { id } = req.query

  if (req.method === 'PUT') {
    try {
      const [updated] = await db.update(departments).set(req.body).where(eq(departments.id, parseInt(id))).returning()
      return res.status(200).json(updated)
    } catch (err) {
      return res.status(500).json({ error: 'Failed to update department' })
    }
  }

  if (req.method === 'DELETE') {
    try {
      await db.delete(departments).where(eq(departments.id, parseInt(id)))
      return res.status(200).json({ message: 'Department deleted' })
    } catch (err) {
      return res.status(500).json({ error: 'Failed to delete department' })
    }
  }

  return res.status(405).json({ error: 'Method not allowed' })
}

export default requireAuth(handler)
