// lib/jwt.js
import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET || 'hms-secret-change-in-production'

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '24h' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

export function getTokenFromRequest(req) {
  const auth = req.headers.authorization
  if (auth && auth.startsWith('Bearer ')) {
    return auth.substring(7)
  }
  return null
}

export function requireAuth(handler) {
  return async (req, res) => {
    const token = getTokenFromRequest(req)
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized - No token provided' })
    }
    const user = verifyToken(token)
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized - Invalid token' })
    }
    req.user = user
    return handler(req, res)
  }
}

export function requireRole(...roles) {
  return (handler) => requireAuth(async (req, res) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Forbidden - Requires role: ${roles.join(' or ')}` })
    }
    return handler(req, res)
  })
}
