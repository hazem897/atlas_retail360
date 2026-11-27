import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const API_URL = (process.env.API_INTERNAL_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api')
  .replace(/\/+$/, '')

const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'atlas_session'

const PUBLIC_PATHS = [
  '/login',
  '/two-steps',
  '/forgot-password',
  '/reset-password',
  '/_next',
  '/favicon.ico',
  '/images',
]

async function validateSession(token: string): Promise<boolean | null> {
  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      headers: { cookie: `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    })

    if (response.ok) return true
    if (response.status === 401 || response.status === 404) return false

    return null
  } catch {
    return null
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const isPublic = PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))

  if (
    isPublic &&
    pathname !== '/login' &&
    pathname !== '/two-steps'
  ) {
    return NextResponse.next()
  }

  const sessionToken = request.cookies.get(SESSION_COOKIE_NAME)?.value
  const sessionState = sessionToken ? await validateSession(sessionToken) : false

  if (sessionState && (pathname === '/login' || pathname === '/two-steps')) {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  if (isPublic) {
    const response = NextResponse.next()

    if (sessionToken && sessionState === false) response.cookies.delete(SESSION_COOKIE_NAME)

    return response
  }

  if (!sessionState) {
    const loginUrl = new URL('/login', request.url)

    if (pathname !== '/' && sessionToken && sessionState === null) {
      loginUrl.searchParams.set('error', 'backend-unavailable')
    } else if (pathname !== '/') {
      loginUrl.searchParams.set('redirect', pathname)
    }

    const response = NextResponse.redirect(loginUrl)

    if (sessionToken && sessionState === false) response.cookies.delete(SESSION_COOKIE_NAME)

    return response
  }

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/home', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
