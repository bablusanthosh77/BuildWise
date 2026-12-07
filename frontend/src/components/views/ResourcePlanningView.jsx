import { computeResourcePlan } from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';

export default function ResourcePlanningView({ projects, selectedProject, onSelectProject }) {
  if (!selectedProject) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Create a project first to view resource allocation.
      </div>
    );
  }

  const plan = computeResourcePlan(selectedProject);
  const totalCrew = plan.workforce.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
      />

      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-3.5 text-xs leading-relaxed text-amber-950">
        <strong className="font-semibold">Preliminary Planning Assumptions:</strong>{' '}
        {plan.assumptionsNote}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Workforce Allocation */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-[#0b1e3b]">Workforce Deployment</h3>
              <p className="text-xs text-slate-500">
                Estimated site personnel scaled by area, building type, and floors
              </p>
            </div>
            <span className="rounded-xl bg-[#0b1e3b] px-3 py-1 text-xs font-semibold text-amber-300">
              {totalCrew} Total Crew
            </span>
          </div>

          <div className="space-y-4">
            {plan.workforce.map((crew) => (
              <div
                key={crew.role}
                className="rounded-xl border border-slate-100 bg-slate-50/80 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0b1e3b]">{crew.role}</p>
                    <p className="text-xs text-slate-500">{crew.shift}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-[#0b1e3b]">{crew.count}</span>
                    <span className="ml-1 text-xs text-slate-500">staff</span>
                  </div>
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-sky-600"
                      style={{ width: `${crew.allocation}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600">
                    {crew.allocation}% Util.
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Material & Equipment */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#0b1e3b]">
                Preliminary Material Quantities
              </h3>
              <p className="text-xs text-slate-500">
                Computed from floor area, building type, and floor multiplier
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {plan.materials.map((mat) => (
                <div key={mat.name} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#0b1e3b]">{mat.name}</p>
                    <p className="text-xs text-slate-500">{mat.basis}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-[#f2f6fc] px-2.5 py-1 text-xs font-bold text-[#0b1e3b]">
                    {mat.quantity}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="mb-4 border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#0b1e3b]">Machinery &amp; Equipment Fleet</h3>
              <p className="text-xs text-slate-500">Recommended site equipment allocation</p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {plan.equipment.map((eq) => (
                <div
                  key={eq.name}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <p className="text-xs font-semibold text-[#0b1e3b]">{eq.name}</p>
                  <p className="mt-2 text-xl font-bold text-[#0b1e3b]">{eq.units}x</p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-700">
                    {eq.utilization}% Utilization
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
