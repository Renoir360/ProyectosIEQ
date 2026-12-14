import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifySession } from '@/lib/jwt'

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl
    const user = verifySession(request.cookies.get('auth')?.value)

    if (pathname.startsWith('/api/')) {
        if (pathname.startsWith('/api/auth/')) return NextResponse.next()
        if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

        // Escribir es de Sistemas; Presidencia solo cambia el estado de una compra
        const isRead = request.method === 'GET' || request.method === 'HEAD'
        const isPurchaseDecision = request.method === 'PATCH' && /^\/api\/purchases\/[^/]+$/.test(pathname)
        if (!isRead && !isPurchaseDecision && user.role !== 'SISTEMAS') {
            return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
        }
        return NextResponse.next()
    }

    if (pathname === '/login') {
        return user ? NextResponse.redirect(new URL('/dashboard', request.url)) : NextResponse.next()
    }

    if (!user) {
        const response = NextResponse.redirect(new URL('/login', request.url))
        response.cookies.delete('auth')
        return response
    }

    return NextResponse.next()
}

export const config = {
    // Todo salvo estáticos de Next y archivos de /public
    matcher: ['/api/:path*', '/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|ico|webp)$).*)'],
}
