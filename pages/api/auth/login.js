// pages/api/auth/login.js
import bcrypt from 'bcryptjs'
import { db } from '../../../lib/db'
import { users } from '../../../lib/schema'
import { signToken } from '../../../lib/jwt'
import { eq } from 'drizzle-orm'

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { email, password } = req.body
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password are required' })

  try {
    const [user] = await db.select().from(users).where(eq(users.email, email))
    if (!user)
      return res.status(401).json({ error: 'Invalid email or password' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid)
      return res.status(401).json({ error: 'Invalid email or password' })

    const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role })
    return res.status(200).json({ token, email: user.email, name: user.name, role: user.role })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
