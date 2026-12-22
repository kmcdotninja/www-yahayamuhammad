import { useEffect, useLayoutEffect, useRef } from 'react'
import './NexaeroSnippets.css'
import { useOnScreen, prefersReducedMotion } from '../../hooks/useOnScreen.js'
import { Img } from './parts.jsx'
import { PIECES } from './pieces.jsx'
import { LIVES, fingerOn, tellTime } from './lives.js'

// Nexaero's cards: real pieces of its seatback interface (Figma: "The same three pieces of Home"), each alone on a card
// and in use, by a finger, while it is on screen. Built in code so they stay sharp at any size. Reduced motion shows
// them still. The big two-column cards beside them are films of the prototype on the seatback (/video/nexaero/seat-*).

// data.js names a piece as { snippet: 'nexaero-flight' }
export default function NexaeroCard({ piece: name }) {
  const { ratio, w, fill, full, tone, label, body, tap } = PIECES[name]
  const card = useRef(null)
  const stage = useRef(null)
  const on = useOnScreen(card, '0px')

  useLayoutEffect(() => {
    if (!w) return undefined
    const el = card.current
    const fit = () => el.style.setProperty('--k', (el.clientWidth * fill) / w)
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [w, fill])

  useEffect(() => {
    const piece = stage.current?.firstElementChild
    if (!on || !piece || prefersReducedMotion()) return undefined
    let live = true
    const at = (s) => piece.querySelector(s)
    const wait = (ms) => new Promise((ok) => { setTimeout(() => live && ok(), ms) })
    const life = LIVES[name]
    const finger = life && fingerOn(piece, wait)
    let ticking
    if (at('[data-t]')) { tellTime(piece, true); ticking = setInterval(() => tellTime(piece), 200) }
    if (life) (async () => { await wait(900); while (live) await life.live({ at, piece, finger, wait, rest: wait }) })()
    return () => {
      live = false
      clearInterval(ticking)
      finger?.remove()
      piece.querySelectorAll('.is-down').forEach((el) => el.classList.remove('is-down'))
      life?.rest?.(at, piece)
    }
  }, [on, name])

  return (
    <div ref={card} className={`nx${tone ? ` nx--${tone}` : ''}${full ? ' nx--full' : ''}${on ? ' is-live' : ''}`} style={{ aspectRatio: ratio }} role={tap ? 'group' : 'img'} aria-label={label}>
      {body ? <div ref={stage} className="nx__stage" aria-hidden="true">{body}</div> : <Img src="logo.svg" className="nx__logo" />}
      {tap && <button type="button" className="nx__tap" aria-label={tap} onClick={(e) => { e.stopPropagation(); LIVES[name].tap(stage.current.firstElementChild, prefersReducedMotion()) }} />}
    </div>
  )
}
