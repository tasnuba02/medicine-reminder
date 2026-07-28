import { formatRepeat, formatTime } from '../utils/schedule'
import { scheduledDateTime } from '../utils/schedule'

export default function MedicineListItem({ medicine, onEdit, onDelete }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-capsule bg-teal-100 text-teal-700">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M10.5 20.5 3.5 13.5a5 5 0 1 1 7-7l7 7a5 5 0 1 1-7 7Z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m8 8 8 8" strokeLinecap="round" />
        </svg>
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-display text-base font-semibold text-ink">{medicine.name}</h3>
        <p className="text-sm text-ink/60">
          {medicine.dosage} · {formatTime(scheduledDateTime(medicine))} · {formatRepeat(medicine)}
        </p>
      </div>

      <div className="flex shrink-0 gap-2">
        <button onClick={() => onEdit(medicine)} className="btn-secondary !px-3 !py-2">
          Edit
        </button>
        <button onClick={() => onDelete(medicine)} className="btn-danger !px-3 !py-2">
          Delete
        </button>
      </div>
    </div>
  )
}
