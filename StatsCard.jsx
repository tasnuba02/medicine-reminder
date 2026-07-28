export default function StatsCard({ label, value, tone = 'teal', suffix = '' }) {
  const toneClasses = {
    teal: 'bg-teal-50 text-teal-700',
    leaf: 'bg-leaf-100 text-leaf-700',
    coral: 'bg-coral-100 text-coral-700',
    amber: 'bg-amber-100 text-amber-700',
  }[tone]

  return (
    <div className="card flex flex-col gap-1 p-5">
      <span className="text-xs font-semibold uppercase tracking-wide text-ink/50">
        {label}
      </span>
      <div className="flex items-baseline gap-1">
        <span className="font-display text-3xl font-bold text-ink">{value}</span>
        {suffix && <span className="text-sm font-medium text-ink/50">{suffix}</span>}
      </div>
      <span className={`mt-1 inline-flex w-fit rounded-capsule px-2 py-0.5 text-[11px] font-semibold ${toneClasses}`}>
        Today
      </span>
    </div>
  )
}
