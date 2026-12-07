import {
  calculateCostEstimate,
  computeCostBreakdown,
  formatCurrency,
  formatNumber,
} from '../../utils/calculations';
import ProjectSelectorBar from '../ProjectSelectorBar';

const STATUS_BADGE_MAP = {
  within: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  exceeded: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200',
  utilized: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
};

const BAR_COLOR_MAP = {
  within: 'bg-emerald-500',
  exceeded: 'bg-rose-500',
  utilized: 'bg-amber-500',
};

export default function CostEstimationView({ projects, selectedProject, onSelectProject }) {
  if (!selectedProject) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Create a project first to analyze cost breakdowns.
      </div>
    );
  }

  const estimate = calculateCostEstimate(selectedProject);
  const breakdown = computeCostBreakdown(selectedProject);
  const { budgetComparison } = estimate;

  const budgetUsagePct =
    estimate.availableBudget > 0
      ? Math.min(100, Math.round((estimate.estimatedTotalCost / estimate.availableBudget) * 100))
      : 100;

  return (
    <div className="space-y-6">
      <ProjectSelectorBar
        projects={projects}
        selectedProject={selectedProject}
        onSelectProject={onSelectProject}
      />

      {/* Illustrative Indian Rate Notice */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-3.5 text-xs leading-relaxed text-amber-950">
        <strong className="font-semibold">Illustrative Indian Rate Basis:</strong> Estimates use
        configurable baseline rates for{' '}
        <span className="font-semibold">{estimate.buildingType}</span> in{' '}
        <span className="font-semibold">{estimate.locationInfo.matchedLocation}</span> (
        {estimate.locationInfo.tier}, index {estimate.locationInfo.multiplier.toFixed(2)}x, floor
        factor {estimate.floorMultiplier.toFixed(2)}x). These figures are preliminary planning
        estimates, not exact market quotations.
      </div>

      {/* Primary Cost & Budget Comparison Cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Card A: Original / Base Construction Cost */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Original / Base Construction Cost
              </p>
              <span className="rounded-md bg-[#f2f6fc] px-2 py-0.5 text-[11px] font-semibold text-[#0b1e3b]">
                Formula A
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0b1e3b]">
              {formatCurrency(estimate.baseConstructionCost)}
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              {formatNumber(estimate.area)} sq. ft. ×{' '}
              {formatCurrency(estimate.applicableBaseRatePerSqFt)} / sq. ft.
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Base Material Cost</span>
              <span className="font-semibold text-[#0b1e3b]">
                {formatCurrency(estimate.baseMaterialCost)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Base Labour Cost</span>
              <span className="font-semibold text-[#0b1e3b]">
                {formatCurrency(estimate.baseLabourCost)}
              </span>
            </div>
          </div>
        </div>

        {/* Card B: Additional Expenses & Rate Summary */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Additional Expenses &amp; Contingency
              </p>
              <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700">
                Non-Base
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0b1e3b]">
              {formatCurrency(estimate.additionalExpensesTotal + estimate.contingencyAllowance)}
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              Effective Total Rate: {formatCurrency(estimate.totalRatePerSqFt)} / sq. ft.
            </p>
          </div>

          <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Additional Expenses (MEP, Equip, Logistics, Site, Taxes)</span>
              <span className="font-semibold text-[#0b1e3b]">
                {formatCurrency(estimate.additionalExpensesTotal)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Contingency Allowance ({estimate.contingencyPercentage}%)</span>
              <span className="font-semibold text-[#0b1e3b]">
                {formatCurrency(estimate.contingencyAllowance)}
              </span>
            </div>
          </div>
        </div>

        {/* Card C: Estimated Total Cost & Available Budget Comparison (replaces Contingency Simulation) */}
        <div className="flex flex-col justify-between rounded-2xl border-2 border-[#0b1e3b]/15 bg-white p-5 shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Estimated Total Cost
              </p>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                  STATUS_BADGE_MAP[budgetComparison.status]
                }`}
              >
                {budgetComparison.label}
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#0b1e3b]">
              {formatCurrency(estimate.estimatedTotalCost)}
            </p>

            <dl className="mt-3 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <dt>Original / Base Cost</dt>
                <dd className="font-semibold text-slate-800">
                  {formatCurrency(estimate.baseConstructionCost)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Additional Expenses + Contingency</dt>
                <dd className="font-semibold text-slate-800">
                  {formatCurrency(
                    estimate.additionalExpensesTotal + estimate.contingencyAllowance
                  )}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-1.5">
                <dt>Available Budget (INR)</dt>
                <dd className="font-bold text-[#0b1e3b]">
                  {formatCurrency(estimate.availableBudget)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-[#0b1e3b]">
                  {budgetComparison.differenceLabel}
                </dt>
                <dd
                  className={`font-bold ${
                    budgetComparison.status === 'exceeded'
                      ? 'text-rose-600'
                      : budgetComparison.status === 'within'
                      ? 'text-emerald-600'
                      : 'text-amber-700'
                  }`}
                >
                  {formatCurrency(budgetComparison.difference)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-4">
            <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-500">
              <span>Budget Utilization</span>
              <span>
                {estimate.availableBudget > 0
                  ? `${Math.round((estimate.estimatedTotalCost / estimate.availableBudget) * 100)}%`
                  : 'N/A'}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${BAR_COLOR_MAP[budgetComparison.status]}`}
                style={{ width: `${budgetUsagePct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category-Wise Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-[#0b1e3b]">
              Itemized Cost Breakdown (INR)
            </h3>
            <p className="text-xs text-slate-500">
              Mutually exclusive base cost, additional expenses, and contingency components summing
              to {formatCurrency(estimate.estimatedTotalCost)}
            </p>
          </div>
          <span className="rounded-full bg-[#f2f6fc] px-3 py-1 text-xs font-semibold text-[#0b1e3b]">
            Zero Double-Counting
          </span>
        </div>

        <div className="space-y-4">
          {breakdown.map((item) => (
            <div key={item.key} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div>
                  <span className="mr-2 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase">
                    {item.group}
                  </span>
                  <span className="font-semibold text-[#0b1e3b]">{item.label}</span>
                  <span className="ml-2 hidden text-xs text-slate-500 sm:inline">
                    — {item.description}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-slate-500">{item.percentage}%</span>
                  <span className="min-w-[115px] text-right font-bold text-[#0b1e3b]">
                    {formatCurrency(item.amount)}
                  </span>
                </div>
              </div>

              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${item.color}`}
                  style={{ width: `${Math.max(item.percentage, 2)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
