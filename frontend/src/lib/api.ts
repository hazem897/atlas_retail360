function getApiBaseUrl(): string {
  const configuredUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

  if (typeof window === 'undefined') return configuredUrl.replace(/\/+$/, '')

  const apiUrl = new URL(configuredUrl)
  const localHosts = ['localhost', '127.0.0.1']

  if (localHosts.includes(apiUrl.hostname) && localHosts.includes(window.location.hostname)) {
    apiUrl.hostname = window.location.hostname
  }

  return apiUrl.toString().replace(/\/+$/, '')
}

export function apiUrl(path: string): string {
  return `${getApiBaseUrl()}/${path.replace(/^\/+/, '')}`
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)

  if (init.body && !(init.body instanceof FormData) && !headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: 'include',
  })
}
