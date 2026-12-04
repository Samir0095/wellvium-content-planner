"use client";

import { useEffect, useState } from "react";
import { PLATFORMS, type Platform } from "@/lib/constants";
import type { ContentIdeaDTO } from "@/types/domain";

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ScheduleModal({
  open,
  ideas,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean;
  ideas: ContentIdeaDTO[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    contentIdeaId: number;
    platforms: Platform[];
    scheduledAt: string;
  }) => Promise<void>;
}) {
  const [contentIdeaId, setContentIdeaId] = useState<number | "">("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([
    "YouTube Shorts",
  ]);
  const [scheduledAt, setScheduledAt] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setContentIdeaId(ideas[0]?.id ?? "");
      setSelectedPlatforms(["YouTube Shorts"]);
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      setScheduledAt(toLocalDateTimeInput(tomorrow));
      setValidationError(null);
    }
  }, [open, ideas]);

  if (!open) return null;

  const togglePlatform = (platform: Platform) => {
    setSelectedPlatforms((prev) =>
      prev.includes(platform)
        ? prev.filter((p) => p !== platform)
        : [...prev, platform]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof contentIdeaId !== "number") {
      setValidationError("Please choose a content idea.");
      return;
    }
    if (selectedPlatforms.length === 0) {
      setValidationError("Select at least one platform.");
      return;
    }
    const parsed = new Date(scheduledAt);
    if (!scheduledAt || Number.isNaN(parsed.getTime())) {
      setValidationError("Please provide a valid scheduled date and time.");
      return;
    }

    setValidationError(null);
    await onSubmit({
      contentIdeaId,
      platforms: selectedPlatforms,
      scheduledAt: parsed.toISOString(),
    });
  };

  return (
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="schedule-modal-title">
      <div className="modal-box max-w-lg bg-white">
        <h2 id="schedule-modal-title" className="text-lg font-semibold text-slate-900">
          Schedule Video Publication
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Each selected platform creates a separate database publication record.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="alert alert-error py-2 text-sm text-white">
              <span>{validationError}</span>
            </div>
          )}

          <div className="form-control">
            <label htmlFor="pub-idea" className="label py-1">
              <span className="label-text font-medium text-slate-700">Content Idea *</span>
            </label>
            <select
              id="pub-idea"
              className="select select-bordered w-full bg-white"
              value={contentIdeaId}
              onChange={(e) => setContentIdeaId(Number(e.target.value))}
            >
              {ideas.map((idea) => (
                <option key={idea.id} value={idea.id}>
                  #{idea.id} — {idea.title} ({idea.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <span className="label py-1 text-sm font-medium text-slate-700">
              Target Platforms *
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PLATFORMS.map((platform) => {
                const checked = selectedPlatforms.includes(platform);
                return (
                  <label
                    key={platform}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-sm ${
                      checked
                        ? "border-teal-600 bg-teal-50 text-teal-900"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="checkbox checkbox-primary checkbox-sm"
                      checked={checked}
                      onChange={() => togglePlatform(platform)}
                    />
                    <span>{platform}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="pub-scheduled-at" className="label py-1">
              <span className="label-text font-medium text-slate-700">
                Scheduled Date &amp; Time *
              </span>
            </label>
            <input
              id="pub-scheduled-at"
              type="datetime-local"
              className="input input-bordered w-full bg-white"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
            />
          </div>

          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || ideas.length === 0}
            >
              {submitting ? "Scheduling..." : "Save Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
