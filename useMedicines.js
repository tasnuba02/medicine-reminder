import { useEffect, useState } from 'react'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../contexts/AuthContext'

const MEDICINES_COLLECTION = 'medicines'

export function useMedicines() {
  const { user } = useAuth()
  const [medicines, setMedicines] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setMedicines([])
      setLoading(false)
      return
    }
    const q = query(
      collection(db, MEDICINES_COLLECTION),
      where('uid', '==', user.uid),
      orderBy('createdAt', 'desc')
    )
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setMedicines(
          snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
        )
        setLoading(false)
      },
      (err) => {
        console.error('[MediPulse] medicines listener error:', err)
        setLoading(false)
      }
    )
    return unsubscribe
  }, [user])

  async function addMedicine({ name, dosage, time, repeatType, repeatDays }) {
    return addDoc(collection(db, MEDICINES_COLLECTION), {
      uid: user.uid,
      name,
      dosage,
      time,
      repeatType, // 'daily' | 'custom'
      repeatDays: repeatType === 'custom' ? repeatDays : [],
      active: true,
      createdAt: serverTimestamp(),
    })
  }

  async function updateMedicine(id, updates) {
    return updateDoc(doc(db, MEDICINES_COLLECTION, id), updates)
  }

  async function deleteMedicine(id) {
    return deleteDoc(doc(db, MEDICINES_COLLECTION, id))
  }

  return { medicines, loading, addMedicine, updateMedicine, deleteMedicine }
}
