import jwt from 'jsonwebtoken'
import { Context } from 'hono'

interface JWTPayload {
  userId: string
  iat: number
  exp: number
}

export const authMiddleware = (c: Context, next: () => Promise<void>) => {
  const authHeader = c.req.header('Authorization')
  
  if (!authHeader?.startsWith('Bearer ')) {
    return next()
  }

  const token = authHeader.substring(7)
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload
    c.set('userId', BigInt(decoded.userId))
  } catch (error) {
    // Invalid token, but continue without authentication
    console.warn('Invalid JWT token:', error)
  }

  return next()
}

export const requireAuth = (c: Context) => {
  const userId = c.get('userId')
  if (!userId) {
    throw new Error('Authentication required')
  }
  return userId
}
