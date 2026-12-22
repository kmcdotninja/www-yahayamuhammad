import { memo, useEffect, useRef } from 'react'
import './NexaeroSnippets.css'
import { useOnScreen, prefersReducedMotion } from '../../hooks/useOnScreen.js'
import { BOARD_PIECES, PIECES } from './pieces.jsx'
import { LIVES, fingerOn, tellTime } from './lives.js'
import { frameUp } from './framing.js'

// One design language: every piece of the interface on one endless board, each in use on its own time, and a camera that
// travels from one to the next. It runs only while on screen; reduced motion shows the opening view, still.

const bodyOf = (name) => BOARD_PIECES[name] || PIECES[name].body

// three columns packed with an even gap; each row is [height, [piece, x, y], ...]
const GAP = 16
const COLUMNS = [
  { w: 343.4, rows: [[190, ['film', 0, 0]], [267, ['place', 0, 0]], [208.3, ['dish', 0, 0], ['dish2', 176.3, 0]], [147.4, ['qr', 0, 0], ['food', 162.8, 0], ['chip', 162.8, 112.9]]] },
  { w: 492.2, rows: [[140.3, ['crew2', 0, 0]], [403.1, ['flight', 0, 0], ['window', 252.4, 0], ['next', 246.1, 322.4]], [277, ['place2', 0, 0]], [140.3, ['crew', 0, 0]]] },
  { w: 746.5, rows: [[505.8, ['pass', 0, 0]], [208.7, ['map', 0, 0], ['station', 473.7, 0], ['heathrow', 473.7, 85.9], ['save', 473.7, 171.9]], [202, ['spiderman', 0, 0], ['odyssey', 381.3, 0]]] },
]
// the camera's stops: piece, its size, its name
const STOPS = [['film', 343, 190, 'Film card'], ['chip', 181, 35, 'Trip status'], ['crew2', 492, 140, 'Announcement'], ['window', 234, 308, 'Window'], ['pass', 746, 506, 'Boarding pass'], ['save', 273, 37, 'Save button'], ['map', 464, 209, 'Map'], ['flight', 233, 403, 'Flight details'], ['next', 246, 81, 'Up next'], ['place', 343, 267, 'Place card'], ['dish', 167, 208, 'Meal card']]
const STAY = { chip: 5800, pass: 3500 } // time for the pass to print, be read and go back, or to turn right round
const OPENING = [420, 400, 1.05]
const LIFE_OF = { film: 'film', window: 'window', dish: 'dish', place: 'place', crew2: 'crew', save: 'save', map: 'map', next: 'next', pass: 'pass', chip: 'chip' }

// lay the pieces out once, then repeat each column up and down, and the three left and right, so no view has an edge
const AT = {}
const COPIES = []
{
  const tall = ({ rows }) => rows.reduce((n, r) => n + r[0] + GAP, 0)
  const period = COLUMNS.reduce((n, c) => n + c.w + GAP, 0), tallest = Math.max(...COLUMNS.map(tall)), reach = [760, 520]
  let x = 0
  for (const col of COLUMNS) {
    let y = 0
    for (const [h, ...items] of col.rows) {
      for (const [name, dx, dy] of items) {
        AT[name] = [x + dx, y + dy]
        for (let i = -1; i <= 1; i++) for (let k = -2; k <= 2; k++) {
          const X = x + dx + i * period, Y = y + dy + k * tall(col)
          if ((i || k) && X <= period + reach[0] && X + col.w >= -reach[0] && Y <= tallest + reach[1] && Y + h >= -reach[1]) COPIES.push([name, X, Y])
        }
      }
      y += h + GAP
    }
    x += col.w + GAP
  }
}

const Pieces = memo(function Pieces() {
  return (
    <>
      {Object.entries(AT).map(([name, [left, top]]) => <div key={name} data-piece={name} className="nx-board__at" style={{ left, top }}>{bodyOf(name === 'pass' ? 'passTurn' : name)}</div>)}
      {COPIES.map(([name, left, top]) => <div key={`${name} ${left} ${top}`} className="nx-board__at" style={{ left, top }}>{bodyOf(name)}</div>)}
    </>
  )
})

