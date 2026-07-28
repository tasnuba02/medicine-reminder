import { useEffect, useState } from 'react'
import { formatTime, MISSED_AFTER_MIN } from '../utils/schedule'

const STATUS_STYLES = {
  upcoming: {
    ring: '#AEE1D8',
    ringBg: '#EEF9F7',
    badge: 'bg-teal-100 text-teal-700',
    label: 'Upcoming',
  },
  waiting: {
    ring: '#E9A23B',
    ringBg: '#FDF1DA',
    badge: 'bg-amber-100 text-amber-700',
    label: 'Waiting',
  },
  taken: {
    ring: '#4FA83A',
    ringBg: '#E4F5E0',
    badge: 'bg-leaf-100 text-leaf-700',
    label: 'Taken',
  },
  missed: {
    ring: '#E56A56',
    ringBg: '#FCE7E4',
    badge: 'bg-coral-100 text-coral-700',
    label: 'Missed',
  },
}

// A small ring that visualizes progress toward the next reminder stage
// (or the 60-minute missed cutoff) — the app's recurring "capsule" motif.
function ProgressRing({ status, scheduledTime }) {
  const [now, setNow] = useState(new Date())

  useEffect(() => {
    if (status !== 'waiting' && status !== 'upcoming') return
    const id = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(id)
  }, [status])

  const style = STATUS_STYLES[status] ?? STATUS_STYLES.upcoming
  const scheduled = new Date(scheduledTime)
  const elapsedMin = (now - scheduled) / 60000

  let fraction = 0
  if (status === 'taken') fraction = 1
  else if (status === 'missed') fraction = 1
  else if (status === 'waiting') fraction = Math.min(1, Math.max(0, elapsedMin / MISSED_AFTER_MIN))
  else fraction = 0 // upcoming: ring sits empty until its time arrives

  const radius = 22
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - fraction)

  return (
    <div className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${status === 'waiting' ? 'animate-pulseRing' : ''}`}>
      <svg viewBox="0 0 52 52" className="h-14 w-14 -rotate-90">
        <circle cx="26" cy="26" r={radius} fill="none" stroke={style.ringBg} strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke={style.ring}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <span className="absolute text-[10px] font-semibold text-ink/70">
        {status === 'taken' ? '✓' : status === 'missed' ? '✕' : formatTime(scheduled)}
      </span>
    </div>
  )
}

export default function DoseCard({ dose, onConfirm, confirming }) {
  const style = STATUS_STYLES[dose.status] ?? STATUS_STYLES.upcoming

  return (
    <div className="card flex items-center gap-4 p-4 animate-rise">
      <ProgressRing status={dose.status} scheduledTime={dose.scheduledTime} />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-display text-base font-semibold text-ink">
            {dose.medicineName}
          </h3>
          <span className={`rounded-capsule px-2.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>
            {style.label}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-ink/60">
          {dose.dosage} · scheduled {formatTime(dose.scheduledTime)}
          {dose.status === 'taken' && dose.takenAt && (
            <> · taken {formatTime(dose.takenAt)}</>
          )}
        </p>
      </div>

      {(dose.status === 'upcoming' || dose.status === 'waiting') && (
        <button
          onClick={() => onConfirm(dose.id)}
          disabled={confirming}
          className="btn-primary shrink-0"
        >
          {confirming ? 'Saving…' : "I Took It"}
        </button>
      )}
    </div>
  )
}
