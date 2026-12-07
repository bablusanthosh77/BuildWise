export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy', badge }) {
  const accentStyles = {
    navy: 'bg-[#0b1e3b] text-white',
    amber: 'bg-amber-50 text-amber-600 ring-1 ring-amber-200',
    sky: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
    emerald: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  };

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#1a3b6e]/30 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{title}</p>
          <p className="mt-2 text-xl font-bold tracking-tight text-[#0b1e3b] sm:text-2xl">
            {value}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            accentStyles[accent] || accentStyles.navy
          }`}
        >
          {Icon && <Icon className="h-5 w-5" />}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
        <span className="text-slate-500">{subtitle}</span>
        {badge && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold text-[#0b1e3b]">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
