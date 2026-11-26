import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Chemins publics accessibles sans authentification
const PUBLIC_PATHS = [
  '/login',
  '/two-steps',
  '/forgot-password',
  '/reset-password',
  '/api/auth/login',
  '/api/auth/verify-otp',
  '/api/auth/resend-otp',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/_next',
  '/favicon.ico',
  '/images',
]

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get('atlas_session')?.value

  const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(path + '/'))

  // 1. Si l'administrateur a déjà une session active et essaie d'ouvrir /login ou /two-steps
  if (sessionCookie && (pathname === '/login' || pathname === '/two-steps')) {
    return NextResponse.redirect(new URL('/dashboard/orders', request.url))
  }

  // 2. Si la route est publique, autoriser l'accès
  if (isPublic) {
    return NextResponse.next()
  }

  // 3. Si aucun cookie de session valide n'est présent (Protection absolue de TOUTES les routes Dashboard et internes)
  if (!sessionCookie) {
    // Si c'est un appel API privé
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, message: 'Accès non autorisé. Session administrateur requise.' },
        { status: 401 }
      )
    }

    // Redirection obligatoire vers la page Login
    const loginUrl = new URL('/login', request.url)
    if (pathname !== '/' && pathname !== '/login') {
      loginUrl.searchParams.set('redirect', pathname)
    }
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    /*
     * Intercepte toutes les requêtes sauf les fichiers statiques de Next.js et favicon
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
