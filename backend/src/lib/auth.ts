import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { randomInt } from 'node:crypto'

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT_SECRET doit être défini dans backend/.env.')
  }

  return secret
}

const JWT_SECRET = getJwtSecret()

export interface SessionUser {
  id: number
  email: string
  name: string
  role: string
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(12)
  return bcrypt.hash(password, salt)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function hashOtp(otp: string): Promise<string> {
  const salt = await bcrypt.genSalt(10)
  return bcrypt.hash(otp, salt)
}

export async function verifyOtpHash(otp: string, hash: string): Promise<boolean> {
  return bcrypt.compare(otp, hash)
}

export function generateOtp(): string {
  return randomInt(100000, 1000000).toString()
}

export function signSessionToken(payload: SessionUser): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '8h' })
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET)

    if (typeof payload === 'string') return null

    const { id, email, name, role } = payload

    if (typeof id !== 'number' || typeof email !== 'string' || typeof name !== 'string' || typeof role !== 'string') {
      return null
    }

    return { id, email, name, role }
  } catch {
    return null
  }
}
