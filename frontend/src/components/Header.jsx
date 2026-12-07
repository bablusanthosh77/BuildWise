import { BuildWiseLogo, MenuIcon } from './Icons';

const TAB_TITLES = {
  overview: {
    title: 'Executive Overview',
    subtitle: 'Portfolio metrics, active builds, and rapid planning controls',
  },
  'new-project': {
    title: 'Create New Project',
    subtitle: 'Define site parameters and generate baseline structural metrics',
  },
  'cost-estimation': {
    title: 'Cost Estimation',
    subtitle: 'Itemized budget breakdown and square-foot cost benchmarks',
  },
  'resource-planning': {
    title: 'Resource Planning',
    subtitle: 'Workforce staffing, heavy machinery, and material quantities',
  },
  'construction-schedule': {
    title: 'Construction Schedule',
    subtitle: 'Phase-by-phase Gantt timeline and milestone tracking',
  },
  'ai-assistant': {
    title: 'AI Planning Assistant',
    subtitle: 'Interactive construction feasibility, risk, and optimization insights',
  },
  reports: {
    title: 'Project Reports',
    subtitle: 'Individual project report, cost breakdown, and printable documentation',
  },
};

export default function Header({
  activeTab,
  onOpenMenu,
  projects,
  selectedProjectId,
  onSelectProject,
  onNewProjectClick,
}) {
  const current = TAB_TITLES[activeTab] || TAB_TITLES.overview;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-[#0b1e3b] hover:bg-slate-50 lg:hidden"
            aria-label="Open navigation menu"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 lg:hidden">
            <BuildWiseLogo className="h-8 w-8" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-[#0b1e3b] sm:text-xl">
              {current.title}
            </h1>
            <p className="hidden text-xs text-slate-500 sm:block">{current.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {projects.length > 0 && (
            <div className="hidden items-center gap-2 md:flex">
              <label htmlFor="active-project-select" className="text-xs font-medium text-slate-500">
                Active Project:
              </label>
              <select
                id="active-project-select"
                value={selectedProjectId}
                onChange={(e) => onSelectProject(Number(e.target.value))}
                className="max-w-[220px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0b1e3b] focus:border-[#0b1e3b] focus:bg-white focus:outline-none"
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab !== 'new-project' && (
            <button
              type="button"
              onClick={onNewProjectClick}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b1e3b] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#16365d] sm:text-sm"
            >
              <span className="text-amber-400">+</span>
              <span>New Project</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
