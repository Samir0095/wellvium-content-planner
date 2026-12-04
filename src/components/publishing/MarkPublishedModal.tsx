"use client";

import { useEffect, useState } from "react";
import type { PublicationDTO } from "@/types/domain";

function toLocalDateTimeInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function MarkPublishedModal({
  publication,
  mode,
  submitting,
  onClose,
  onSubmit,
}: {
  publication: PublicationDTO | null;
  mode: "edit" | "publish";
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    id: number;
    scheduledAt?: string;
    status?: "PUBLISHED";
    publishedAt?: string;
    publishedUrl?: string;
  }) => Promise<void>;
}) {
  const [scheduledAt, setScheduledAt] = useState("");
  const [publishedAt, setPublishedAt] = useState("");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (publication) {
      setScheduledAt(toLocalDateTimeInput(publication.scheduledAt));
      setPublishedAt(
        publication.publishedAt
          ? toLocalDateTimeInput(publication.publishedAt)
          : toLocalDateTimeInput(new Date().toISOString())
      );
      setPublishedUrl(publication.publishedUrl ?? "");
      setValidationError(null);
    }
  }, [publication, mode]);

  if (!publication) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (mode === "edit") {
      const parsed = new Date(scheduledAt);
      if (!scheduledAt || Number.isNaN(parsed.getTime())) {
        setValidationError("Valid scheduled date & time is required.");
        return;
      }
      await onSubmit({
        id: publication.id,
        scheduledAt: parsed.toISOString(),
      });
      return;
    }

    const parsedPubDate = new Date(publishedAt);
    if (!publishedAt || Number.isNaN(parsedPubDate.getTime())) {
      setValidationError("Valid actual publication date & time is required.");
      return;
    }

    try {
      const url = new URL(publishedUrl.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("Invalid protocol");
      }
    } catch {
      setValidationError("Please enter a valid video URL starting with http:// or https://.");
      return;
    }

    await onSubmit({
      id: publication.id,
      status: "PUBLISHED",
      publishedAt: parsedPubDate.toISOString(),
      publishedUrl: publishedUrl.trim(),
    });
  };

  return (
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pub-action-title"
    >
      <div className="studio-modal-box max-w-md">
        <div className="border-b border-[#ece7dc] pb-3">
          <h2 id="pub-action-title" className="font-editorial text-xl font-semibold text-[#12211d]">
            {mode === "publish" ? "Mark Content as Published" : "Edit Publishing Schedule"}
          </h2>
          <p className="mt-1 text-xs text-[#6e7773]">
            {publication.ideaTitle} — <span className="font-semibold">{publication.platform}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          {mode === "edit" ? (
            <div className="form-control">
              <label htmlFor="edit-scheduled-at" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Scheduled Date &amp; Time *
                </span>
              </label>
              <input
                id="edit-scheduled-at"
                type="datetime-local"
                className="studio-input font-mono text-sm"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            </div>
          ) : (
            <>
              <div className="form-control">
                <label htmlFor="actual-published-at" className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                    Actual Publication Date &amp; Time *
                  </span>
                </label>
                <input
                  id="actual-published-at"
                  type="datetime-local"
                  className="studio-input font-mono text-sm"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label htmlFor="published-url" className="label py-1">
                  <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                    Published Video URL *
                  </span>
                </label>
                <input
                  id="published-url"
                  type="url"
                  className="studio-input"
                  placeholder="https://youtube.com/shorts/..."
                  value={publishedUrl}
                  onChange={(e) => setPublishedUrl(e.target.value)}
                />
              </div>
            </>
          )}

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
              {submitting
                ? "Saving..."
                : mode === "publish"
                  ? "Confirm Published"
                  : "Update Schedule"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
