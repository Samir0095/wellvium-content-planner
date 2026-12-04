"use client";

import { useState } from "react";
import {
  PLATFORMS,
  WELLVIUM_CATEGORIES,
  type ContentCategory,
  type Platform,
} from "@/lib/constants";
import type { PublishingGoalDTO } from "@/types/domain";

function toDateInput(iso?: string, offsetDays = 0): string {
  const d = iso ? new Date(iso) : new Date(Date.now() + offsetDays * 86400000);
  return d.toISOString().slice(0, 10);
}

export function GoalFormModal({
  editingGoal,
  submitting,
  onClose,
  onSubmit,
}: {
  editingGoal: PublishingGoalDTO | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    category: ContentCategory | "ALL";
    platform: Platform | "ALL";
    targetCount: number;
    periodStart: string;
    periodEnd: string;
    notes: string;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState(editingGoal?.title ?? "");
  const [category, setCategory] = useState<ContentCategory | "ALL">(
    editingGoal?.category ?? "ALL"
  );
  const [platform, setPlatform] = useState<Platform | "ALL">(
    editingGoal?.platform ?? "ALL"
  );
  const [targetCount, setTargetCount] = useState(editingGoal?.targetCount ?? 3);
  const [periodStart, setPeriodStart] = useState(() =>
    toDateInput(editingGoal?.periodStart, -3)
  );
  const [periodEnd, setPeriodEnd] = useState(() =>
    toDateInput(editingGoal?.periodEnd, 4)
  );
  const [notes, setNotes] = useState(editingGoal?.notes ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError("Goal title is required.");
      return;
    }
    if (!Number.isInteger(targetCount) || targetCount <= 0) {
      setValidationError("Target count must be a positive integer.");
      return;
    }
    if (!periodStart || !periodEnd || periodStart > periodEnd) {
      setValidationError("Start date cannot be after end date.");
      return;
    }
    setValidationError(null);
    await onSubmit({
      title: title.trim(),
      category,
      platform,
      targetCount,
      periodStart,
      periodEnd,
      notes: notes.trim(),
    });
  };

  return (
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-modal-title"
    >
      <div className="studio-modal-box max-w-lg">
        <div className="border-b border-[#ece7dc] pb-3">
          <h2 id="goal-modal-title" className="font-editorial text-xl font-semibold text-[#12211d]">
            {editingGoal ? "Edit Publishing Goal" : "New Publishing Goal"}
          </h2>
          <p className="mt-1 text-xs text-[#6e7773]">
            Track weekly or campaign publication targets across Wellvium pillars and platforms.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          <div className="form-control">
            <label htmlFor="goal-title" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Goal Title *
              </span>
            </label>
            <input
              id="goal-title"
              type="text"
              className="studio-input"
              placeholder="e.g., Weekly Sleep & Recovery Shorts"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label htmlFor="goal-category" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Pillar Filter
                </span>
              </label>
              <select
                id="goal-category"
                className="studio-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ContentCategory | "ALL")}
              >
                <option value="ALL">All Pillars</option>
                {WELLVIUM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label htmlFor="goal-platform" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Platform Filter
                </span>
              </label>
              <select
                id="goal-platform"
                className="studio-select"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform | "ALL")}
              >
                <option value="ALL">All Platforms</option>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="form-control">
              <label htmlFor="goal-target" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Target Videos *
                </span>
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                className="studio-input font-mono"
                value={targetCount}
                onChange={(e) => setTargetCount(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="goal-start" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Period Start *
                </span>
              </label>
              <input
                id="goal-start"
                type="date"
                className="studio-input font-mono text-sm"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
              />
            </div>

            <div className="form-control">
              <label htmlFor="goal-end" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Period End *
                </span>
              </label>
              <input
                id="goal-end"
                type="date"
                className="studio-input font-mono text-sm"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="goal-notes" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Notes
              </span>
            </label>
            <textarea
              id="goal-notes"
              rows={2}
              className="studio-textarea"
              placeholder="Optional cadence or focus note..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-action pt-2">
            <button
              type="button"
              className="btn btn-ghost rounded-xl"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary rounded-xl" disabled={submitting}>
              {submitting ? "Saving..." : editingGoal ? "Save Changes" : "Create Goal"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
