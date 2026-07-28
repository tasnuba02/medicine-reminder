import { useMemo, useState } from 'react'
import { useDoseHistory } from '../hooks/useDoses'
import { computeAdherence, formatDate, formatTime } from '../utils/schedule'

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'taken', label: 'Taken' },
  { value: 'missed', label: 'Missed' },
]

export default function History() {
  const { history, loading } = useDoseHistory()
  const [filter, setFilter] = useState('all')

  const resolved = useMemo(
    () => history.filter((d) => d.status === 'taken' || d.status === 'missed'),
    [history]
  )
  const stats = computeAdherence(resolved)

  const filtered = useMemo(() => {
    if (filter === 'all') return resolved
    return resolved.filter((d) => d.status === filter)
  }, [resolved, filter])

  return (
    <div className="space-y-6 pb-16">
      <div>
        <h1 className="font-display text-2xl font-bold text-ink">History</h1>
        <p className="text-sm text-ink/60">
          {stats.total} recorded dose{stats.total === 1 ? '' : 's'} · {stats.percent}% overall adherence
        </p>
      </div>

      <div className="flex gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-capsule px-4 py-2 text-sm font-semibold transition ${
              filter === f.value ? 'bg-teal-600 text-white' : 'bg-white text-ink/60 shadow-soft'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-ink/50">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-ink">No records yet</p>
          <p className="mt-1 text-sm text-ink/60">
            Once doses are confirmed or missed, they'll show up here.
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="hidden grid-cols-5 gap-3 border-b border-teal-100 bg-teal-50/60 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-teal-700/80 sm:grid">
            <span>Date</span>
            <span>Medicine</span>
            <span>Scheduled</span>
            <span>Taken</span>
            <span>Status</span>
          </div>
          <ul className="divide-y divide-teal-100">
            {filtered.map((dose) => (
              <li
                key={dose.id}
                className="grid grid-cols-2 gap-2 px-5 py-4 text-sm sm:grid-cols-5 sm:items-center sm:gap-3"
              >
                <span className="text-ink/70 sm:text-ink/80">{formatDate(dose.scheduledTime)}</span>
                <span className="font-semibold text-ink">{dose.medicineName}</span>
                <span className="text-ink/60">{formatTime(dose.scheduledTime)}</span>
                <span className="text-ink/60">{dose.takenAt ? formatTime(dose.takenAt) : '—'}</span>
                <span>
                  <span
                    className={`inline-flex w-fit rounded-capsule px-2.5 py-0.5 text-[11px] font-semibold ${
                      dose.status === 'taken'
                        ? 'bg-leaf-100 text-leaf-700'
                        : 'bg-coral-100 text-coral-700'
                    }`}
                  >
                    {dose.status === 'taken' ? 'Taken' : 'Missed'}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
