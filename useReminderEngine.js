import { useEffect, useRef } from 'react'
import { sendNotification } from '../utils/notifications'
import { MISSED_AFTER_MIN, REMINDER_STAGES_MIN, stageForElapsedMinutes } from '../utils/schedule'

const STAGE_MESSAGES = [
  {
    title: 'Time to take your medicine',
    body: (dose) => `${dose.medicineName} — ${dose.dosage}. Tap "I Took It" once you've taken it.`,
  },
  {
    title: "You haven't confirmed taking your medicine",
    body: (dose) => `Reminder: ${dose.medicineName} (${dose.dosage}) is still waiting for confirmation.`,
  },
  {
    title: 'Final reminder',
    body: (dose) => `Last call for ${dose.medicineName} — please confirm before it's marked missed.`,
  },
]

/**
 * Drives the confirmation-based reminder workflow described in the spec:
 *  - t+0m  -> "Time to take your medicine" notification, status -> waiting
 *  - t+15m -> "You haven't confirmed..." nudge
 *  - t+30m -> final reminder
 *  - t+60m -> auto-marked as Missed if still unconfirmed
 *  - "I Took It" at any point records the timestamp and stops all reminders
 *
 * This runs entirely client-side via setTimeout while the app is open, and
 * self-corrects on every render: if the tab was closed and reopened after
 * a stage boundary passed, it immediately fires the catch-up state instead
 * of waiting, so nothing silently falls out of sync with Firestore.
 */
export function useReminderEngine(doses, { markMissed, setStage }) {
  const timers = useRef(new Map())

  useEffect(() => {
    // Clear any timers whose dose no longer exists in the current list.
    const activeIds = new Set(doses.map((d) => d.id))
    for (const [id, timerId] of timers.current.entries()) {
      if (!activeIds.has(id)) {
        clearTimeout(timerId)
        timers.current.delete(id)
      }
    }

    doses.forEach((dose) => {
      // Resolved doses need no timers at all.
      if (dose.status === 'taken' || dose.status === 'missed') {
        const existing = timers.current.get(dose.id)
        if (existing) {
          clearTimeout(existing)
          timers.current.delete(dose.id)
        }
        return
      }

      scheduleNextCheck(dose)
    })

    return () => {
      // On unmount, clear everything to avoid leaking timers.
      for (const timerId of timers.current.values()) clearTimeout(timerId)
      timers.current.clear()
    }

    function scheduleNextCheck(dose) {
      const scheduled = new Date(dose.scheduledTime)
      const now = new Date()
      const elapsedMin = (now - scheduled) / 60000
      const lastFired = dose.stage ?? -1
      const targetStage = stageForElapsedMinutes(elapsedMin)

      // Clear any prior timer for this dose before scheduling a fresh one.
      const existing = timers.current.get(dose.id)
      if (existing) clearTimeout(existing)

      if (targetStage >= 3) {
        // Past the one-hour window with no confirmation -> auto-miss.
        markMissed(dose.id).catch((e) => console.error('[MediPulse] markMissed failed:', e))
        return
      }

      if (targetStage > lastFired) {
        // A stage boundary has been crossed (or this is the very first
        // check) — fire the notification and persist the new stage.
        const msg = STAGE_MESSAGES[targetStage]
        sendNotification(msg.title, { body: msg.body(dose), tag: dose.id })
        setStage(dose.id, targetStage).catch((e) =>
          console.error('[MediPulse] setStage failed:', e)
        )
      }

      // Figure out ms until the next boundary (next stage, or the
      // 60-minute missed cutoff) and schedule a re-check then.
      const boundaries = [...REMINDER_STAGES_MIN, MISSED_AFTER_MIN]
      const nextBoundaryMin = boundaries.find((m) => m > elapsedMin + 0.001)
      const msUntilNext = Math.max(
        1000,
        (nextBoundaryMin - elapsedMin) * 60000
      )

      const timerId = setTimeout(() => {
        // Re-run the same logic at the next boundary. We re-read the dose
        // from the latest closure via the effect re-running on doses change,
        // but since setStage/markMissed trigger a Firestore update -> new
        // snapshot -> effect re-run, this timer's only job is to trigger
        // that next check even if nothing else changed in between.
        scheduleNextCheck({ ...dose, stage: targetStage })
      }, msUntilNext)

      timers.current.set(dose.id, timerId)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doses])
}
