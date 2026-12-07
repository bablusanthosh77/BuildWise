import { useEffect, useState } from 'react';
import { fetchProjectById } from '../../services/projectsApi';
import {
  calculateCostEstimate,
  compareBudget,
  computeCostBreakdown,
  computeResourcePlan,
  estimateProjectMetrics,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';
import { BuildWiseLogo, LocationPinIcon } from '../Icons';

const STATUS_BADGE = {
  within: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  exceeded: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  utilized: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
};

const BAR_COLOR = {
  within: 'bg-emerald-500',
  exceeded: 'bg-rose-500',
  utilized: 'bg-amber-500',
};

export default function ReportsView({ projects, selectedProject, onSelectProject }) {
  const [dbProject, setDbProject] = useState(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');

  const activeId = selectedProject?.id ?? null;

  useEffect(() => {
    if (!activeId) return undefined;

    let active = true;
    fetchProjectById(activeId)
      .then((freshRecord) => {
        if (!active) return;
        setDbProject(freshRecord);
        setDetailError('');
      })
      .catch((err) => {
        if (!active) return;
        setDetailError(err?.message || `Unable to load report data for project #${activeId}.`);
      })
      .finally(() => {
        if (active) setIsLoadingDetail(false);
      });

    return () => {
      active = false;
    };
  }, [activeId]);

  const handleProjectChange = (nextId) => {
    setIsLoadingDetail(true);
    setDetailError('');
    onSelectProject(nextId);
  };

  if (!projects || projects.length === 0 || !selectedProject) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
        <h2 className="text-base font-bold text-[#0b1e3b]">No Saved Projects Available</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          Create a construction project first to generate an individual project report from SQLite3.
        </p>
      </div>
    );
  }

  const project =
    dbProject && Number(dbProject.id) === Number(selectedProject.id)
      ? dbProject
      : selectedProject;

  const hasValidSpecs =
    Number(project.area) > 0 &&
    Number(project.floors) >= 1 &&
    Boolean(project.buildingType);

  const estimate = calculateCostEstimate(project);
  const baseCost =
    Number(project.baseCost) > 0 ? Number(project.baseCost) : estimate.baseConstructionCost;
  const estimatedTotalCost =
    Number(project.estimatedTotalCost) > 0
      ? Number(project.estimatedTotalCost)
      : estimate.estimatedTotalCost;
  const additionalExpenses = Math.max(0, estimatedTotalCost - baseCost - estimate.contingencyAllowance);
  const availableBudget = Number(project.budget) || 0;

  const budgetComparison = compareBudget(estimatedTotalCost, availableBudget);
  const utilizationPct =
    availableBudget > 0 ? Math.round((estimatedTotalCost / availableBudget) * 100) : null;
  const cappedBarWidth = utilizationPct !== null ? Math.min(100, utilizationPct) : 100;

  const breakdown = computeCostBreakdown(project);
  const metrics = hasValidSpecs ? estimateProjectMetrics(project) : null;
  const resources = hasValidSpecs ? computeResourcePlan(project) : null;

  const totalCrew = resources
    ? resources.workforce.reduce((sum, item) => sum + item.count, 0)
    : null;

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Project Selector & Print Action Bar (hidden during print) */}
      <div className="no-print flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="report-project-select"
            className="text-xs font-bold tracking-wider text-[#0b1e3b] uppercase"
          >
            Select Project:
          </label>
          <select
            id="report-project-select"
            value={project.id}
            onChange={(e) => handleProjectChange(Number(e.target.value))}
            className="min-w-[230px] rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-[#0b1e3b] focus:border-[#0b1e3b] focus:bg-white focus:outline-none"
          >
            {projects.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} (#{item.id})
              </option>
            ))}
          </select>
          {isLoadingDetail && (
            <span className="text-xs font-medium text-slate-500">Syncing SQLite3 record...</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center justify-center rounded-xl bg-[#0b1e3b] px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1a3b6e] sm:text-sm"
        >
          Print Report
        </button>
      </div>

      {detailError && (
        <div
          role="alert"
          className="no-print rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-xs text-rose-800"
        >
          {detailError}
        </div>
      )}

      {/* Printable Individual Project Report */}
      <article className="print-report space-y-6">
        {/* Report Header Banner */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-3.5">
              <BuildWiseLogo className="h-11 w-11 shrink-0" />
              <div>
                <p className="text-xs font-bold tracking-widest text-amber-600 uppercase">
                  BuildWise – Generative AI-Powered Construction Planning Platform
                </p>
                <h2 className="mt-1 text-xl font-bold text-[#0b1e3b] sm:text-2xl">
                  Individual Construction Project Report
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Generated from SQLite3 Record • Report Date: {generatedDate}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="rounded-lg bg-[#0b1e3b] px-3 py-1 text-xs font-semibold text-amber-300">
                Project ID: #{project.id}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  STATUS_BADGE[budgetComparison.status]
                }`}
              >
                {budgetComparison.label}
              </span>
            </div>
          </div>

          {/* Project Specifications Grid */}
          <dl className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Project Name
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0b1e3b]">{project.name}</dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Building Type
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#0b1e3b]">
                {project.buildingType || 'Not yet available'}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Location
              </dt>
              <dd className="mt-1 flex items-center gap-1 text-sm font-semibold text-[#0b1e3b]">
                <LocationPinIcon className="h-4 w-4 text-slate-400" />
                <span>{project.location || 'Not yet available'}</span>
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Construction Area
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0b1e3b]">
                {Number(project.area) > 0
                  ? `${formatNumber(project.area)} sq. ft.`
                  : 'Not yet available'}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Number of Floors
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0b1e3b]">
                {Number(project.floors) >= 1
                  ? `${project.floors} Floor(s)`
                  : 'Not yet available'}
              </dd>
            </div>
            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <dt className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                Estimated Project Duration
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#0b1e3b]">
                {metrics ? `${metrics.estimatedMonths} Months` : 'Not yet available'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Financial & Budget Analysis */}
        <section className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0b1e3b]">
                Cost Estimation &amp; Budget Analysis (INR)
              </h3>
              <p className="text-xs text-slate-500">
                Comparison of illustrative construction expenditure against available budget limit
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                STATUS_BADGE[budgetComparison.status]
              }`}
            >
              {budgetComparison.label}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Original / Base Construction Cost
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0b1e3b]">
                {formatCurrency(baseCost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Base Rate: {formatCurrency(estimate.applicableBaseRatePerSqFt)} / sq. ft.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Additional Expenses
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0b1e3b]">
                {formatCurrency(additionalExpenses)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Plus Contingency Allowance: {formatCurrency(estimate.contingencyAllowance)}
              </p>
            </div>

            <div className="rounded-xl border-2 border-[#0b1e3b]/20 bg-[#f2f6fc]/60 p-4">
              <p className="text-xs font-semibold text-[#0b1e3b] uppercase">
                Estimated Total Construction Cost
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0b1e3b]">
                {formatCurrency(estimatedTotalCost)}
              </p>
              <p className="mt-1 text-[11px] text-slate-600">
                Base Cost + Additional Expenses + Contingency
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Available Budget
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0b1e3b]">
                {formatCurrency(availableBudget)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Project spending limit</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                {budgetComparison.status === 'exceeded'
                  ? 'Budget Deficit (Additional Required)'
                  : 'Remaining Budget'}
              </p>
              <p
                className={`mt-1.5 text-xl font-bold ${
                  budgetComparison.status === 'exceeded'
                    ? 'text-rose-600'
                    : budgetComparison.status === 'within'
                    ? 'text-emerald-600'
                    : 'text-amber-700'
                }`}
              >
                {formatCurrency(budgetComparison.difference)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Status: {budgetComparison.label}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Budget Utilization Percentage
              </p>
              <p className="mt-1.5 text-xl font-bold text-[#0b1e3b]">
                {utilizationPct !== null ? `${utilizationPct}%` : 'Not yet available'}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${BAR_COLOR[budgetComparison.status]}`}
                  style={{ width: `${cappedBarWidth}%` }}
                />
              </div>
            </div>
          </div>

          {/* Itemized Cost Breakdown Table */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  <th className="px-4 py-2.5">Cost Component</th>
                  <th className="px-4 py-2.5">Group</th>
                  <th className="px-4 py-2.5 text-right">Share</th>
                  <th className="px-4 py-2.5 text-right">Estimated Amount (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {breakdown.map((item) => (
                  <tr key={item.key}>
                    <td className="px-4 py-2.5 font-medium text-[#0b1e3b]">{item.label}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-500">{item.group}</td>
                    <td className="px-4 py-2.5 text-right text-slate-600">{item.percentage}%</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-[#0b1e3b]">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Workforce, Material & Equipment Requirements */}
        <section className="break-inside-avoid rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-[#0b1e3b]">
                Workforce, Material &amp; Equipment Requirements
              </h3>
              <p className="text-xs text-slate-500">
                Preliminary resource requirements computed strictly from {project.name}&apos;s specifications
              </p>
            </div>
            {totalCrew !== null && (
              <span className="rounded-lg bg-[#0b1e3b] px-3 py-1 text-xs font-semibold text-amber-300">
                Total Crew: {totalCrew} Staff
              </span>
            )}
          </div>

          {!resources ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
              Not yet available — complete construction area, building type, and floor count to
              compute preliminary resource requirements.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Workforce Requirements */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#0b1e3b] uppercase">
                  Workforce Requirements
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.workforce.map((crew) => (
                    <li
                      key={crew.role}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="text-slate-700">{crew.role}</span>
                      <span className="font-bold text-[#0b1e3b]">{crew.count} staff</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Material Requirements */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#0b1e3b] uppercase">
                  Material Requirements
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.materials.map((mat) => (
                    <li
                      key={mat.name}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="text-slate-700">{mat.name}</span>
                      <span className="shrink-0 font-bold text-[#0b1e3b]">{mat.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Equipment Requirements */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h4 className="mb-3 text-xs font-bold tracking-wider text-[#0b1e3b] uppercase">
                  Equipment Requirements
                </h4>
                <ul className="space-y-2.5 text-xs">
                  {resources.equipment.map((eq) => (
                    <li
                      key={eq.name}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 last:border-b-0 last:pb-0"
                    >
                      <span className="text-slate-700">{eq.name}</span>
                      <span className="font-bold text-[#0b1e3b]">
                        {eq.units} unit(s) • {eq.utilization}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-[11px] text-amber-950">
            <strong>Disclaimer:</strong> All cost figures (INR) and material/workforce quantities in
            this report are illustrative preliminary planning estimates and should not be treated as
            certified structural engineering BOQs or exact contractor quotations.
          </p>
        </section>
      </article>
    </div>
  );
}