export default function NexaeroBoard() {
  const card = useRef(null)
  const worldRef = useRef(null)
  const cornersRef = useRef(null)
  const view = useRef(null)
  const cards = useRef(null)
  const on = useOnScreen(card, '0px')

  const frame = () => {
    const W = card.current.clientWidth, H = card.current.clientHeight, base = H / 829
    let [x, y, k] = OPENING
    k *= base
    if (view.current) {
      const [name, w, h, , dy = 0, wide = 0] = view.current
      k = Math.min((W * 0.72) / w, (H * 0.6) / h, base * 1.75, wide ? (W * 0.8) / wide : Infinity); x = AT[name][0] + w / 2; y = AT[name][1] + h / 2 + dy
    }
    cards.current ||= [...worldRef.current.querySelectorAll('.nx-board__at')].map((el) => [el.offsetLeft, el.offsetTop, el.firstElementChild.offsetWidth, el.firstElementChild.offsetHeight])
    ;({ x, y, k } = frameUp(cards.current, { x, y, k }, W, H, { still: view.current?.length > 4 }))
    worldRef.current.style.transform = `translate(${W / 2 - x * k}px, ${H / 2 - y * k}px) scale(${k})`
  }

  useEffect(() => {
    const ro = new ResizeObserver(() => { worldRef.current.classList.remove('fly'); frame() })
    ro.observe(card.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    if (!on || prefersReducedMotion()) return undefined
    const box = card.current, world = worldRef.current, corners = cornersRef.current
    let live = true
    const wait = (ms) => new Promise((ok) => { setTimeout(() => live && ok(), ms) })
    const cue = {}
    // the pass takes the middle of the view while it is out: the chip hands the camera on, `down` below its own middle, with room for a pass `wide`
    world.querySelector('[data-piece="chip"]').firstElementChild.nxLook = (down, wide) => {
      view.current = ['chip', 181, 35, 'Trip status', down, wide]; world.classList.add('fly', 'fly--soon'); frame()
    }
    tellTime(world)
    const ticking = setInterval(() => tellTime(world), 200)

    const ends = Object.entries(LIFE_OF).map(([name, key], i) => {
      const piece = world.querySelector(`[data-piece="${name}"]`).firstElementChild
      const at = (s) => piece.querySelector(s), finger = fingerOn(piece, wait), life = LIVES[key]
      // a piece rests between turns, and starts early when the camera arrives
      const rest = (ms) => Promise.race([wait(ms), new Promise((ok) => { cue[name] = () => live && ok() })])
      ;(async () => { await wait(400 + i * 420); while (live) await life.live({ at, piece, finger, wait, rest }) })()
      return () => {
        finger.remove()
        piece.querySelectorAll('.is-down').forEach((el) => el.classList.remove('is-down'))
        life.rest?.(at, piece)
      }
    })

    ;(async () => {
      await wait(1800)
      for (;;) for (const stop of STOPS) {
        const [name, w, h, title] = stop, pad = 8
        corners.classList.remove('show'); world.classList.remove('fly--soon'); world.classList.add('fly'); view.current = stop; frame()
        await wait(1100)
        Object.assign(corners.style, { left: `${AT[name][0] - pad}px`, top: `${AT[name][1] - pad}px`, width: `${w + pad * 2}px`, height: `${h + pad * 2}px` })
        corners.querySelector('span').textContent = title; corners.classList.add('show'); cue[name]?.()
        await wait(STAY[name] || 2900)
      }
    })()

    return () => {
      live = false
      clearInterval(ticking)
      ends.forEach((end) => end())
      corners.classList.remove('show'); world.classList.remove('fly', 'fly--soon')
      view.current = null
      if (box.isConnected) frame()
    }
  }, [on])

  return (
    <div ref={card} className={`nx nx-board${on ? ' is-live' : ''}`} role="img" aria-label="The parts of the Nexaero interface on one board: film cards, flight details, a window with a shade, meals, places, announcements, the trip status, the boarding pass and a map">
      <div ref={worldRef} className="nx-board__world" aria-hidden="true">
        <Pieces />
        <div className="nx-board__veil" />
        <div ref={cornersRef} className="nx-board__corners"><i /><i /><i /><i /><span /></div>
      </div>
    </div>
  )
}
