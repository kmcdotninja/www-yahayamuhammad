// The meals move like the Mac's Dock: each one swells as it nears the middle and its neighbours make room for it.
// Everything hangs on two numbers with springs on them: `pos` (which meal is in the middle, in between while it moves)
// and `open` (1 once a meal is chosen: it comes forward and the others step back).
export const MEALS = ['breakfast', 'veg', 'salmon', 'machboos', 'cookie', 'coffee', 'dates']
export const FIRST = 1
const N = MEALS.length, BIG = 285, SMALL = 212.5, GAP = 17
export const STEP = (BIG + SMALL) / 2 + GAP

// where meal `i` sits: its distance from the middle runs through a smooth hump, so size and spacing always agree
export const place = (i, pos, open = 0) => {
  const d = ((((i - pos + N / 2) % N) + N) % N) - N / 2, far = Math.abs(d), n = Math.min(far, 1)
  const hump = (1 + Math.cos(Math.PI * n)) / 2
  const x = Math.sign(d) * (SMALL * far + (BIG - SMALL) * (n / 2 + Math.sin(Math.PI * n) / (2 * Math.PI)) + GAP * far + open * 9 * n)
  const size = (SMALL + (BIG - SMALL) * hump) * (1 + open * (0.035 * hump - 0.07 * (1 - hump)))
  return `translate(${x.toFixed(2)}px, 0) scale(${(size / BIG).toFixed(4)})`
}

const spring = (s, to, k, c, dt) => { s.v += (k * (to - s.x) - c * s.v) * dt; s.x += s.v * dt }

export const dockOn = (piece) => {
  const meals = [...piece.querySelectorAll('.meal')]
  const pos = { x: FIRST, v: 0 }, open = { x: 0, v: 0 }
  let to = FIRST, opened = 0, held = null, raf = 0, last = 0
  const draw = () => meals.forEach((el, i) => { el.style.transform = place(i, pos.x, open.x) })
  const tick = (now) => {
    let dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (held && dt) { const x = held(); pos.v = pos.v * 0.4 + ((x - pos.x) / dt) * 0.6; pos.x = x }
    for (; dt > 0; dt -= 1 / 240) {
      const h = Math.min(dt, 1 / 240)
      if (!held) spring(pos, to, 90, 11, h)
      spring(open, opened, 260, 13, h)
    }
    draw()
    const still = !held && [[pos, to], [open, opened]].every(([s, t]) => Math.abs(s.x - t) < 0.0005 && Math.abs(s.v) < 0.005)
    raf = still ? 0 : requestAnimationFrame(tick)
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
  return {
    // while held, the meals stay under the finger; let go, they carry its speed into the spring
    hold: (read) => { const from = pos.x, start = read(); held = () => from - (read() - start) / STEP; wake() },
    letGo: (by) => { held = null; to += by; wake() },
    choose: (on) => { opened = on ? 1 : 0; wake() },
    reset: () => { cancelAnimationFrame(raf); raf = 0; held = null; to = FIRST; opened = 0; Object.assign(pos, { x: FIRST, v: 0 }); Object.assign(open, { x: 0, v: 0 }); draw() },
  }
}
