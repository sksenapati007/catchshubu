import { FormEvent, KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react'
import { MessageCircle, Mic, Send, Square, Volume2, VolumeX, X } from 'lucide-react'
import { useSpeechInput, useSpeechOutput } from '@/hooks/useSpeech'
import { askQuestion, ChatReply } from '@/lib/chatApi'
import { loadTurnstile } from '@/lib/turnstile'
import { SUGGESTED_QUESTIONS } from '@/data/chatFallback'
import { cn } from '@/lib/utils'

interface Message {
  id: number
  from: 'visitor' | 'bot'
  text: string
  source?: ChatReply['source']
}

const ICON_BUTTON =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--c-text-3)] ' +
  'text-[var(--c-text-1)] hover:border-[var(--c-accent)] disabled:opacity-40'

export function VoiceChat() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<Message[]>([])
  const [busy, setBusy] = useState(false)
  const [readAloud, setReadAloud] = useState(true)

  const toggleRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const logRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(0)
  const busyRef = useRef(false)
  const request = useRef<AbortController>()
  const checkRef = useRef<HTMLDivElement>(null)
  const check = useRef<AbortController>()
  // Read when an answer arrives, which can be long after the question was sent.
  const openRef = useRef(open)
  const readAloudRef = useRef(readAloud)
  openRef.current = open
  readAloudRef.current = readAloud

  const { supported: canSpeak, speak, cancel, unlock } = useSpeechOutput()
  const stopMic = useRef<() => void>(() => {})

  const send = useCallback(async (raw: string) => {
    const question = raw.trim()
    if (!question || busyRef.current) return
    busyRef.current = true
    setBusy(true)
    stopMic.current()
    inputRef.current?.focus()
    setInput('')
    cancel()
    if (readAloudRef.current) unlock()
    setMessages(m => [...m, { id: nextId.current++, from: 'visitor', text: question }])
    request.current = new AbortController()
    check.current = new AbortController()
    const { answer, source } = await askQuestion(question, request.current.signal, {
      container: checkRef.current,
      signal: check.current.signal,
    })
    if (request.current.signal.aborted) return
    setMessages(m => [...m, { id: nextId.current++, from: 'bot', text: answer, source }])
    busyRef.current = false
    setBusy(false)
    if (openRef.current && readAloudRef.current) speak(answer)
  }, [cancel, speak, unlock])

  const onSpeech = useCallback((text: string, isFinal: boolean) => {
    setInput(text)
    if (isFinal) void send(text)
  }, [send])
  const mic = useSpeechInput(onSpeech)
  stopMic.current = mic.stop

  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    void loadTurnstile()
  }, [open])
  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [messages, busy, open])

  const close = () => {
    mic.stop()
    cancel()
    check.current?.abort()
    setOpen(false)
    toggleRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  const toggleMic = () => {
    if (mic.listening) return mic.stop()
    cancel()
    if (readAloud) unlock()
    mic.start()
  }

  return (
    <>
      {open && (
        <div
          id="voice-chat-panel"
          role="dialog"
          aria-labelledby="voice-chat-title"
          onKeyDown={onKeyDown}
          className="fixed bottom-[136px] right-4 z-[60] flex max-h-[min(480px,calc(100dvh-160px))] w-[min(340px,calc(100vw-32px))] flex-col overflow-y-auto rounded-2xl border border-[var(--c-muted)] bg-[var(--c-surface)] text-[var(--c-text-1)] shadow-2xl lg:bottom-[92px] lg:right-6 lg:max-h-[min(480px,calc(100dvh-116px))] [@media(max-height:500px)_and_(min-width:480px)]:bottom-2 [@media(max-height:500px)_and_(min-width:480px)]:right-24 [@media(max-height:500px)_and_(min-width:480px)]:max-h-[calc(100dvh-16px)]"
        >
          <div className="flex items-center gap-2 border-b border-[var(--c-muted)] py-2 pl-4 pr-2">
            <h2 id="voice-chat-title" className="flex-1 text-[1rem]">Ask about Shubu</h2>
            {canSpeak && (
              <button
                type="button"
                className={ICON_BUTTON}
                aria-pressed={readAloud}
                aria-label="Read answers aloud"
                onClick={() => { if (readAloud) cancel(); setReadAloud(!readAloud) }}
              >
                {readAloud ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}
              </button>
            )}
            <button type="button" className={ICON_BUTTON} aria-label="Close chat" onClick={close}>
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <div
            ref={logRef}
            role="log"
            aria-label="Conversation"
            aria-live="polite"
            tabIndex={0}
            className="flex min-h-[72px] flex-1 flex-col gap-2 overflow-y-auto overscroll-contain p-3 text-sm leading-relaxed"
          >
            {messages.length === 0 && (
              <>
                <p>Type a question or use the microphone. For example:</p>
                {SUGGESTED_QUESTIONS.map(q => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void send(q)}
                    className="min-h-11 rounded-lg border border-[var(--c-text-3)] px-3 py-2 text-left hover:border-[var(--c-accent)]"
                  >
                    {q}
                  </button>
                ))}
              </>
            )}
            {messages.map(m => (
              <div
                key={m.id}
                className={cn(
                  'max-w-[85%] shrink-0 rounded-lg px-3 py-2',
                  m.from === 'visitor'
                    ? 'self-end bg-[var(--c-accent)] text-[var(--c-base)]'
                    : 'self-start border border-[var(--c-muted)] bg-[var(--c-base)]',
                )}
              >
                <span className="sr-only">{m.from === 'visitor' ? 'You: ' : 'Answer: '}</span>
                {m.text}
                {m.source === 'fallback' && (
                  <span className="mt-1 block text-xs text-[var(--c-text-3)]">Saved answer</span>
                )}
              </div>
            ))}
            {busy && <p className="text-[var(--c-text-3)]">Thinking…</p>}
          </div>

          <div ref={checkRef} className="flex justify-center" />

          <form onSubmit={onSubmit} className="border-t border-[var(--c-muted)] p-2">
            {mic.error && <p role="alert" className="px-1 pb-2 text-xs">{mic.error}</p>}
            <div className="flex items-center gap-2">
              <label htmlFor="voice-chat-input" className="sr-only">Your question</label>
              <input
                id="voice-chat-input"
                ref={inputRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                maxLength={300}
                autoComplete="off"
                placeholder={mic.listening ? 'Listening…' : 'Your question'}
                className="h-11 min-w-0 flex-1 rounded-full border border-[var(--c-text-3)] bg-[var(--c-base)] px-4 text-[1rem] placeholder:text-[var(--c-text-3)] sm:text-sm"
              />
              {mic.supported && (
                <button
                  type="button"
                  className={cn(ICON_BUTTON, mic.listening && 'border-[var(--c-accent)] bg-[var(--c-accent)] text-[var(--c-base)]')}
                  aria-pressed={mic.listening}
                  aria-label="Voice input"
                  onClick={toggleMic}
                  disabled={busy}
                >
                  {mic.listening ? <Square size={16} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                </button>
              )}
              <button type="submit" className={ICON_BUTTON} aria-label="Send question" disabled={busy || !input.trim()}>
                <Send size={17} aria-hidden="true" />
              </button>
            </div>
            {mic.supported && (
              <p className="px-1 pt-2 text-xs text-[var(--c-text-3)]">
                Voice input uses your browser’s speech service, which may send audio to its provider.
              </p>
            )}
          </form>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        onClick={() => (open ? close() : setOpen(true))}
        onKeyDown={e => { if (open) onKeyDown(e) }}
        aria-expanded={open}
        aria-controls={open ? 'voice-chat-panel' : undefined}
        aria-label={open ? 'Close chat' : 'Ask about Shubu'}
        className="fixed bottom-[72px] right-4 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-[var(--c-accent)] text-[var(--c-base)] shadow-lg lg:bottom-6 lg:right-6"
      >
        {open ? <X size={24} aria-hidden="true" /> : <MessageCircle size={24} aria-hidden="true" />}
      </button>
    </>
  )
}
