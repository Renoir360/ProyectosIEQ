import jwt from 'jsonwebtoken'

export type SessionUser = {
    userId: string
    role: 'SISTEMAS' | 'PRESIDENCIA'
    name?: string
    department: string
}

export function getJwtSecret() {
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error('JWT_SECRET no está configurado')
    return secret
}

export function verifySession(token: string | undefined): SessionUser | null {
    if (!token) return null
    try {
        return jwt.verify(token, getJwtSecret()) as SessionUser
    } catch {
        return null
    }
}
