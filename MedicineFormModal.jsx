import { useEffect, useState } from 'react'
import { WEEKDAYS } from '../utils/schedule'

const emptyForm = { name: '', dosage: '', time: '08:00', repeatType: 'daily', repeatDays: [] }

export default function MedicineFormModal({ open, onClose, onSubmit, initialValue }) {
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (open) {
      setForm(initialValue ? { ...emptyForm, ...initialValue } : emptyForm)
      setError('')
    }
  }, [open, initialValue])

  if (!open) return null

  function toggleDay(value) {
    setForm((f) => ({
      ...f,
      repeatDays: f.repeatDays.includes(value)
        ? f.repeatDays.filter((d) => d !== value)
        : [...f.repeatDays, value].sort(),
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.dosage.trim() || !form.time) {
      setError('Please fill in the medicine name, dosage, and time.')
      return
    }
    if (form.repeatType === 'custom' && form.repeatDays.length === 0) {
      setError('Select at least one day, or switch to Daily.')
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(form)
      onClose()
    } catch (err) {
      setError('Could not save this medicine. Please try again.')
      console.error(err)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/40 backdrop-blur-sm sm:items-center">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-xl2 bg-white p-6 shadow-lifted sm:rounded-xl2">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-ink">
            {initialValue ? 'Edit medicine' : 'Add medicine'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-ink/40 hover:bg-teal-50 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <p className="rounded-xl bg-coral-100 px-3 py-2 text-sm text-coral-700">{error}</p>
          )}

          <div>
            <label className="label" htmlFor="name">Medicine name</label>
            <input
              id="name"
              className="input-field"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Metformin"
            />
          </div>

          <div>
            <label className="label" htmlFor="dosage">Dosage</label>
            <input
              id="dosage"
              className="input-field"
              value={form.dosage}
              onChange={(e) => setForm((f) => ({ ...f, dosage: e.target.value }))}
              placeholder="e.g. 500mg, 1 tablet"
            />
          </div>

          <div>
            <label className="label" htmlFor="time">Reminder time</label>
            <input
              id="time"
              type="time"
              className="input-field"
              value={form.time}
              onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
            />
          </div>

          <div>
            <span className="label">Repeat schedule</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, repeatType: 'daily' }))}
                className={`flex-1 rounded-capsule border px-4 py-2 text-sm font-semibold transition ${
                  form.repeatType === 'daily'
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-teal-100 bg-white text-ink/60'
                }`}
              >
                Daily
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, repeatType: 'custom' }))}
                className={`flex-1 rounded-capsule border px-4 py-2 text-sm font-semibold transition ${
                  form.repeatType === 'custom'
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-teal-100 bg-white text-ink/60'
                }`}
              >
                Selected days
              </button>
            </div>

            {form.repeatType === 'custom' && (
              <div className="mt-3 flex flex-wrap gap-2">
                {WEEKDAYS.map((day) => (
                  <button
                    key={day.value}
                    type="button"
                    onClick={() => toggleDay(day.value)}
                    className={`h-10 w-12 rounded-xl border text-sm font-semibold transition ${
                      form.repeatDays.includes(day.value)
                        ? 'border-teal-600 bg-teal-100 text-teal-700'
                        : 'border-teal-100 bg-white text-ink/50'
                    }`}
                  >
                    {day.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1">
              {submitting ? 'Saving…' : initialValue ? 'Save changes' : 'Add medicine'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
