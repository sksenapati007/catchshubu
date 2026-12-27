import { useCallback, useEffect, useRef, useState } from 'react'
import { pickVoice } from '@/lib/voice'

// The DOM typings do not include speech recognition, so declare what is used.
interface Recognition {
  lang: string
  interimResults: boolean
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}
type RecognitionCtor = new () => Recognition

function recognitionCtor(): RecognitionCtor | undefined {
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

const ERRORS: Record<string, string> = {
  'not-allowed': 'Microphone access is blocked. Allow it in your browser, or type instead.',
  'no-speech': 'I did not hear anything. Try again, or type instead.',
  'audio-capture': 'No microphone was found. You can type instead.',
}

export function useSpeechInput(onText: (text: string, isFinal: boolean) => void) {
  const [listening, setListening] = useState(false)
  const [error, setError] = useState('')
  const active = useRef<Recognition | null>(null)
  const supported = !!recognitionCtor()

  const stop = useCallback(() => {
    const rec = active.current
    if (!rec) return
    active.current = null
    rec.onresult = rec.onerror = rec.onend = null
    rec.abort()
    setListening(false)
  }, [])

  const start = useCallback(() => {
    const Ctor = recognitionCtor()
    if (!Ctor) return
    stop()
    const rec = new Ctor()
    rec.lang = 'en-IN'
    rec.interimResults = true
    rec.onresult = e => {
      const results = Array.from(e.results)
      onText(results.map(r => r[0].transcript).join(''), results.every(r => r.isFinal))
    }
    rec.onerror = e => setError(ERRORS[e.error] ?? 'Voice input failed. You can type instead.')
    rec.onend = () => {
      active.current = null
      setListening(false)
    }
    setError('')
    try {
      rec.start()
      active.current = rec
      setListening(true)
    } catch {
      setError('Voice input failed. You can type instead.')
    }
  }, [onText, stop])

  useEffect(() => stop, [stop])

  return { supported, listening, error, start, stop }
}

export function useSpeechOutput() {
  const supported = 'speechSynthesis' in window
  const voices = useRef<SpeechSynthesisVoice[]>([])

  const cancel = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
  }, [supported])

  useEffect(() => {
    if (!supported) return
    const synth = window.speechSynthesis
    // Voices load asynchronously in most browsers.
    const load = () => { voices.current = synth.getVoices() }
    load()
    synth.addEventListener?.('voiceschanged', load)
    return () => {
      synth.removeEventListener?.('voiceschanged', load)
      synth.cancel()
    }
  }, [supported])

  const speak = useCallback((text: string) => {
    if (!supported) return
    cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-IN'
    const voice = pickVoice(voices.current)
    if (voice) utterance.voice = voice
    window.speechSynthesis.speak(utterance)
  }, [supported, cancel])

  /** Some mobile browsers only allow speech that starts from a tap or key press. */
  const unlock = useCallback(() => {
    if (supported && !window.speechSynthesis.speaking) {
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(''))
    }
  }, [supported])

  return { supported, speak, cancel, unlock }
}
