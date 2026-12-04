"use client";

import { useState } from "react";
import { PLATFORMS, type Platform } from "@/lib/constants";
import type { ContentIdeaDTO } from "@/types/domain";

function toLocalDateTimeInput(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function ScheduleModal({
  ideas,
  submitting,
  onClose,
  onSubmit,
}: {
  ideas: ContentIdeaDTO[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    contentIdeaId: number;
    platforms: Platform[];
    scheduledAt: string;
  }) => Promise<void>;
}) {
  const [contentIdeaId, setContentIdeaId] = useState<number | "">(ideas[0]?.id ?? "");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>([
    "YouTube Shorts",
  ]);
  const [scheduledAt, setScheduledAt] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 24 * 60 * 60 * 1000))
  );
  const [validationError, setValidationError] = useState<string | null>(null);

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
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-modal-title"
    >
      <div className="studio-modal-box max-w-lg">
        <div className="border-b border-[#ece7dc] pb-3">
          <h2 id="schedule-modal-title" className="font-editorial text-xl font-semibold text-[#12211d]">
            Schedule Video Publication
          </h2>
          <p className="mt-1 text-xs text-[#6e7773]">
            Each selected platform creates a separate database publication record.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          <div className="form-control">
            <label htmlFor="pub-idea" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Content Idea *
              </span>
            </label>
            <select
              id="pub-idea"
              className="studio-select"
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
            <span className="label py-1 text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
              Target Platforms *
            </span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {PLATFORMS.map((platform) => {
                const checked = selectedPlatforms.includes(platform);
                const checkboxId = `platform-checkbox-${platform.replace(/\s+/g, "-").toLowerCase()}`;
                return (
                  <label
                    key={platform}
                    htmlFor={checkboxId}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                      checked
                        ? "border-[#0f5c4d] bg-[#eef7f4] text-[#0f5c4d]"
                        : "border-[#dcd5c6] bg-white text-[#4f5d58]"
                    }`}
                  >
                    <input
                      id={checkboxId}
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
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Scheduled Date &amp; Time *
              </span>
            </label>
            <input
              id="pub-scheduled-at"
              type="datetime-local"
              className="studio-input font-mono text-sm"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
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
            <button
              type="submit"
              className="btn btn-primary rounded-xl"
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
