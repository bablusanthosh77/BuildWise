import { useEffect, useRef, useState } from 'react';
import {
  estimateProjectMetrics,
  generateSchedulePhases,
} from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';

const PHASE_BADGE = {
  Completed: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  'In Progress': 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  Pending: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
};

const PHASE_BAR = {
  Completed: 'bg-emerald-500',
  'In Progress': 'bg-amber-500',
  Pending: 'bg-[#1a3b6e]',
};

export default function ScheduleView({
  projects,
  selectedProject,
  onSelectProject,
  onUpdateProgress,
}) {
  const [draftProgress, setDraftProgress] = useState(null);
  const saveTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [selectedProject?.id]);

  if (!selectedProject) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Create a project first to generate a construction schedule.
      </div>
    );
  }

  const displayedProgress =
    draftProgress && Number(draftProgress.projectId) === Number(selectedProject.id)
      ? draftProgress.value
      : selectedProject.progress;
  const projectWithDraft = { ...selectedProject, progress: displayedProgress };
  const phases = generateSchedulePhases(projectWithDraft);
  const { estimatedMonths } = estimateProjectMetrics(projectWithDraft);

  const handleSliderChange = (nextVal) => {
    setDraftProgress({ projectId: selectedProject.id, value: nextVal });
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onUpdateProgress(selectedProject.id, nextVal);
    }, 250);
  };

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-bold text-[#0b1e3b]">
              Construction Timeline ({estimatedMonths} Months / {estimatedMonths * 4} Weeks)
            </h3>
            <p className="text-xs text-slate-500">
              Adjust overall completion progress to update phases and persist to SQLite3
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-2">
            <label htmlFor="progress-slider" className="text-xs font-semibold text-[#0b1e3b]">
              Progress: {displayedProgress}%
            </label>
            <input
              id="progress-slider"
              type="range"
              min="0"
              max="100"
              value={displayedProgress}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="w-28 accent-[#0b1e3b]"
            />
          </div>
        </div>

        <div className="space-y-5">
          {phases.map((phase) => (
            <div key={phase.id} className="space-y-2 rounded-xl border border-slate-100 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                    Phase 0{phase.id} • {phase.team}
                  </span>
                  <h4 className="text-sm font-bold text-[#0b1e3b]">{phase.title}</h4>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-medium text-slate-500">
                    Weeks {phase.startWeek}–{phase.endWeek} ({phase.durationWeeks} wks)
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      PHASE_BADGE[phase.status]
                    }`}
                  >
                    {phase.status}
                  </span>
                </div>
              </div>

              <div className="relative h-3 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`absolute top-0 h-full rounded-full ${PHASE_BAR[phase.status]}`}
                  style={{
                    left: `${phase.leftPct}%`,
                    width: `${phase.widthPct}%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
