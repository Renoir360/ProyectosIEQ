import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { verifySession, type SessionUser } from '@/lib/jwt'

export async function getCurrentUser() {
    const cookieStore = await cookies()
    return verifySession(cookieStore.get('auth')?.value)
}

/** Devuelve la respuesta de rechazo, o null si el usuario puede continuar. */
export async function denyUnless(role?: SessionUser['role']) {
    const user = await getCurrentUser()
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    if (role && user.role !== role) return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
    return null
}
