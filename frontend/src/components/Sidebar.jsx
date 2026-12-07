import {
  AiSparkIcon,
  BuildWiseLogo,
  CloseIcon,
  CostIcon,
  NewProjectIcon,
  OverviewIcon,
  ReportsIcon,
  ResourceIcon,
  ScheduleIcon,
} from './Icons';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: OverviewIcon },
  { id: 'new-project', label: 'New Project', icon: NewProjectIcon },
  { id: 'cost-estimation', label: 'Cost Estimation', icon: CostIcon },
  { id: 'resource-planning', label: 'Resource Planning', icon: ResourceIcon },
  { id: 'construction-schedule', label: 'Construction Schedule', icon: ScheduleIcon },
  { id: 'ai-assistant', label: 'AI Assistant', icon: AiSparkIcon },
  { id: 'reports', label: 'Reports', icon: ReportsIcon },
];

export default function Sidebar({ activeTab, onSelectTab, isOpen, onClose, projectCount }) {
  const handleSelect = (tabId) => {
    onSelectTab(tabId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0b1e3b] text-white shadow-2xl transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="blueprint-grid flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-3">
            <BuildWiseLogo className="h-10 w-10 shrink-0" light />
            <div>
              <span className="block text-lg font-bold tracking-tight text-white">
                Build<span className="text-amber-400">Wise</span>
              </span>
              <span className="block text-[11px] font-medium tracking-wider text-sky-200/80 uppercase">
                AI Construction Suite
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pt-5 pb-2">
          <p className="px-3 text-[11px] font-semibold tracking-widest text-sky-200/60 uppercase">
            Planning Modules
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-6" aria-label="Primary Sidebar Navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-white text-[#0b1e3b] shadow-md'
                    : 'text-slate-200 hover:bg-white/10 hover:text-white'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#0b1e3b] text-amber-400'
                      : 'bg-white/5 text-sky-200 group-hover:bg-white/10 group-hover:text-white'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="flex-1 truncate">{item.label}</span>
                {item.id === 'ai-assistant' && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                      isActive
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-amber-400/20 text-amber-300'
                    }`}
                  >
                    AI
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs text-sky-100/80">
              <span>Workspace Portfolio</span>
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                {projectCount} Projects
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300/80">
              Connected to SQLite3 (buildwise.db) and Groq AI for persistent construction planning.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
