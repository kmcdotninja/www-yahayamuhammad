import { useEffect } from 'react'

// Lazy, polite looping video: the clip isn't fetched until its <video> is near
// the viewport (pair with preload="none"), it plays only while on screen and
// pauses when scrolled away. It starts once enough has arrived to play through
// without stopping (the poster shows until then), and if the browser pauses it
// (hidden tab, saving power, a refused play) it starts again. With
// prefers-reduced-motion it never loads, so the poster stays. Used by the
// project tiles (PhoneTile, TabletTile, ProjectMedia).

const reduced = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function useLazyLoop(ref, src) {
  useEffect(() => {
    const v = ref.current
    if (!v || !src || reduced()) return undefined
    let near = false
    let waited = false
    let retry
    let fallback
    const play = () => {
      if (near && !document.hidden && v.paused && (waited || v.readyState === 4)) v.play().catch(() => {})
    }
    // a pause we didn't ask for; `controls` clips belong to the visitor
    const paused = () => {
      if (!near || v.controls) return
      clearTimeout(retry)
      retry = setTimeout(play, 400)
    }
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        if (near) {
          if (!v.getAttribute('src')) {
            v.preload = 'auto'
            v.setAttribute('src', src)
            // iOS loads nothing ahead of play(), so don't wait for ever
            fallback = setTimeout(() => { waited = true; play() }, 3000)
          }
          play()
        } else if (!v.paused) {
          v.pause()
        }
      },
      { rootMargin: '600px 0px' },
    )
    io.observe(v)
    v.addEventListener('canplaythrough', play)
    v.addEventListener('pause', paused)
    document.addEventListener('visibilitychange', play)
    return () => {
      near = false
      clearTimeout(retry)
      clearTimeout(fallback)
      io.disconnect()
      v.removeEventListener('canplaythrough', play)
      v.removeEventListener('pause', paused)
      document.removeEventListener('visibilitychange', play)
    }
  }, [ref, src])
}
