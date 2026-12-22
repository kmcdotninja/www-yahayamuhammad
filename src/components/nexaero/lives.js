// What each Nexaero piece does while it is on screen, over and over. A life gets `at` (find an element in the piece),
// the piece itself, its finger, `wait`, and `rest` (a wait the board can cut short when its camera arrives); when the card leaves the screen `wait` stops resolving, so the life ends there.
import { MEALS, POSTERS, dockOn } from './dock.js'
import { TURN, passOn, turnOver } from './pass.js'

const wordsOf = (piece) => [...piece.querySelectorAll('.words span')]

// where an element's middle is, in its piece
const middle = (el, piece) => { let x = el.offsetWidth / 2, y = el.offsetHeight / 2; for (let e = el; e !== piece; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } return [x, y] }

// a value that changes blurs in
export const put = (el, text) => {
  if (!el || el.textContent === text) return
  el.textContent = text
  el.animate([{ opacity: 0, filter: 'blur(3px)', transform: 'translateY(0.35em)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' })
}

const shade = (at, y, ms) => { const s = at('.shade'); s.style.transitionDuration = `${ms}ms`; s.style.transform = `translateY(${y}px)` }
const choose = (at, piece, on) => { piece.classList.toggle('is-on', on); put(at('.nx__swap'), on ? '✓ Your meal' : 'Choose') }
const cart = (at, piece, on) => { piece.classList.toggle('is-on', on); put(at('.nx__swap'), on ? 'Add to cart' : 'Choose'); piece.nxDock.choose(on) }
const save = (at, piece, on) => { piece.classList.toggle('is-on', on); put(at('.nx__swap'), on ? 'Saved to your trip' : 'Save this place') }
// the picture never stops moving while the card is on screen: Play clears the title away and shows the line, a tap brings the title back
const watch = (piece, on) => piece.classList.toggle('is-on', on)

// the clip waits, loaded, behind the picture and takes its place once it is really playing; the line follows its time
const clipIn = (at, piece) => {
  const clip = Object.assign(document.createElement('video'), { className: 'clip', src: '/video/nexaero/dune.mp4', muted: true, loop: true, playsInline: true, preload: 'auto' })
  clip.addEventListener('playing', () => piece.classList.add('is-rolling'))
  clip.addEventListener('timeupdate', () => { at('.line i').style.cssText = `animation: none; transform: scaleX(${Math.max(0.02, clip.currentTime / (clip.duration || 1))})` })
  at('.scene').after(clip)
  return clip
}

// the map's streets and its pin move together: the pin sits at the centre they scale from, so it only needs the shift
const FLOWN = 1.5, HAND = 'cubic-bezier(0.5, 0, 0.2, 1)'
const lay = (at, x, y, scale, ms, ease = 'cubic-bezier(0.6, 0, 0.1, 1)') => {
  for (const [el, to] of [[at('.streets'), `translate(${x}px, ${y}px) scale(${scale})`], [at('.pin'), `translate(${x}px, ${y}px)`]]) { el.style.transition = `transform ${ms}ms ${ease}`; el.style.transform = to }
}
const COUNT = 6
const show = (piece, i, now) => ['.art img', '.title'].forEach((group) => piece.querySelectorAll(group).forEach((el, n) => {
  const was = el.classList.contains('now')
  if (now || (!was && n !== i)) { el.style.transition = 'none'; el.classList.remove('was') }
  else el.style.transition = ''
  if (was && n !== i && !now) el.classList.add('was')
  if (n === i && !now) { el.style.transition = 'none'; el.classList.remove('was'); void el.offsetWidth; el.style.transition = '' }
  el.classList.toggle('now', n === i)
}))

// The seat chip's pass. On its own card the ticket is handed to you and the ground darkens behind it, as the screen does
// in the app; on the board it prints out from under the chip, over the other pieces.
const pass = (piece) => (piece.nxPass ||= (() => {
  const board = piece.closest('.nx-board')
  return passOn(piece.parentNode, {
    kind: board ? 'print' : 'lift', from: board ? { x: 90, y: 43 } : { x: 136.8, y: 17.3 }, art: '/projects/nexaero/', strip: 190,
    onHome: () => {
      away(piece, false)
      if (!board) piece.querySelector('.seat').animate([{ scale: 1 }, { scale: 1.12, offset: 0.35 }, { scale: 0.98, offset: 0.7 }, { scale: 1 }], { duration: 320, easing: 'ease-out' })
    },
  })
})())
const away = (piece, on) => { (piece.closest('.nx-board__world') || piece.closest('.nx'))?.classList.toggle('is-lit', on); piece.classList.toggle('is-away', on); piece.parentNode.classList.toggle('is-front', on) }
const showPass = (piece, on, still) => {
  if (!on) { piece.closest('.nx-board__world, .nx')?.classList.remove('is-lit'); pass(piece).close(still); return }
  const board = piece.closest('.nx-board'), room = board && board.clientWidth / (piece.getBoundingClientRect().width / piece.offsetWidth)
  const w = board ? Math.min(440, room * 0.78) : 208, down = 72 + w * 0.202 // the pass's middle, below the slot
  away(piece, true); if (board) piece.nxLook(down - 17.3, w)
  pass(piece).open(board ? { x: 90.3, y: down, w } : { x: 90.3, y: 17.3, w }, still)
}
const MINE = 9000 // how long a pass someone opened themselves stays theirs

export const LIVES = {
  film: {
    rest: (at, piece) => { watch(piece, false); piece.classList.remove('is-rolling'); piece.nxClip?.remove(); piece.nxClip = null; at('.line i').style.cssText = '' },
    live: async ({ at, piece, finger, wait, rest }) => {
      // on its own card Play runs the clip; small on the board, the moving picture is enough
      if (piece.closest('.nx--full')) piece.nxClip ||= clipIn(at, piece)
      const clip = piece.nxClip
      await finger.tap(...middle(at('.nx__pill'), piece), at('.nx__pill')); watch(piece, true); clip?.play().catch(() => {}); await wait(350); finger.hide(); await rest(clip ? 11500 : 7000)
      await finger.tap(210, piece.offsetHeight * 0.484, at('.copy')); watch(piece, false); piece.classList.remove('is-rolling'); await wait(350); finger.hide()
      await wait(500); if (clip) { clip.pause(); clip.currentTime = 0 }
      await rest(2600)
    },
  },
  window: {
    rest: (at) => shade(at, -142.7, 0),
    live: async ({ at, finger, wait, rest }) => {
      await finger.move(117, 126, 500); finger.press(true)
      shade(at, -240, 900); await finger.move(117, 30, 900); await wait(500)
      shade(at, -61, 1300); await finger.move(117, 208, 1300); await wait(300)
      shade(at, -142.7, 800); await finger.move(117, 126, 800)
      finger.hide(); await rest(3200)
    },
  },
  dish: {
    rest: (at, piece) => choose(at, piece, false),
    live: async ({ at, piece, finger, wait, rest }) => { await finger.tap(84, 194.5, at('.nx__pill')); choose(at, piece, !piece.classList.contains('is-on')); await wait(500); finger.hide(); await rest(3600) },
  },
  // a finger flicks the posters along, a nudge or a long spin, round and round
  posters: {
    rest: (at, piece) => piece.nxDock?.reset(),
    live: async ({ piece, finger, wait, rest }) => {
      const dock = (piece.nxDock ||= dockOn(piece, POSTERS))
      piece.querySelectorAll('img').forEach((img) => { img.loading = 'eager' })
      for (const by of [1, 1, 3, 1, 4]) {
        await finger.move(330, 240, 420); finger.press(true); await wait(110)
        dock.hold(finger.x); finger.move(110, 240, 520); await wait(300)
        dock.letGo(by); finger.hide(); await rest(by > 1 ? 1900 : 1300)
      }
    },
  },
  // flick through the dock, choose what lands in the middle, change your mind, and on to the next
  meals: {
    rest: (at, piece) => { if (piece.nxDock) { cart(at, piece, false); piece.nxDock.reset() } },
    live: async ({ at, piece, finger, wait, rest }) => {
      const dock = (piece.nxDock ||= dockOn(piece, MEALS))
      piece.querySelectorAll('img').forEach((img) => { img.loading = 'eager' })
      for (const by of [2, 2, 3]) { // never stops on the one that is sold out
        await finger.tap(221, 368, at('.nx__pill')); cart(at, piece, true); await wait(420); finger.hide(); await wait(1500)
        await finger.tap(324, 368, at('.shut')); cart(at, piece, false); await wait(420); finger.hide(); await rest(900)
        await finger.move(320, 200, 450); finger.press(true); await wait(140)
        dock.hold(finger.x); finger.move(40, 200, 560); await wait(330)
        dock.letGo(by); finger.hide(); await rest(1900)
      }
    },
  },
  save: {
    rest: (at, piece) => save(at, piece, false),
    live: async ({ at, piece, finger, wait, rest }) => { await finger.tap(137, 18, at('.nx__pill')); save(at, piece, !piece.classList.contains('is-on')); await wait(500); finger.hide(); await rest(3800) },
  },
  place: {
    live: async ({ piece, finger, wait, rest }) => {
      piece.querySelectorAll('img').forEach((img) => { img.loading = 'eager' }) // the next cities are ready before they slide in
      await finger.move(270, 170, 450); finger.press(true); finger.move(90, 170, 420); await wait(90)
      const cards = [...piece.children], i = cards.findIndex((c) => c.classList.contains('now')), now = cards[i], next = cards[(i + 1) % cards.length]
      cards.forEach((c) => { if (c !== now) { c.style.transition = 'none'; c.classList.remove('was'); void c.offsetWidth; c.style.transition = '' } })
      now.classList.replace('now', 'was'); next.classList.add('now')
      await wait(380); finger.hide(); await rest(2800)
    },
  },
  // when the camera arrives, the boarding pass turns right round
  pass: {
    rest: (at, piece) => piece.querySelectorAll('.all, .glow').forEach((el) => el.getAnimations().forEach((a) => { if (!(a instanceof CSSAnimation)) a.cancel() })),
    live: async ({ at, wait, rest }) => { await rest(2e9); turnOver(at('.all'), at('.glow')); await wait(TURN) },
  },
  crew: {
    rest: (at, piece) => { piece.classList.remove('is-on'); wordsOf(piece).forEach((w) => w.classList.remove('said')) },
    live: async ({ piece, wait, rest }) => {
      const words = wordsOf(piece)
      words.forEach((w) => w.classList.remove('said')); piece.classList.add('is-on'); await wait(500)
      for (const w of words) { w.classList.add('said'); await wait(150) }
      await rest(3200)
    },
  },
  // fly in, the pin drops and lands, a finger pulls the streets about (the pin holds its place on them), and it settles back
  map: {
    rest: (at) => { lay(at, 0, 0, 1, 0); at('.pin').getAnimations({ subtree: true }).forEach((a) => { if (!(a instanceof CSSAnimation)) a.cancel() }) },
    live: async ({ at, finger, wait, rest }) => {
      const dot = at('.dot'), name = at('.pin p'), waves = [...at('.pin').querySelectorAll('.wave')]
      const ripple = () => waves.forEach((w, i) => w.animate([{ transform: 'scale(1)', opacity: 0.9 }, { transform: 'scale(5.5)', opacity: 0 }], { duration: 1300, delay: i * 220, easing: 'cubic-bezier(0.1, 0.7, 0.3, 1)' }))
      name.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px) scale(0.7)' }], { duration: 220, easing: 'ease-in', fill: 'both' })
      dot.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-26px) scale(0.5)', opacity: 0 }], { duration: 300, delay: 60, easing: 'cubic-bezier(0.5, 0, 0.8, 0.4)', fill: 'both' })
      lay(at, 34, -16, 1.18, 900); await wait(700)
      lay(at, 0, 0, FLOWN, 1700); await wait(850)
      dot.animate([
        { transform: 'translateY(-92px) scale(0.92, 1.12)', opacity: 0, easing: 'cubic-bezier(0.55, 0, 0.9, 0.5)' },
        { opacity: 1, offset: 0.12 },
        { transform: 'translateY(0) scale(1, 1)', offset: 0.42, easing: 'ease-out' },
        { transform: 'translateY(1px) scale(1.28, 0.74)', offset: 0.52, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
        { transform: 'translateY(-11px) scale(0.96, 1.05)', offset: 0.7, easing: 'cubic-bezier(0.6, 0, 0.8, 0.5)' },
        { transform: 'translateY(0) scale(1.08, 0.93)', offset: 0.86, easing: 'ease-out' },
        { transform: 'none', opacity: 1 },
      ], { duration: 900, fill: 'both' })
      await wait(400); ripple()
      name.animate([{ opacity: 0, transform: 'translateY(-9px) scale(0.6)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 120, easing: 'cubic-bezier(0.3, 1.5, 0.5, 1)', fill: 'both' })
      await wait(1500)
      await finger.move(318, 66, 600); finger.press(true); await wait(120)
      lay(at, -84, 36, FLOWN, 900, HAND); await finger.move(234, 102, 900)
      finger.press(false); finger.hide(); lay(at, -97, 41, FLOWN, 700, 'cubic-bezier(0.1, 0.6, 0.3, 1)'); await wait(1300) // let go: it coasts
      lay(at, 0, 0, FLOWN, 1000, 'cubic-bezier(0.3, 1.25, 0.4, 1)'); await wait(750); ripple()
      await rest(3600)
    },
  },
  // the ring round Play runs down with the seconds; at nothing it plays, and the next film slides up into the card
  next: {
    rest: (at, piece) => { show(piece, 0, true); const c = at('.count'); roll(c, `${COUNT}s`, { dir: -1, still: true }) },
    live: async ({ at, piece, wait }) => {
      const pill = at('.nx__pill'), ring = at('.ring rect'), count = at('.count')
      roll(count, `${COUNT}s`, { dir: 1 })
      ring.animate([{ strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1 }], { duration: 520, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'forwards' })
      await wait(520)
      ring.animate([{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }], { duration: COUNT * 1000, fill: 'forwards' })
      for (let n = COUNT - 1; n >= 0; n--) { await wait(1000); roll(count, `${n}s`, { dir: -1 }) }
      pill.classList.add('is-down'); at('.nx__pill img').animate([{ transform: 'none' }, { transform: 'translateX(5px)', opacity: 0, offset: 0.45 }, { transform: 'translateX(-6px)', opacity: 0, offset: 0.46 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(0.3, 0, 0.2, 1)' })
      await wait(170); pill.classList.remove('is-down')
      show(piece, ([...piece.querySelectorAll('.title')].findIndex((t) => t.classList.contains('now')) + 1) % 3)
      await wait(700)
    },
  },
  chip: {
    rest: (at, piece) => { piece.nxPass?.drop(); piece.nxHeld = 0; away(piece, false) },
    // a visitor's own tap: it answers at once, and the finger leaves the card to them for a while
    tap: (piece, still) => { piece.nxHeld = Date.now(); showPass(piece, !pass(piece).out, still) },
    live: async ({ at, piece, finger, wait, rest }) => {
      const mine = () => Date.now() - (piece.nxHeld || 0) < MINE
      if (piece.closest('.nx-board')) { // only when the camera is here to see it
        await rest(2e9)
        await finger.tap(149, 17, at('.seat')); showPass(piece, true); await wait(350); finger.hide(); await wait(3700)
        showPass(piece, false); await wait(900)
        return
      }
      if (mine()) { finger.hide(); await wait(400); return }
      if (!pass(piece).out) {
        await finger.move(149, 17); if (mine()) return
        await finger.tap(149, 17, at('.seat')); if (mine()) return
        showPass(piece, true); await wait(350); finger.hide(); await wait(3300); if (mine()) return
      }
      await finger.tap(152, 44, piece); if (mine()) return
      showPass(piece, false); await wait(350); finger.hide(); await wait(2400)
    },
  },
}

export const fingerOn = (piece, wait) => {
  const el = piece.parentNode.appendChild(Object.assign(document.createElement('div'), { className: 'nx__finger' }))
  const move = async (x, y, ms = 650) => {
    if (!el.classList.contains('show')) { el.style.transitionDuration = '0ms'; el.style.translate = `${x + 40}px ${y + 34}px`; void el.offsetWidth; el.classList.add('show') }
    el.style.transitionDuration = `${ms}ms, 260ms, 160ms`; el.style.translate = `${x}px ${y}px`
    await wait(ms + 40)
  }
  const press = (on) => el.classList.toggle('down', on)
  const tap = async (x, y, target) => { await move(x, y); press(true); target.classList.add('is-down'); await wait(170); press(false); target.classList.remove('is-down') }
  const x = () => parseFloat(getComputedStyle(el).translate) || 0 // where it is right now, mid-move
  return { move, press, tap, x, hide: () => el.classList.remove('show', 'down'), remove: () => el.remove() }
}

// Numbers roll like a flight display: a digit that changes slides out as the next slides in behind it, down when the
// number is falling and up when it is climbing; digits that stay the same stay still. Digits line up from the right.
const ROLL = { duration: 760, easing: 'cubic-bezier(0.3, 1.18, 0.4, 1)', fill: 'backwards' }
const cell = (char) => {
  const box = Object.assign(document.createElement('span'), { className: 'nx__digit' })
  box.append(Object.assign(document.createElement('span'), { textContent: char }))
  return box
}
const turn = (box, char, dir, delay) => {
  const next = Object.assign(document.createElement('span'), { textContent: char }), old = box.lastElementChild
  box.querySelectorAll('.was').forEach((el) => el.remove())
  const from = parseFloat(getComputedStyle(box).width)
  old.className = 'was'
  box.append(next)
  const to = parseFloat(getComputedStyle(box).width), opts = { ...ROLL, delay }
  box.classList.add('rolling')
  // the digits of Neue Montreal differ in width, so the number closes up smoothly instead of jumping
  if (from && Math.abs(from - to) > 0.1) box.animate([{ width: `${from}px` }, { width: `${to}px` }], { ...opts, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', duration: 420 })
  next.animate([{ transform: `translateY(${dir * 100}%)` }, { transform: 'none' }], opts)
  old.animate([{ transform: 'none' }, { transform: `translateY(${dir * -100}%)` }], { ...opts, fill: 'both' }).finished
    .then(() => { old.remove(); if (box.children.length === 1) box.classList.remove('rolling') }, () => {})
}
const roll = (el, text, { dir, delay = 0, still, all }) => {
  if (el.nxText === text && !all) return
  const first = el.nxText === undefined
  el.nxText = text
  if (first) el.replaceChildren(...[...text].map(cell))
  const boxes = [...el.children]
  while (boxes.length > text.length) boxes.shift().remove()
  while (boxes.length < text.length) { const box = cell(text[text.length - boxes.length - 1]); el.prepend(box); boxes.unshift(box) }
  boxes.forEach((box, i) => {
    const char = text[i], digit = /\d/.test(char), now = box.lastElementChild
    if (still || !digit) { if (now.textContent !== char) now.textContent = char; return }
    if (all || now.textContent !== char) turn(box, char, dir, delay + (text.length - 1 - i) * 55)
  })
}

// One flight clock for every card (4h 10m to go, 08:20 in Doha, as designed): a minute passes every 2.4 s, and each card
// reads the same time however late it comes on screen. A change ripples down a card from the top. `arrive` rolls every
// digit in, for a card that has just come on screen.
const MINUTE = 2400
const BORN = Date.now()
const hm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
const CLIMBS = { doh: 1, lon: 1 }
let speed = 889
export const tellTime = (piece, arrive = false) => {
  const age = Date.now() - BORN, gone = Math.floor(age / MINUTE) % 180, left = 250 - gone, done = 1 - left / 480
  const kmh = 889 + [0, 1, 2, 1, 0, -1][gone % 6], faster = kmh >= speed
  const say = {
    h: `${Math.floor(left / 60)}h`, m: `${String(left % 60).padStart(2, '0')}m`, km: Math.round((2849 * left) / 250).toLocaleString('en-GB'),
    kmh: String(kmh), doh: hm(500 + gone), lon: hm(320 + gone),
  }
  piece.querySelectorAll('[data-t]').forEach((el) => {
    const t = el.dataset.t, owner = el.closest('.nx__piece')
    roll(el, say[t], {
      dir: t === 'kmh' ? (faster ? 1 : -1) : CLIMBS[t] || -1,
      delay: [...owner.querySelectorAll('[data-t]')].indexOf(el) * 70,
      still: !!el.closest('.nx-board__at:not([data-piece])'), // the board's repeats change without a show
      all: arrive,
    })
  })
  speed = kmh
  piece.querySelectorAll('.nx-flight .way').forEach((el) => { el.style.setProperty('--at', done + 0.042) }) // the plane leads by its own half length
  piece.querySelectorAll('.nx-chip circle:last-child').forEach((el) => { el.style.strokeDashoffset = 1 - done })
}
