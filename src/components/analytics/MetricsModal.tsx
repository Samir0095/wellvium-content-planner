"use client";

import { useEffect, useMemo, useState } from "react";
import { calculateEngagementRate } from "@/services/analyticsMetrics";
import type { PublicationDTO } from "@/types/domain";

export function MetricsModal({
  open,
  publishedItems,
  submitting,
  onClose,
  onSubmit,
}: {
  open: boolean;
  publishedItems: PublicationDTO[];
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    publicationId: number;
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }) => Promise<void>;
}) {
  const [publicationId, setPublicationId] = useState<number | "">("");
  const [views, setViews] = useState(0);
  const [likes, setLikes] = useState(0);
  const [comments, setComments] = useState(0);
  const [shares, setShares] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setPublicationId(publishedItems[0]?.id ?? "");
      setViews(0);
      setLikes(0);
      setComments(0);
      setShares(0);
      setValidationError(null);
    }
  }, [open, publishedItems]);

  const previewRate = useMemo(
    () => calculateEngagementRate(views, likes, comments, shares),
    [views, likes, comments, shares]
  );

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof publicationId !== "number") {
      setValidationError("Select a published video first.");
      return;
    }
    if (
      !Number.isInteger(views) ||
      !Number.isInteger(likes) ||
      !Number.isInteger(comments) ||
      !Number.isInteger(shares) ||
      views < 0 ||
      likes < 0 ||
      comments < 0 ||
      shares < 0
    ) {
      setValidationError("All metric counts must be non-negative integers.");
      return;
    }
    setValidationError(null);
    await onSubmit({ publicationId, views, likes, comments, shares });
  };

  return (
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="metrics-modal-title"
    >
      <div className="studio-modal-box max-w-lg">
        <div className="border-b border-[#ece7dc] pb-3">
          <h2 id="metrics-modal-title" className="font-editorial text-xl font-semibold text-[#12211d]">
            Record Manual Performance Metrics
          </h2>
          <p className="mt-1 text-xs text-[#6e7773]">
            Manually entered metrics from your social platform analytics dashboard.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          <div className="form-control">
            <label htmlFor="metric-publication" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Published Video &amp; Platform *
              </span>
            </label>
            <select
              id="metric-publication"
              className="studio-select"
              value={publicationId}
              onChange={(e) => setPublicationId(Number(e.target.value))}
            >
              {publishedItems.map((pub) => (
                <option key={pub.id} value={pub.id}>
                  {pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`} ({pub.platform})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="form-control">
              <label htmlFor="metric-views" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Views *
                </span>
              </label>
              <input
                id="metric-views"
                type="number"
                min={0}
                className="studio-input font-mono"
                value={views}
                onChange={(e) => setViews(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-likes" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Likes *
                </span>
              </label>
              <input
                id="metric-likes"
                type="number"
                min={0}
                className="studio-input font-mono"
                value={likes}
                onChange={(e) => setLikes(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-comments" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Comments *
                </span>
              </label>
              <input
                id="metric-comments"
                type="number"
                min={0}
                className="studio-input font-mono"
                value={comments}
                onChange={(e) => setComments(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-shares" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Shares *
                </span>
              </label>
              <input
                id="metric-shares"
                type="number"
                min={0}
                className="studio-input font-mono"
                value={shares}
                onChange={(e) => setShares(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#b8d8cf] bg-[#eef7f4] px-4 py-3 text-sm">
            <span className="font-medium text-[#3b4d47]">Calculated Engagement Rate</span>
            <span className="font-editorial text-lg font-bold tabular-nums text-[#0f5c4d]">
              {previewRate.toFixed(2)}%
            </span>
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
              disabled={submitting || publishedItems.length === 0}
            >
              {submitting ? "Saving..." : "Save Manual Metrics"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
