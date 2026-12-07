import { formatCurrency, formatNumber } from '../utils/calculations';
import { LocationPinIcon } from './Icons';

export default function ProjectSelectorBar({ projects, selectedProject, onSelectProject }) {
  if (!selectedProject) return null;

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:px-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[#0b1e3b] px-2 py-0.5 text-[11px] font-semibold text-amber-300">
            #{selectedProject.id}
          </span>
          <h2 className="text-base font-bold text-[#0b1e3b]">{selectedProject.name}</h2>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1">
            <LocationPinIcon className="h-3.5 w-3.5 text-slate-400" />
            {selectedProject.location}
          </span>
          <span>•</span>
          <span>{selectedProject.buildingType}</span>
          <span>•</span>
          <span>{formatNumber(selectedProject.area)} sq. ft.</span>
          <span>•</span>
          <span className="font-semibold text-[#0b1e3b]">
            Budget: {formatCurrency(selectedProject.budget)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="view-project-select" className="text-xs font-medium text-slate-500">
          Switch Project:
        </label>
        <select
          id="view-project-select"
          value={selectedProject.id}
          onChange={(e) => onSelectProject(Number(e.target.value))}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0b1e3b] focus:border-[#0b1e3b] focus:bg-white focus:outline-none"
        >
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
