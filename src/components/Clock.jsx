import { useEffect, useState } from 'react'
import './Clock.css'

// Doha is Asia/Qatar (AST, UTC+3).
const TIME_ZONE = 'Asia/Qatar'
const ZONE_LABEL = 'GMT+3'

const formatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  timeZone: TIME_ZONE,
})

export default function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="clock" aria-label="Doha time (GMT+3)">
      <span className="clock__dot" />
      <span className="clock__time">{formatter.format(now)}</span>
      <span className="clock__zone">{ZONE_LABEL}</span>
    </div>
  )
}
