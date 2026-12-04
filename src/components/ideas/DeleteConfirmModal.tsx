"use client";

import type { ContentIdeaDTO } from "@/types/domain";

export function DeleteConfirmModal({
  idea,
  deleting,
  onCancel,
  onConfirm,
}: {
  idea: ContentIdeaDTO | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void>;
}) {
  if (!idea) return null;

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal-box max-w-md bg-white">
        <h2 id="delete-modal-title" className="text-lg font-semibold text-slate-900">
          Delete Content Idea?
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-900">&ldquo;{idea.title}&rdquo;</span>?
          Any linked script, publication records, or performance metrics for this idea will
          also be removed.
        </p>
        <div className="modal-action">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error text-white"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Deleting..." : "Confirm Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
