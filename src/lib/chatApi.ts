import { fallbackAnswer } from '@/data/chatFallback'
import { humanToken } from '@/lib/turnstile'

// Contract: POST <url> with {"question": string, "token"?: string} returns {"answer": string}.
const API_URL = import.meta.env.VITE_CHAT_API_URL?.trim()

// A small model on a Raspberry Pi can take over 30 s on its first answer.
const TIMEOUT_MS = 45_000

export interface ChatReply {
  answer: string
  source: 'api' | 'fallback'
}

export async function askQuestion(
  question: string,
  signal?: AbortSignal,
  check?: { container: HTMLElement | null; signal: AbortSignal },
): Promise<ChatReply> {
  if (API_URL) {
    const controller = new AbortController()
    const abort = () => controller.abort()
    signal?.addEventListener('abort', abort)
    const timer = setTimeout(abort, TIMEOUT_MS)
    try {
      // The check also stops if the request is aborted or the panel closes.
      const stop = new AbortController()
      controller.signal.addEventListener('abort', () => stop.abort())
      check?.signal.addEventListener('abort', () => stop.abort())
      const token = await humanToken(check?.container ?? null, stop.signal)
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, token }),
        signal: controller.signal,
      })
      if (res.ok) {
        const data: unknown = await res.json()
        const answer = (data as { answer?: unknown } | null)?.answer
        if (typeof answer === 'string' && answer.trim()) {
          return { answer: answer.trim(), source: 'api' }
        }
      }
    } catch {
      // Network error, timeout or bad JSON: use the prewritten answer below.
    } finally {
      clearTimeout(timer)
      signal?.removeEventListener('abort', abort)
    }
  }
  return { answer: fallbackAnswer(question), source: 'fallback' }
}
