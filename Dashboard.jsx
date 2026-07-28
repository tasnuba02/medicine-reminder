import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMedicines } from '../hooks/useMedicines'
import { useDoses } from '../hooks/useDoses'
import { useReminderEngine } from '../hooks/useReminderEngine'
import DoseCard from '../components/DoseCard'
import StatsCard from '../components/StatsCard'
import { computeAdherence } from '../utils/schedule'
import {
  getNotificationPermission,
  requestNotificationPermission,
} from '../utils/notifications'

export default function Dashboard() {
  const { medicines } = useMedicines()
  const { doses, markTaken, markMissed, setStage } = useDoses(medicines)
  const [confirmingId, setConfirmingId] = useState(null)
  const [permission, setPermission] = useState(getNotificationPermission())

  useReminderEngine(doses, { markMissed, setStage })

  const dueOrWaiting = useMemo(
    () => doses.filter((d) => d.status === 'waiting'),
    [doses]
  )
  const upcoming = useMemo(
    () => doses.filter((d) => d.status === 'upcoming'),
    [doses]
  )
  const resolved = useMemo(
    () => doses.filter((d) => d.status === 'taken' || d.status === 'missed'),
    [doses]
  )
  const stats = computeAdherence(doses)

  async function handleConfirm(id) {
    setConfirmingId(id)
    try {
      await markTaken(id)
    } finally {
      setConfirmingId(null)
    }
  }

  async function handleEnableNotifications() {
    const result = await requestNotificationPermission()
    setPermission(result)
  }

  return (
    <div className="space-y-8 pb-16">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">Today</h1>
        <p className="text-sm text-ink/60">
          {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {permission !== 'granted' && permission !== 'unsupported' && (
        <div className="card flex flex-col items-start gap-3 border-amber-300/60 bg-amber-100/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-ink">Turn on browser notifications</p>
            <p className="text-sm text-ink/60">
              MediPulse can only nudge you at the right time if notifications are allowed.
            </p>
          </div>
          <button onClick={handleEnableNotifications} className="btn-primary shrink-0">
            Enable notifications
          </button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatsCard label="Taken" value={stats.taken} tone="leaf" />
        <StatsCard label="Missed" value={stats.missed} tone="coral" />
        <StatsCard label="Waiting" value={dueOrWaiting.length} tone="amber" />
        <StatsCard label="Adherence" value={stats.percent} suffix="%" tone="teal" />
      </div>

      {medicines.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <Section
            title="Waiting on you"
            hint="Confirm before the deadline to avoid a missed dose."
            items={dueOrWaiting}
            confirmingId={confirmingId}
            onConfirm={handleConfirm}
          />
          <Section
            title="Upcoming today"
            items={upcoming}
            confirmingId={confirmingId}
            onConfirm={handleConfirm}
          />
          <Section
            title="Resolved today"
            items={resolved}
            confirmingId={confirmingId}
            onConfirm={handleConfirm}
          />
        </>
      )}
    </div>
  )
}

function Section({ title, hint, items, confirmingId, onConfirm }) {
  if (items.length === 0) return null
  return (
    <section>
      <div className="mb-3">
        <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
        {hint && <p className="text-sm text-ink/50">{hint}</p>}
      </div>
      <div className="space-y-3">
        {items.map((dose) => (
          <DoseCard
            key={dose.id}
            dose={dose}
            onConfirm={onConfirm}
            confirming={confirmingId === dose.id}
          />
        ))}
      </div>
    </section>
  )
}

function EmptyState() {
  return (
    <div className="card flex flex-col items-center gap-3 p-10 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-capsule bg-teal-100 text-teal-700">
        <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.5 20.5 3.5 13.5a5 5 0 1 1 7-7l7 7a5 5 0 1 1-7 7Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m8 8 8 8" strokeLinecap="round" />
        </svg>
      </span>
      <h2 className="font-display text-lg font-semibold text-ink">No medicines yet</h2>
      <p className="max-w-sm text-sm text-ink/60">
        Add your first medicine to start getting reminders and tracking your adherence.
      </p>
      <Link to="/medicines" className="btn-primary">Add a medicine</Link>
    </div>
  )
}
