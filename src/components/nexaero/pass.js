// The boarding pass in flight, as in the app (nexaero/src/seat/passStage.ts) but light: three pictures turned in CSS 3D,
// drawn only while they move. It runs on springs, so it can be sent back halfway. All sizes are in its piece's own units.
//   lift   the ticket on the chip is tossed up, turns to you as it grows, and its stub opens
//   print  it feeds out of a slot, seat number first, tears off and swings level
const TALL = 969 / 2400, HINGE = 1700 / 2400, FOLDED = 177
const SHARP = 3 // laid out this many times larger and scaled down: a browser keeps a turning picture at its laid-out size
const FEEDS = 4, FEED = 0.12, REST = 0.045 // the print's four short pushes, in seconds
const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const box = (parent, css) => { const el = parent.appendChild(document.createElement('div')); el.style.cssText = `position:absolute;${css}`; return el }

// `from` is the ticket icon's middle (lift) or the slot's (print); `strip` how long the printed pass is
export const passOn = (host, { kind, from, art, strip = 200, onHome }) => {
  const field = box(host, 'left:0;top:0;z-index:2;pointer-events:none;visibility:hidden')
  const slot = kind === 'print' && box(host, `left:${from.x - 48}px;top:${from.y - 3}px;width:96px;height:5px;border-radius:5px;background:#000;box-shadow:inset 0 0 0 .7px rgb(255 255 255/.34);transform:scaleX(0);opacity:0;transition:transform 200ms ease,opacity 140ms ease`)
  const card = box(field, 'transform-style:preserve-3d')
  const inner = box(card, 'inset:0;transform-style:preserve-3d')
  const pic = (parent, name, css) => box(parent, `background:url(${art}${name}.webp) 0 0/100% 100% no-repeat;backface-visibility:hidden;-webkit-backface-visibility:hidden;${css}`)
  pic(inner, 'pass-main', `left:0;top:0;height:100%;width:${HINGE * 100}%`)
  const stub = box(inner, `left:${HINGE * 100}%;top:0;height:100%;right:0;transform-origin:0 50%;transform-style:preserve-3d`)
  pic(stub, 'pass-stub', 'inset:0'); pic(stub, 'pass-stub-back', 'inset:0;transform:rotateY(180deg)')
  const ember = box(inner, `left:0;top:0;height:100%;width:${HINGE * 100}%;border-radius:4% / 7%;background:#ff5b1f`)

  let p, v, rest = { x: 0, y: 0, w: 200 }, phase = 'idle', clock = 0, fed = 0, raf = 0, last = 0
  const set = (to) => { p = { ...to }; v = Object.fromEntries(Object.keys(to).map((k) => [k, 0])) }
  const onStrip = () => set({ x: from.x, y: from.y - strip / 2 + fed * strip, w: Math.log(strip), rx: 0, ry: 0, rz: 90, stub: 0 })
  // a spring by feel: how long it takes, and how firm it is (1: no bounce)
  const spring = (k, to, time, firm, dt) => { const o = (2 * Math.PI) / time; v[k] += ((to - p[k]) * o * o - v[k] * 2 * firm * o) * dt; p[k] += v[k] * dt }
  const drop = () => { cancelAnimationFrame(raf); raf = 0; phase = 'idle'; field.style.visibility = 'hidden'; if (slot) Object.assign(slot.style, { transform: 'scaleX(0)', opacity: 0 }) }
  const home = () => { drop(); onHome?.() }

  const step = (dt) => {
    clock += dt
    if (phase === 'print') {
      const n = Math.min(FEEDS, Math.floor(clock / (FEED + REST)))
      fed = n >= FEEDS ? 1 : (n + ease(0, 1, Math.min(1, (clock - n * (FEED + REST)) / FEED))) / FEEDS
      onStrip()
      if (n >= FEEDS) { phase = 'out'; clock = 0; v.y = strip * 1.4; v.rz = -90 } // torn off, with the tug still in it
    } else if (phase === 'retract') {
      fed = Math.max(0, fed - (3 + clock * 30) * dt); onStrip()
      if (!fed) home()
    } else if (phase === 'out') {
      spring('x', rest.x, 0.46, 0.86, dt); spring('y', rest.y, 0.58, 0.76, dt); spring('w', Math.log(rest.w), 0.52, 0.74, dt)
      spring('rx', 0, 0.62, 0.7, dt); spring('ry', 0, 0.64, 0.7, dt); spring('rz', 0, 0.62, 0.7, dt)
      spring('stub', slot || p.w > Math.log(rest.w * 0.72) ? 0 : FOLDED, 0.48, 0.66, dt)
      if (clock > 1.6) { cancelAnimationFrame(raf); raf = 0 } // landed: nothing left to draw
    } else if (slot) {
      const y = from.y + strip / 2
      spring('x', from.x, 0.3, 1, dt); spring('y', y, 0.34, 1, dt); spring('w', Math.log(strip), 0.28, 1, dt)
      spring('rx', 0, 0.26, 1, dt); spring('ry', 0, 0.26, 1, dt); spring('rz', 90, 0.3, 1, dt); spring('stub', 0, 0.26, 1, dt)
      if ((Math.hypot(p.x - from.x, p.y - y) < 3 && Math.abs(p.rz - 90) < 3) || clock > 0.8) { phase = 'retract'; fed = 1; clock = 0 }
    } else {
      spring('stub', FOLDED, 0.24, 1, dt); spring('x', from.x, 0.4, 1, dt); spring('y', from.y, 0.34, 1, dt); spring('w', Math.log(16), 0.36, 1, dt)
      spring('rx', -18, 0.3, 1, dt); spring('ry', 0, 0.3, 1, dt); spring('rz', 12, 0.34, 1, dt)
      if ((Math.hypot(p.x - from.x, p.y - from.y) < 3 && p.w < Math.log(24)) || clock > 0.8) home()
    }
  }
  const draw = () => {
    const w = Math.exp(p.w), big = rest.w * SHARP, fold = Math.min(1, Math.max(0, p.stub / FOLDED))
    Object.assign(card.style, { width: `${big}px`, height: `${big * TALL}px`, transform: `translate(${p.x - big / 2}px, ${p.y - (big * TALL) / 2}px) scale(${w / big}) perspective(${big * 3}px) rotateZ(${p.rz}deg) rotateX(${p.rx}deg) rotateY(${p.ry}deg)` })
    inner.style.transform = `translateX(${((1 - HINGE) / 2) * big * fold}px)` // folded, it turns about the part you see
    stub.style.transform = `rotateY(${p.stub}deg)`
    ember.style.opacity = slot ? 0 : 1 - ease(24, 84, w) // small, it is the chip's ember icon; growing, it becomes paper
    field.style.clipPath = phase === 'print' || phase === 'retract' ? `polygon(-900px ${from.y}px, 900px ${from.y}px, 900px 1200px, -900px 1200px)` : ''
  }
  const tick = (now) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.034, Math.max(0, now - last) / 1000), n = Math.max(1, Math.ceil(dt * 240)); last = now
    for (let i = 0; i < n && phase !== 'idle' && raf; i++) step(dt / n)
    if (phase !== 'idle') draw()
  }
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }

  return {
    get out() { return phase === 'print' || phase === 'out' },
    open(to, still = false) {
      rest = to; clock = 0; field.style.visibility = 'visible'
      if (slot) Object.assign(slot.style, { transform: 'none', opacity: 1 })
      if (still) { set({ x: rest.x, y: rest.y, w: Math.log(rest.w), rx: 0, ry: 0, rz: 0, stub: 0 }); phase = 'out'; draw(); return }
      if (slot) {
        if (phase === 'idle') { fed = 0; onStrip() }
        if (phase === 'idle' || phase === 'retract') { phase = 'print'; clock = fed * FEEDS * (FEED + REST) } else phase = 'out'
      } else {
        if (phase === 'idle') { set({ x: from.x, y: from.y, w: Math.log(17), rx: -30, ry: -75, rz: 20, stub: FOLDED }); v.y = -520; v.x = 60 }
        phase = 'out'
      }
      draw(); run()
    },
    close(still = false) {
      if (phase === 'idle') return
      if (still) { home(); return }
      clock = 0; phase = phase === 'print' ? 'retract' : 'back'; run()
    },
    drop,
  }
}

// The boarding pass card's ticket turns right round when the camera arrives: over to its back, long enough to read, and
// on to the front again. `shade` is the dark patch under it, which narrows as the ticket goes edge on.
export const TURN = 3000
export const turnOver = (ticket, shade) => {
  const at = Array.from({ length: 91 }, (_, i) => { const s = (i / 90) * (TURN / 1000); return 180 * (ease(0, 1.3, s) + ease(1.55, 3, s)) })
  ticket.animate(at.map((a) => ({ transform: `rotateY(${-a}deg)` })), TURN)
  shade?.animate(at.map((a) => ({ transform: `scaleX(${0.3 + 0.7 * Math.abs(Math.cos((a * Math.PI) / 180))})` })), TURN)
}
