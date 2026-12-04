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
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
    >
      <div className="studio-modal-box max-w-md">
        <h2 id="delete-modal-title" className="font-editorial text-xl font-semibold text-[#12211d]">
          Delete Content Idea?
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#54615d]">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-[#12211d]">&ldquo;{idea.title}&rdquo;</span>?
          Any linked script, publication records, or performance metrics for this idea will
          also be removed.
        </p>
        <div className="modal-action pt-2">
          <button
            type="button"
            className="btn btn-ghost rounded-xl"
            onClick={onCancel}
            disabled={deleting}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-error rounded-xl text-white"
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
