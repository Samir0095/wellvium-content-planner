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
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="pub-action-title">
      <div className="modal-box max-w-md bg-white">
        <h2 id="pub-action-title" className="text-lg font-semibold text-slate-900">
          {mode === "publish" ? "Mark Content as Published" : "Edit Publishing Schedule"}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {publication.ideaTitle} — <span className="font-medium">{publication.platform}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="alert alert-error py-2 text-sm text-white">
              <span>{validationError}</span>
            </div>
          )}

          {mode === "edit" ? (
            <div className="form-control">
              <label htmlFor="edit-scheduled-at" className="label py-1">
                <span className="label-text font-medium text-slate-700">
                  Scheduled Date &amp; Time *
                </span>
              </label>
              <input
                id="edit-scheduled-at"
                type="datetime-local"
                className="input input-bordered w-full bg-white"
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
              />
            </div>
          ) : (
            <>
              <div className="form-control">
                <label htmlFor="actual-published-at" className="label py-1">
                  <span className="label-text font-medium text-slate-700">
                    Actual Publication Date &amp; Time *
                  </span>
                </label>
                <input
                  id="actual-published-at"
                  type="datetime-local"
                  className="input input-bordered w-full bg-white"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                />
              </div>

              <div className="form-control">
                <label htmlFor="published-url" className="label py-1">
                  <span className="label-text font-medium text-slate-700">
                    Published Video URL *
                  </span>
                </label>
                <input
                  id="published-url"
                  type="url"
                  className="input input-bordered w-full bg-white"
                  placeholder="https://youtube.com/shorts/..."
                  value={publishedUrl}
                  onChange={(e) => setPublishedUrl(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="modal-action">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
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
