import { useState } from 'react';
import { formatCurrency, formatNumber } from '../utils/calculations';
import { LocationPinIcon, TrashIcon } from './Icons';

const STATUS_BADGE = {
  Active: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
  Planning: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
};

export default function RecentProjects({
  projects,
  selectedProjectId,
  onInspectProject,
  onCycleStatus,
  onDeleteProject,
}) {
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProjects = projects.filter((project) => {
    const matchesStatus = statusFilter === 'All' || project.status === statusFilter;
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      project.name.toLowerCase().includes(query) ||
      project.location.toLowerCase().includes(query) ||
      project.buildingType.toLowerCase().includes(query);

    return matchesStatus && matchesQuery;
  });

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
        <div>
          <h3 className="text-base font-bold text-[#0b1e3b] sm:text-lg">Recent Projects</h3>
          <p className="text-xs text-slate-500">
            Persisted in SQLite3 — inspect or delete saved construction plans
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name or city..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0b1e3b] focus:bg-white focus:outline-none sm:w-48"
          />

          <div className="flex rounded-xl bg-slate-100 p-1">
            {['All', 'Active', 'Planning', 'Completed'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  statusFilter === status
                    ? 'bg-[#0b1e3b] text-white shadow-xs'
                    : 'text-slate-600 hover:text-[#0b1e3b]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className="p-10 text-center">
          <p className="text-sm font-semibold text-[#0b1e3b]">No matching projects found</p>
          <p className="mt-1 text-xs text-slate-500">
            Adjust your filter or create a new project using the sidebar.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-5 py-3">Project</th>
                  <th className="px-4 py-3">Building Type</th>
                  <th className="px-4 py-3">Area &amp; Floors</th>
                  <th className="px-4 py-3">Available Budget</th>
                  <th className="px-4 py-3">Progress</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProjects.map((project) => {
                  const isSelected = project.id === selectedProjectId;
                  return (
                    <tr
                      key={project.id}
                      className={`transition hover:bg-slate-50/90 ${
                        isSelected ? 'bg-[#f2f6fc]/70' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-[#0b1e3b]">{project.name}</div>
                        <div className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <LocationPinIcon className="h-3.5 w-3.5 text-slate-400" />
                          <span>{project.location}</span>
                          <span className="text-slate-300">•</span>
                          <span>#{project.id}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                        {project.buildingType}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600">
                        <div className="font-medium text-slate-800">
                          {formatNumber(project.area)} sq. ft.
                        </div>
                        <div className="text-slate-500">{project.floors} Floors</div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-[#0b1e3b]">
                        {formatCurrency(project.budget)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex w-28 items-center gap-2">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                            <div
                              className={`h-full rounded-full ${
                                project.status === 'Completed' ? 'bg-emerald-500' : 'bg-[#1a3b6e]'
                              }`}
                              style={{ width: `${project.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-slate-600">
                            {project.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => onCycleStatus(project.id)}
                          title="Click to cycle project status"
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition hover:opacity-85 ${
                            STATUS_BADGE[project.status] || STATUS_BADGE.Active
                          }`}
                        >
                          {project.status}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onInspectProject(project.id)}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0b1e3b] transition hover:border-[#0b1e3b] hover:bg-[#0b1e3b] hover:text-white"
                          >
                            Inspect
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project)}
                            aria-label={`Delete ${project.name}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="divide-y divide-slate-100 md:hidden">
            {filteredProjects.map((project) => (
              <div key={project.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-semibold text-[#0b1e3b]">{project.name}</h4>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <LocationPinIcon className="h-3.5 w-3.5" />
                      {project.location} • {project.buildingType} • #{project.id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCycleStatus(project.id)}
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      STATUS_BADGE[project.status] || STATUS_BADGE.Active
                    }`}
                  >
                    {project.status}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-xs">
                  <div>
                    <span className="block text-slate-400">Area</span>
                    <span className="font-semibold text-slate-800">
                      {formatNumber(project.area)} sq ft
                    </span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Floors</span>
                    <span className="font-semibold text-slate-800">{project.floors}</span>
                  </div>
                  <div>
                    <span className="block text-slate-400">Budget (INR)</span>
                    <span className="font-semibold text-[#0b1e3b]">
                      {formatCurrency(project.budget)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex min-w-[120px] flex-1 items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#1a3b6e]"
                        style={{ width: `${project.progress}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold text-slate-600">{project.progress}%</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onInspectProject(project.id)}
                      className="rounded-lg bg-[#0b1e3b] px-2.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(project)}
                      aria-label={`Delete ${project.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                    >
                      <TrashIcon className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
