// pages/api/auth/register.js
import bcrypt from 'bcryptjs'
import { db } from '../../../lib/db'
import { users } from '../../../lib/schema'
import { signToken } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { name, email, password, role = 'PATIENT' } = req.body

  if (!name || !email || !password)
    return res.status(400).json({ error: 'Name, email and password are required' })

  const validRoles = ['ADMIN', 'DOCTOR', 'STAFF', 'PATIENT']
  if (!validRoles.includes(role.toUpperCase()))
    return res.status(400).json({ error: 'Invalid role. Use: ADMIN, DOCTOR, STAFF, PATIENT' })

  try {
    const existing = await db.select().from(users).where(eq(users.email, email))
    if (existing.length > 0)
      return res.status(409).json({ error: 'Email already registered' })

    const hashed = await bcrypt.hash(password, 12)
    const [user] = await db.insert(users).values({
      name, email, password: hashed, role: role.toUpperCase()
    }).returning({ id: users.id, name: users.name, email: users.email, role: users.role })

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role })
    return res.status(201).json({ token, email: user.email, name: user.name, role: user.role })
  } catch (err) {
    console.error('Register error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
