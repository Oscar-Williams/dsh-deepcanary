import { API_BASE_PATH, API_ROUTES, type ApiRouteSuffix } from '../protocol.js'

export interface BrowserCapabilities {
  notificationApi: boolean
  notificationPermission: 'default' | 'denied' | 'granted' | 'unsupported'
  secureContext: boolean
  desktopAppOrigin: boolean
  focusWindow: boolean
  eventStream: boolean
  allowedEndpoints: readonly ApiRouteSuffix[]
}

const allowedPaths = new Set<string>(API_ROUTES.map(route => `${API_BASE_PATH}/${route}`))

/** Validate that a browser request targets only an allowlisted relative DeepCanary endpoint. */
export function validatePluginEndpoint(input: string): string {
  if (!input.startsWith(`${API_BASE_PATH}/`) || input.startsWith('//') || /[\\]/.test(input)) {
    throw new Error('Invalid plugin endpoint')
  }
  const [pathname = '', query = ''] = input.split('?', 2)
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    throw new Error('Invalid plugin endpoint')
  }
  if (decoded.includes('..') || !allowedPaths.has(decoded)) {
    throw new Error('Invalid plugin endpoint')
  }
  return query ? `${decoded}?${query}` : decoded
}

export const rendererCapabilities = {
  async request(path: string, init?: RequestInit): Promise<Response> {
    const safePath = validatePluginEndpoint(path)
    return fetch(safePath, { credentials: 'same-origin', ...init })
  },
}

export function detectBrowserCapabilities(): BrowserCapabilities {
  const hasWindow = typeof window !== 'undefined'
  const hasNotification = hasWindow && 'Notification' in window
  const protocol = hasWindow ? window.location?.protocol ?? '' : ''
  const desktopAppOrigin = protocol === 'dsh-app:'
  const secureContext = hasWindow && (window.isSecureContext === true || desktopAppOrigin)
  return {
    notificationApi: hasNotification,
    notificationPermission: hasNotification ? window.Notification.permission : 'unsupported',
    secureContext,
    desktopAppOrigin,
    focusWindow: hasWindow && typeof window.focus === 'function',
    eventStream: typeof ReadableStream !== 'undefined' && typeof fetch === 'function',
    allowedEndpoints: API_ROUTES,
  }
}
