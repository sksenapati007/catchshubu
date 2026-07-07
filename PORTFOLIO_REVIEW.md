# Portfolio Review — Findings & Action Plan

> Captured 2026-07-07 on branch `portfolio-review`. Reviewed live via dev server: desktop light/dark, mobile (375×812), all sections, the project lightbox, and the case-studies tab. Parked here to resolve once usage resets.

## Progress log

- ✅ **§1 PageLoader hang — fixed.** `MIN_DISPLAY_MS` dropped 12000ms → 2500ms, added a wall-clock `setTimeout` fallback (`FALLBACK_EXIT_MS`) independent of `requestAnimationFrame` so the splash can never get stuck on a backgrounded tab, added a visible "click or press any key to skip" hint + keyboard dismiss. Verified in both themes.
- ✅ **§3.4 Experience mounted — done, restyled first.** The original `Experience.tsx` used a completely different design system (glass `SpotlightCard`, `rounded-2xl`, gradient `text-gradient` headings, a dead `violet` Tailwind color) left over from before the site's rebrand. Rebuilt it from scratch using the site's actual tokens/patterns (flat 1px-bordered cards, `eyebrow` + DM Serif heading, `Tag` pills, mono labels, `var(--c-accent)`) so it's visually indistinguishable from About/Projects/Goals. Mounted in `Index.tsx` between Personal Projects and Goals. Added a sidebar/mobile-nav entry (`Briefcase` icon) — verified it doesn't crowd the 375px mobile bottom bar (8 icons, still comfortable tap targets). Verified in light/dark, desktop/mobile, no console errors, `tsc --noEmit` clean.
  - Leftover: `src/components/ui/spotlight-card.tsx` and `src/components/ui/section-shell.tsx` (lowercase-hyphen filenames — distinct from the `SpotlightCard.tsx` PascalCase one still in use by Goals.tsx) are now dead code, nothing else imports them. Not deleted yet — flagging for cleanup.
