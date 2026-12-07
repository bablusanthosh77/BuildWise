import { useCallback, useEffect, useState } from 'react';
import DeleteConfirmModal from './components/DeleteConfirmModal';
import Header from './components/Header';
import ProjectForm from './components/ProjectForm';
import Sidebar from './components/Sidebar';
import AiAssistantView from './components/views/AiAssistantView';
import CostEstimationView from './components/views/CostEstimationView';
import OverviewView from './components/views/OverviewView';
import ReportsView from './components/views/ReportsView';
import ResourcePlanningView from './components/views/ResourcePlanningView';
import ScheduleView from './components/views/ScheduleView';
import { PROJECT_STATUSES } from './data/indianRates';
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from './services/projectsApi';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [isLoadingProjects, setIsLoadingProjects] = useState(true);
  const [projectsError, setProjectsError] = useState('');
  const [actionError, setActionError] = useState('');

  const [deletingProject, setDeletingProject] = useState(null);

  useEffect(() => {
    document.title = 'BuildWise – Generative AI-Powered Construction Planning Platform';
  }, []);

  const loadProjects = useCallback(async () => {
    setIsLoadingProjects(true);
    setProjectsError('');
    try {
      const saved = await fetchProjects();
      setProjects(saved);
      setSelectedProjectId((prevId) => {
        if (prevId !== null && saved.some((p) => Number(p.id) === Number(prevId))) {
          return prevId;
        }
        return saved[0]?.id ?? null;
      });
    } catch (err) {
      setProjectsError(err?.message || 'Unable to load saved projects from SQLite3.');
    } finally {
      setIsLoadingProjects(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchProjects()
      .then((saved) => {
        if (!active) return;
        setProjects(saved);
        setSelectedProjectId((prevId) => {
          if (prevId !== null && saved.some((p) => Number(p.id) === Number(prevId))) {
            return prevId;
          }
          return saved[0]?.id ?? null;
        });
        setProjectsError('');
      })
      .catch((err) => {
        if (!active) return;
        setProjectsError(err?.message || 'Unable to load saved projects from SQLite3.');
      })
      .finally(() => {
        if (active) setIsLoadingProjects(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const selectedProject =
    projects.find((project) => Number(project.id) === Number(selectedProjectId)) ||
    projects[0] ||
    null;

  const handleCreateProject = async (formValues) => {
    setActionError('');
    const created = await createProject({
      ...formValues,
      status: 'Active',
      progress: 10,
    });
    const refreshed = await fetchProjects();
    setProjects(refreshed);
    setSelectedProjectId(created.id);
    return created;
  };

  const handleUpdateProject = async (projectId, updatedFields) => {
    setActionError('');
    const updated = await updateProject(projectId, updatedFields);
    setProjects((prev) =>
      prev.map((project) =>
        Number(project.id) === Number(projectId) ? updated : project
      )
    );
    return updated;
  };

  const handleDeleteProject = async (projectId) => {
    setActionError('');
    await deleteProject(projectId);
    const refreshed = await fetchProjects();
    setProjects(refreshed);
    setSelectedProjectId((prevId) => {
      if (Number(prevId) === Number(projectId)) {
        return refreshed[0]?.id ?? null;
      }
      return prevId;
    });
  };

  const handleInspectProject = (projectId) => {
    setSelectedProjectId(projectId);
    setActiveTab('cost-estimation');
  };

  const handleCycleStatus = async (projectId) => {
    const target = projects.find((p) => Number(p.id) === Number(projectId));
    if (!target) return;

    const currentIndex = PROJECT_STATUSES.indexOf(target.status);
    const nextStatus = PROJECT_STATUSES[(currentIndex + 1) % PROJECT_STATUSES.length];
    const nextProgress =
      nextStatus === 'Completed' ? 100 : nextStatus === 'Planning' ? 15 : 55;

    try {
      await handleUpdateProject(projectId, {
        status: nextStatus,
        progress: nextProgress,
      });
    } catch (err) {
      setActionError(err?.message || 'Failed to update project status.');
    }
  };

  const handleUpdateProgress = async (projectId, nextProgress) => {
    const nextStatus =
      nextProgress === 100 ? 'Completed' : nextProgress <= 20 ? 'Planning' : 'Active';

    try {
      await handleUpdateProject(projectId, {
        progress: nextProgress,
        status: nextStatus,
      });
    } catch (err) {
      setActionError(err?.message || 'Failed to save schedule progress.');
    }
  };

  const renderContent = () => {
    if (isLoadingProjects && projects.length === 0) {
      return (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-3 border-slate-200 border-t-[#0b1e3b]" />
          <p className="mt-4 text-sm font-semibold text-[#0b1e3b]">
            Loading saved projects from SQLite3...
          </p>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <OverviewView
            projects={projects}
            selectedProjectId={selectedProject?.id}
            onNavigate={setActiveTab}
            onInspectProject={handleInspectProject}
            onCycleStatus={handleCycleStatus}
            onDeleteProject={setDeletingProject}
          />
        );
      case 'new-project':
        return (
          <ProjectForm
            onCreateProject={handleCreateProject}
            onCancel={() => setActiveTab('overview')}
          />
        );
      case 'cost-estimation':
        return (
          <CostEstimationView
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProjectId}
          />
        );
      case 'resource-planning':
        return (
          <ResourcePlanningView
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProjectId}
          />
        );
      case 'construction-schedule':
        return (
          <ScheduleView
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProjectId}
            onUpdateProgress={handleUpdateProgress}
          />
        );
      case 'ai-assistant':
        return (
          <AiAssistantView
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProjectId}
          />
        );
      case 'reports':
        return (
          <ReportsView
            projects={projects}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProjectId}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        projectCount={projects.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeTab={activeTab}
          onOpenMenu={() => setMobileMenuOpen(true)}
          projects={projects}
          selectedProjectId={selectedProject?.id ?? ''}
          onSelectProject={setSelectedProjectId}
          onNewProjectClick={() => setActiveTab('new-project')}
        />

        <main className="blueprint-grid-light flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-4">
            {projectsError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-xs text-rose-900 sm:text-sm"
              >
                <div>
                  <strong className="font-semibold">Database Connection Error: </strong>
                  <span>{projectsError}</span>
                </div>
                <button
                  type="button"
                  onClick={loadProjects}
                  className="rounded-xl bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-800"
                >
                  Retry Connection
                </button>
              </div>
            )}

            {actionError && (
              <div
                role="alert"
                className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-xs text-amber-950"
              >
                <span>{actionError}</span>
                <button
                  type="button"
                  onClick={() => setActionError('')}
                  className="font-semibold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {renderContent()}
          </div>
        </main>
      </div>

      {deletingProject && (
        <DeleteConfirmModal
          project={deletingProject}
          onConfirm={handleDeleteProject}
          onCancel={() => setDeletingProject(null)}
        />
      )}
    </div>
  );
}
