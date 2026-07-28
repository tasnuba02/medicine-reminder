import { useState } from 'react'
import { useMedicines } from '../hooks/useMedicines'
import MedicineListItem from '../components/MedicineListItem'
import MedicineFormModal from '../components/MedicineFormModal'

export default function Medicines() {
  const { medicines, loading, addMedicine, updateMedicine, deleteMedicine } = useMedicines()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  function openAdd() {
    setEditing(null)
    setModalOpen(true)
  }

  function openEdit(medicine) {
    setEditing(medicine)
    setModalOpen(true)
  }

  async function handleSubmit(form) {
    if (editing) {
      await updateMedicine(editing.id, form)
    } else {
      await addMedicine(form)
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    await deleteMedicine(deleteTarget.id)
    setDeleteTarget(null)
  }

  return (
    <div className="space-y-6 pb-16">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">Your medicines</h1>
          <p className="text-sm text-ink/60">Manage what MediPulse reminds you about.</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          + Add medicine
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-ink/50">Loading…</p>
      ) : medicines.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-semibold text-ink">No medicines added yet</p>
          <p className="mt-1 text-sm text-ink/60">Tap "Add medicine" to create your first reminder.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {medicines.map((m) => (
            <MedicineListItem
              key={m.id}
              medicine={m}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
          ))}
        </div>
      )}

      <MedicineFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initialValue={editing}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-ink/40 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-xl2 bg-white p-6 shadow-lifted">
            <h2 className="font-display text-lg font-bold text-ink">Delete medicine?</h2>
            <p className="mt-2 text-sm text-ink/60">
              This will remove <span className="font-semibold">{deleteTarget.name}</span> and stop
              future reminders for it. Past history is kept.
            </p>
            <div className="mt-5 flex gap-3">
              <button onClick={() => setDeleteTarget(null)} className="btn-secondary flex-1">
                Cancel
              </button>
              <button onClick={confirmDelete} className="btn-danger flex-1">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
