import { useState } from 'react';

export default function DeleteConfirmModal({ project, onConfirm, onCancel }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState('');

  if (!project) return null;

  const handleConfirm = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setError('');
    try {
      await onConfirm(project.id);
      onCancel();
    } catch (err) {
      setError(err?.message || 'Failed to delete project from SQLite3.');
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-project-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
          Permanent Delete
        </span>
        <h2 id="delete-project-title" className="mt-3 text-lg font-bold text-[#0b1e3b]">
          Are you sure you want to delete this project?
        </h2>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          Project <strong>{project.name}</strong> (<strong>#{project.id}</strong>,{' '}
          {project.location}) will be permanently removed from the SQLite3 database (
          <code>buildwise.db</code>). This action cannot be undone.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 sm:text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isDeleting}
            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60 sm:text-sm"
          >
            {isDeleting ? 'Deleting...' : 'Delete Project'}
          </button>
        </div>
      </div>
    </div>
  );
}
