import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import STOPS from '@/data/tour.json'
import { useMusic } from '@/context/MusicContext'

const ICON_BUTTON =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--c-text-3)] ' +
  'text-[var(--c-text-1)] hover:border-[var(--c-accent)] disabled:opacity-40'
const PRIMARY =
  'flex min-h-11 items-center justify-center rounded-full bg-[var(--c-accent)] px-6 text-sm font-medium text-[var(--c-base)]'

/** The museum-style audio guide: one recording per page section. */
export function TourGuide() {
  const [stop, setStop] = useState<number | null>(null) // null until the visitor starts
  const [playing, setPlaying] = useState(false)
  const audio = useRef<HTMLAudioElement>()
  const panel = useRef<HTMLElement>(null)
  const music = useMusic()

  const goTo = useCallback((index: number) => {
    const { id } = STOPS[index]
    const player = (audio.current ??= new Audio())
    player.src = `/tour/${id}.mp3`
    player.onplay = () => setPlaying(true)
    player.onpause = () => setPlaying(false)
    player.onended = () => {
      if (index + 1 < STOPS.length) goTo(index + 1)
    }
    // If audio cannot play, the captions and arrows still work.
    player.play().catch(() => setPlaying(false))
    setStop(index)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    return () => {
      if (!audio.current) return
      audio.current.onended = null
      audio.current.pause()
    }
  }, [])

  // Walk to the exhibit and light it up.
  useEffect(() => {
    if (stop === null) return
    const section = document.getElementById(STOPS[stop].id)
    if (!section) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    section.setAttribute('data-tour-active', '')
    section.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })
    return () => section.removeAttribute('data-tour-active')
  }, [stop])

  const start = () => {
    if (music.playing) music.togglePlay() // the guide should not talk over the playlist
    goTo(0)
    requestAnimationFrame(() => panel.current?.focus())
  }

  const toggle = () => {
    const player = audio.current
    if (!player) return
    if (!player.paused) player.pause()
    else player.play().catch(() => setPlaying(false))
  }

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      aria-label="Audio guide"
      className="fixed bottom-3 left-1/2 z-[60] w-[min(640px,calc(100vw-24px))] -translate-x-1/2 rounded-2xl border border-[var(--c-muted)] bg-[var(--c-surface)] p-4 text-[var(--c-text-1)] shadow-2xl"
    >
      {stop === null ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <h2 className="text-xl">Guided tour</h2>
          <p className="text-sm">{STOPS.length} stops, about a minute. Put your sound on, or read along.</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" className={PRIMARY} onClick={start}>Start the tour</button>
            <Link to="/" className="flex min-h-11 items-center px-3 text-sm underline">Back</Link>
          </div>
          <p className="text-xs text-[var(--c-text-3)]">Narrated by a synthetic voice.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg">
              <span className="text-[var(--c-text-3)]">Stop {stop + 1} of {STOPS.length} · </span>
              {STOPS[stop].title}
            </h2>
            <Link to="/" className="flex min-h-11 shrink-0 items-center text-sm underline">Leave tour</Link>
          </div>
          <p className="max-h-24 overflow-y-auto py-2 text-sm leading-relaxed" tabIndex={0}>{STOPS[stop].text}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={ICON_BUTTON} aria-label="Previous stop" disabled={stop === 0} onClick={() => goTo(stop - 1)}>
              <SkipBack size={18} aria-hidden="true" />
            </button>
            <button type="button" className={ICON_BUTTON} aria-label={playing ? 'Pause' : 'Play'} onClick={toggle}>
              {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
            </button>
            <button type="button" className={ICON_BUTTON} aria-label="Next stop" disabled={stop === STOPS.length - 1} onClick={() => goTo(stop + 1)}>
              <SkipForward size={18} aria-hidden="true" />
            </button>
            <label className="ml-auto">
              <span className="sr-only">Jump to stop</span>
              <select
                value={stop}
                onChange={e => goTo(Number(e.target.value))}
                className="h-11 rounded-full border border-[var(--c-text-3)] bg-[var(--c-base)] px-3 text-sm text-[var(--c-text-1)]"
              >
                {STOPS.map((s, i) => <option key={s.id} value={i}>{i + 1}. {s.title}</option>)}
              </select>
            </label>
          </div>
        </>
      )}
    </aside>
  )
}
