import { useEffect, useMemo, useState } from 'react'
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'
import { isMedicineActiveOnDate, scheduledDateTime, todayKey } from '../utils/schedule'

const DOSES_COLLECTION = 'doses'

// A dose's Firestore document id is deterministic: {medicineId}_{YYYY-MM-DD}.
// That makes "create today's doses" an idempotent operation — running it
// repeatedly (on every app load) never creates duplicates or clobbers a
// dose that's already been confirmed or missed.
function doseId(medicineId, dateKey) {
  return `${medicineId}_${dateKey}`
}

export function useDoses(medicines) {
  const { user } = useAuth()
  const [doses, setDoses] = useState([])
  const [loading, setLoading] = useState(true)
  const dateKey = todayKey()

  // Real-time listener for today's doses only (dashboard scope).
  useEffect(() => {
    if (!user) {
      setDoses([])
      setLoading(false)
      return
    }
    const q = query(
      collection(db, DOSES_COLLECTION),
      where('uid', '==', user.uid),
      where('date', '==', dateKey)
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setDoses(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('[MediPulse] doses listener error:', err)
        setLoading(false)
      }
    )
    return unsubscribe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, dateKey])

  // Whenever the medicine list changes, make sure every active medicine
  // scheduled for today has a corresponding dose document. Safe to call
  // often — writes are skipped for doses that already exist.
  useEffect(() => {
    if (!user || !medicines?.length) return
    const now = new Date()
    const existingIds = new Set(doses.map((d) => d.id))

    medicines
      .filter((m) => m.active !== false && isMedicineActiveOnDate(m, now))
      .forEach((m) => {
        const id = doseId(m.id, dateKey)
        if (existingIds.has(id)) return
        const scheduled = scheduledDateTime(m, now)
        setDoc(doc(db, DOSES_COLLECTION, id), {
          uid: user.uid,
          medicineId: m.id,
          medicineName: m.name,
          dosage: m.dosage,
          date: dateKey,
          scheduledTime: scheduled.toISOString(),
          status: 'upcoming',
          stage: -1, // -1 = no reminder notification fired yet
          takenAt: null,
          createdAt: serverTimestamp(),
        }).catch((err) => console.error('[MediPulse] failed to create dose:', err))
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [medicines, user, dateKey, doses.length])

  async function markTaken(id) {
    return updateDoc(doc(db, DOSES_COLLECTION, id), {
      status: 'taken',
      takenAt: new Date().toISOString(),
    })
  }

  async function markMissed(id) {
    return updateDoc(doc(db, DOSES_COLLECTION, id), {
      status: 'missed',
    })
  }

  // Called by the reminder engine whenever a reminder-stage notification
  // fires (stage 0 = "time to take it", 1 = +15m nudge, 2 = final nudge).
  // Any of these also mean the dose is now actively waiting on the user.
  async function setStage(id, stage) {
    return updateDoc(doc(db, DOSES_COLLECTION, id), { stage, status: 'waiting' })
  }

  const sorted = useMemo(
    () =>
      [...doses].sort(
        (a, b) => new Date(a.scheduledTime) - new Date(b.scheduledTime)
      ),
    [doses]
  )

  return { doses: sorted, loading, markTaken, markMissed, setStage }
}

// Full history (all dates) for the History page.
export function useDoseHistory() {
  const { user } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setHistory([])
      setLoading(false)
      return
    }
    const q = query(
      collection(db, DOSES_COLLECTION),
      where('uid', '==', user.uid),
      orderBy('scheduledTime', 'desc')
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setHistory(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
        setLoading(false)
      },
      (err) => {
        console.error('[MediPulse] history listener error:', err)
        setLoading(false)
      }
    )
    return unsubscribe
  }, [user])

  return { history, loading }
}