- ✅ **§3.2 Manifesto gate removed.** Projects section no longer shows a 2.5s "i write systems that hold at scale..." text interstitial before cards — cards render immediately on scroll into view (`whileInView`, matching the rest of the site's reveal pattern). Verified: 8 project cards render with no delay, no console errors, `tsc --noEmit` clean.
- ✅ **§2 hero word-swap tightened.** Closed the visual gap between the headline and the bracketed swap word (`marginTop: -0.18em`), and shortened the exit/enter transition from 350ms → 220ms per phase to reduce the window where a screenshot could catch a near-blank frame. Terminal-card light-mode contrast (the other §2 item) left alone — it's a brand/taste call (dark terminals are a deliberate convention, shadow values are hand-tuned), not a mechanical fix.
- ✅ **Resume added.** Copied user-provided PDF into `public/resume.pdf`, added as the first card in `Contact.tsx` (Download icon, opens in new tab), expanded the contact grid 5→6 columns to keep it one row. Verified the file is actually served (`curl` 200, `application/pdf`, correct byte size) — not just that the link exists.
- ✅ **§3.3 Hero/Terminal number mismatch fixed.** Found the concrete bug behind the "tone contradiction": Hero claimed **3+ domains** while the Terminal card's own status line said **5 domains** (matching its 5 explicitly enumerated lines — fintech, iGaming, healthtech, media, CRM/telephony). Not just a tone clash, a literal factual disagreement. Fixed by aligning Hero's metric to `5+` in `data/metrics.ts` (the terminal's enumerated list is the more auditable source). Left the terminal's actual numbers ($2.4B+, 8,400 TPS, etc.) untouched — they're independently corroborated by Projects.tsx/Experience.tsx and are the site's real evidence layer; deleting them would undo the top-priority "add proof" fix. The terminal's log-style format (checkmark + key→value, no first-person voice) already reads as objective status, not personal boasting, once the base facts agree with the hero.
- ✅ **Writing/Substack surfaced.** Moved to 2nd position in the Contact grid (right after Resume), renamed label from "Substack" to "Writing" to state the value prop rather than the platform, and gave it accent-color treatment (border/icon/label in `var(--c-accent)`) — same visual-emphasis pattern already used for "Design Engineering" elsewhere on the site. Verified in both themes.
- ✅ **"Dubai, UAE" removed from the sidebar marquee.** The vertical ticker strip in `Sidebar.tsx` now reads `CATCHSHUBU · ALWAYS SHIPPING · PRODUCT BUILDER © 2025`. Left the Footer's "DUBAI, UAE" and the DXB coordinates untouched — that's the page footer, a separate element from the navbar strip, and wasn't in scope of the request.

## Overall impression

The site does **not** look like a template — that's the biggest asset. Serif + mono pairing, the terminal card with real metrics, the `bhailang` easter egg, the vinyl music player, the humble copy ("Still figuring things out, one ship at a time") all give it a real point of view. The gap isn't style, it's **proof**: the site makes claims everywhere but the evidence layer (case studies, project screenshots, work history) is empty or hidden.

---

## 1. Critical bug — PageLoader can hang forever

`src/components/ui/PageLoader.tsx`

- `MIN_DISPLAY_MS = 12000` ([PageLoader.tsx:44](src/components/ui/PageLoader.tsx:44)) — every visitor is forced to watch a black Matrix-rain splash for **a minimum of 12 seconds** before seeing anything. Recruiters give a portfolio 5–10 seconds total; this alone can lose the visit.
- The exit condition only runs inside the `requestAnimationFrame` loop ([PageLoader.tsx:112-119](src/components/ui/PageLoader.tsx:112)). Browsers throttle rAF to zero in background/inactive tabs — so a visitor who opens the link from LinkedIn in a background tab and switches to it later can land on a **permanently black page** until they happen to click it (reproduced this exact state while testing via automated browser).
- Click-to-skip exists (`title="Click to skip"`) but there's no visible affordance telling the visitor it's clickable.

**Fix:** drop `MIN_DISPLAY_MS` to ~2.5s, add a wall-clock `setTimeout` fallback that dismisses the loader regardless of rAF/tab-visibility state, and add a visible "skip" hint (e.g. small "press any key / click to skip" label).

---

## 2. Hero section

| Finding | Severity | Detail |
|---|---|---|
| Terminal card wins the first glance in light mode | 🟡 | It's a large dark block on a pale pink page — highest-contrast element on screen, so the eye lands there before the name/headline. Disappears in dark mode, confirming it's a light-theme contrast-balance issue. Consider a lighter/tinted terminal surface in light theme. |
| Headline breaks visually during word-swap | 🟡 | "Working at the intersection of" + bracketed swap word sits below with a gap. During the ~350ms exit/enter transition (fires every 2.6s) the bracket is empty or the word is half-clipped — so a screenshot mid-cycle reads *"...intersection of [ ]"*. Tighten the swap container against the h1 and shorten/crossfade the blank window. |
| Photo above headline competes for the #1 read position | 🟢 | The 200px portrait is first in reading order; charming, but the headline is the actual argument. Consider placing it beside the headline or sizing it down. |
| Hero doesn't fully fit the fold at 1440×900 | 🟢 | Metric strip + scroll hint get clipped. Minor. |
| Vertical sidebar ticker text | 🟢 | "CATCHSHUBU · ALWAYS SHIPPING · DUBAI, UAE · PRODUCT BUILDER © 2025" runs the full page height as decoration — one more competing voice. Keep if intentional. |

---

## 3. Content gaps that actively hurt

1. **"View all work →" opens 8 blank lightbox slides.** No project has `slides` data — the TODO is literally flagged at [projects.ts:19](src/data/projects.ts:19). Currently shows empty dark rectangles with just a caption. Worse than not having the feature. **Fix now:** hide the `DeckLink`/lightbox entry point until real screenshots exist.
2. **Manifesto interstitial blocks the best content.** Projects section shows *"i write systems that hold at scale. i ship code where failure is not an option."* for 2.5s before cards appear (`src/components/Projects.tsx`, phase state `'text' → 'cards'`). Delays evidence, and the tone contradicts the humble voice the rest of the copy was rewritten into (per recent commits `9a4b848`, `e22b2aa`). **Fix:** cut it, or convert to a static one-line header — not a timed gate.
3. **Two metric voices contradict each other.** Hero flex-metrics were replaced with humble personal-journey numbers (6 yrs / 3+ domains / 12+ side projects / ∞) per commit `e22b2aa`, but the terminal card still runs the old flex script ($2.4B+, 8,400 TPS, 34% handle time). Pick one register or reframe the terminal numbers with context.
4. **`Experience.tsx` exists but is never rendered** (not in `src/pages/Index.tsx`). No work history — no companies, roles, dates — is shown anywhere. Recruiters specifically scan for this. Either mount it or delete the dead file.
5. **Case studies tab is an empty "COMING SOON" dead-end** at prime real estate — exactly the content that would most differentiate this portfolio. Recommendation: write **one real case study** first (CRM & Telephony Bridge — 34% handle-time reduction — or the Payment Gateway are the strongest candidates): problem → constraints → decisions made and why → what you'd do differently. Until it exists, hide the toggle rather than showing "coming soon."

---

## 4. Housekeeping / low-effort, high-payoff

- Favicon 404s (`GET /favicon.ico` → 404 in console).
- `twitter:card` is `summary_large_image` but there is **no `og:image`** set — link previews on LinkedIn/X/Slack will render blank. Needs a real `/public/og.png` (1200×628, matches the plan spec in `PORTFOLIO_PLAN.md` §5).
- ~~No resume/CV download link anywhere on the page.~~ ✅ done — `public/resume.pdf` added, linked in Contact.
- `framer-motion` logs a deprecation warning (`motion()` → `motion.create()`) — harmless today, worth a pass when touching that code.
- Substack link exists but is buried in the Contact grid — surface it if writing is meant to be part of the pitch.

---

## 5. On "should we add 3D / make it more futuristic"

**Recommendation: no.** Reasoning:

- A rotating-mesh/Spline-blob hero is now the generic "AI-portfolio" cliché — it would dilute the site's actual differentiator, which is typographic/personality-driven (terminal, bhailang, music player).
- Real cost: Three.js/R3F adds 500KB+ and risks LCP on mobile GPUs; current bundle is already 461KB for a one-page site (`dist/assets/index-*.js`).
- The gimmick budget is already spent: word-swap, terminal animation, custom cursor, music player, grain overlay, spotlight, magnetic buttons, deck fan-out. More motion tips this from "crafted" into "noisy."

**Better use of the same effort:** make the terminal card interactive — accept real input (`help`, `projects`, `contact`, `bhai`). On-brand, memorable, screenshot-worthy, zero new dependencies. If some sense of depth is wanted, a subtle CSS `perspective`/mouse-tilt on the terminal card gets ~90% of the "futuristic" feel for ~1% of the cost of a 3D library.

---

## 6. Standout-portfolio scorecard (2026 bar)

| What stands out today | Status |
|---|---|
| A specific point of view, not "full-stack dev" | ✅ "Intersection of technical & product" is clear |
| Personality that can't be templated | ✅ Terminal, bhailang, music player, photo, voice |
| Hard numbers as evidence | ✅ Hero/Terminal domain-count mismatch fixed (5+ = 5), numbers now agree |
| **Case studies showing decisions & tradeoffs** | ❌ Empty — biggest single gap |
| Visual proof (screenshots, demos) | ⚠️ Live-demo links exist for personal projects; zero artifacts for work projects |
| Work history a recruiter can scan | ✅ `Experience` mounted + restyled to match site |
| Craft: a11y, perf, both themes | ✅ Genuinely strong — reduced-motion respected, `aria-live`, skip link, contrast ratios documented in `index.css` |
| Shareability (OG image, favicon) | ❌ Both missing |
| Writing/thinking in public | ✅ Renamed "Writing", accent-styled, moved to 2nd position in Contact |
| Resume download | ✅ `public/resume.pdf` added, linked first in Contact grid |

**Bottom line:** the differentiation layer is done and good; the credibility layer is the gap. The terminal claims "$2.4B processed" — there's currently nothing to click to back that up.

---

## Priority order to execute (when picked back up)

1. ~~**Fix PageLoader hang** (§1) — correctness bug, not just polish.~~ ✅ done
2. **Write one real case study + add project screenshots**, or hide the case-studies toggle and lightbox entry point until they exist (§3.1, §3.5).
3. ~~**Fix hero**: tighten word-swap layout against the headline~~ ✅ done — calming terminal-card contrast in light mode still open (§2), it's a brand/taste call, not mechanical.
4. ~~**Mount `Experience`**~~ ✅ done (restyled to match site design system). ~~Add a resume/CV download link~~ ✅ done — `public/resume.pdf`, linked in Contact.
5. ~~**Cut the manifesto gate**~~ ✅ done. ~~Reconcile the two metric voices~~ ✅ done — found and fixed a literal Hero/Terminal domain-count mismatch (3+ vs 5), not just a tone issue (§3.3).
6. **Ship favicon + `og.png`** (§4) — ~30 min of work, outsized payoff on every link share. Needs real image assets.
7. Skip 3D; make the terminal card interactive instead (§5).
8. *(new, low-priority)* Delete dead `src/components/ui/spotlight-card.tsx` + `section-shell.tsx` — orphaned by the Experience.tsx restyle, nothing imports them anymore.

---

## Environment note (unrelated to design, for whoever resumes this)

The Claude Code preview helper cannot `chdir`/`cwd` into this project's path under `~/Documents` (`EPERM: uv_cwd`) — a macOS file-access permission issue with the helper process, not the project. Workaround used this session: ran the real Vite dev server manually on port 8081 and pointed `.claude/launch.json` at a small cwd-independent proxy script (in the session scratchpad) forwarding 8080→8081 including WebSocket upgrades for HMR. That `.claude/` directory is currently untracked — decide whether to commit a clean version of it or grant the Claude app Full Disk/Files-and-Folders access to `~/Documents` and revert `launch.json` to plain `npm run dev`.
