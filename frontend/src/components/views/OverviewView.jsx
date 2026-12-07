import { formatCurrency, formatNumber } from '../../utils/calculations';
import {
  ActivityIcon,
  BuildingIcon,
  CheckCircleIcon,
  CostIcon,
} from '../Icons';
import RecentProjects from '../RecentProjects';
import StatCard from '../StatCard';
import WelcomeBanner from '../WelcomeBanner';

export default function OverviewView({
  projects,
  selectedProjectId,
  onNavigate,
  onInspectProject,
  onCycleStatus,
  onDeleteProject,
}) {
  const totalProjects = projects.length;
  const totalBudget = projects.reduce((sum, p) => sum + (Number(p.budget) || 0), 0);
  const activeProjects = projects.filter((p) => p.status === 'Active').length;
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const totalArea = projects.reduce((sum, p) => sum + (Number(p.area) || 0), 0);

  return (
    <div className="space-y-6">
      <WelcomeBanner onNavigate={onNavigate} />

      <section aria-label="Dashboard Statistics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Projects"
            value={totalProjects}
            subtitle={`${formatNumber(totalArea)} total sq. ft.`}
            icon={BuildingIcon}
            accent="navy"
            badge="Portfolio"
          />
          <StatCard
            title="Estimated Budget"
            value={formatCurrency(totalBudget)}
            subtitle="Combined available budgets"
            icon={CostIcon}
            accent="amber"
            badge="INR"
          />
          <StatCard
            title="Active Projects"
            value={activeProjects}
            subtitle="Currently under construction"
            icon={ActivityIcon}
            accent="sky"
            badge="In Field"
          />
          <StatCard
            title="Completed Projects"
            value={completedProjects}
            subtitle="Handed over & verified"
            icon={CheckCircleIcon}
            accent="emerald"
            badge="100% Done"
          />
        </div>
      </section>

      <RecentProjects
        projects={projects}
        selectedProjectId={selectedProjectId}
        onInspectProject={onInspectProject}
        onCycleStatus={onCycleStatus}
        onDeleteProject={onDeleteProject}
      />
    </div>
  );
}
