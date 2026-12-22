// The film card's Play shows the film: the studio's own trailer, from YouTube's player, silent and whole on a black card
// (YouTube asks that nothing covers or crops it). Nothing loads until Play is tapped, and if it can't play the picture stays.
const HOST = 'https://www.youtube-nocookie.com'

export const trailerOn = (piece, id, start, onTime) => {
  let frame, length = 0, wanted = false
  const send = (msg) => frame?.contentWindow?.postMessage(JSON.stringify(msg), HOST)
  const say = (func) => send({ event: 'command', func, args: [] })
  const hear = (e) => {
    if (e.origin !== HOST || e.source !== frame?.contentWindow) return
    let info
    try { info = JSON.parse(e.data).info } catch { return }
    if (info?.playerState === 1 && wanted) piece.classList.add('is-rolling')
    length = info?.duration || length
    if (info?.currentTime && length) onTime(info.currentTime / length)
  }
  return {
    play: () => {
      wanted = true
      if (frame) { say('playVideo'); return }
      frame = Object.assign(document.createElement('iframe'), { className: 'trailer', title: 'Official trailer', allow: 'autoplay; encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin', tabIndex: -1 })
      frame.src = `${HOST}/embed/${id}?${new URLSearchParams({ autoplay: 1, mute: 1, controls: 0, playsinline: 1, rel: 0, cc_load_policy: 0, start, enablejsapi: 1, origin: window.location.origin })}`
      frame.onload = () => send({ event: 'listening', id: 1, channel: 'widget' })
      window.addEventListener('message', hear)
      piece.append(frame)
    },
    pause: () => { wanted = false; piece.classList.remove('is-rolling'); say('pauseVideo') },
    remove: () => { wanted = false; piece.classList.remove('is-rolling'); window.removeEventListener('message', hear); frame?.remove(); frame = null },
  }
}
