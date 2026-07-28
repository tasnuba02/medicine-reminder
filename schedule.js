// Helpers for turning a medicine's repeat schedule into concrete dates,
// and for formatting times/dates consistently across the app.

export const WEEKDAYS = [
  { label: 'Sun', value: 0 },
  { label: 'Mon', value: 1 },
  { label: 'Tue', value: 2 },
  { label: 'Wed', value: 3 },
  { label: 'Thu', value: 4 },
  { label: 'Fri', value: 5 },
  { label: 'Sat', value: 6 },
]

// Reminder timing constants (in minutes) — matches the spec:
// t0 = scheduled time, +15m = 2nd nudge, +30m = final nudge, +60m = auto-missed.
export const REMINDER_STAGES_MIN = [0, 15, 30]
export const MISSED_AFTER_MIN = 60

export function todayKey(date = new Date()) {
  const d = new Date(date)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isMedicineActiveOnDate(medicine, date) {
  if (medicine.repeatType === 'daily') return true
  const dow = date.getDay()
  return Array.isArray(medicine.repeatDays) && medicine.repeatDays.includes(dow)
}

// Combine a medicine's HH:mm time with a given date to get a real Date object.
export function scheduledDateTime(medicine, date = new Date()) {
  const [h, m] = medicine.time.split(':').map(Number)
  const d = new Date(date)
  d.setHours(h, m, 0, 0)
  return d
}

export function formatTime(dateInput) {
  if (!dateInput) return '—'
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export function formatDate(dateInput) {
  if (!dateInput) return '—'
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput)
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatRepeat(medicine) {
  if (medicine.repeatType === 'daily') return 'Daily'
  if (!medicine.repeatDays?.length) return 'No days selected'
  return medicine.repeatDays
    .slice()
    .sort((a, b) => a - b)
    .map((v) => WEEKDAYS.find((w) => w.value === v)?.label)
    .join(', ')
}

// Given elapsed minutes since scheduled time, figure out which reminder
// stage we should be at (-1 = not due yet, 0 = just fired, 1 = +15m nudge,
// 2 = +30m final, 3 = past the 60-minute window and should be auto-missed).
export function stageForElapsedMinutes(elapsedMin) {
  if (elapsedMin < 0) return -1
  if (elapsedMin >= MISSED_AFTER_MIN) return 3
  if (elapsedMin >= REMINDER_STAGES_MIN[2]) return 2
  if (elapsedMin >= REMINDER_STAGES_MIN[1]) return 1
  return 0
}

export function computeAdherence(doses) {
  const taken = doses.filter((d) => d.status === 'taken').length
  const missed = doses.filter((d) => d.status === 'missed').length
  const total = taken + missed
  const percent = total === 0 ? 100 : Math.round((taken / total) * 100)
  return { taken, missed, total, percent }
}
