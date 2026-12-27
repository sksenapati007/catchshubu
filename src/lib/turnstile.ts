// Cloudflare Turnstile: the chat backend only accepts questions that carry a fresh token.
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileApi {
  render: (el: HTMLElement, options: Record<string, unknown>) => string
  remove: (id: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

let loading: Promise<TurnstileApi> | undefined

export function loadTurnstile(): Promise<TurnstileApi> | undefined {
  if (!SITE_KEY) return undefined
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = () => {
      loading = undefined
      script.remove()
      reject(new Error('Turnstile did not load'))
    }
    script.src = SRC
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : fail())
    script.onerror = fail
    document.head.appendChild(script)
  })
  loading.catch(() => {})
  return loading
}

/** A single-use token, or undefined when no site key is configured. */
export async function humanToken(container: HTMLElement | null, signal: AbortSignal) {
  const turnstile = await loadTurnstile()
  if (!turnstile) return undefined
  if (!container || signal.aborted) throw new Error('Human check cancelled')
  let id: string | undefined
  try {
    return await new Promise<string>((resolve, reject) => {
      const fail = () => reject(new Error('Human check failed'))
      signal.addEventListener('abort', fail, { once: true })
      id = turnstile.render(container, {
        sitekey: SITE_KEY,
        action: 'chat',
        appearance: 'interaction-only', // invisible unless Cloudflare wants a click
        callback: resolve,
        'error-callback': fail,
      })
    })
  } finally {
    if (id) turnstile.remove(id)
  }
}
