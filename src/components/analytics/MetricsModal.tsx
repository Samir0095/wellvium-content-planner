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
    <div className="modal modal-open" role="dialog" aria-modal="true" aria-labelledby="metrics-modal-title">
      <div className="modal-box max-w-lg bg-white">
        <h2 id="metrics-modal-title" className="text-lg font-semibold text-slate-900">
          Record Manual Performance Metrics
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Manually entered metrics from your social platform analytics dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="alert alert-error py-2 text-sm text-white">
              <span>{validationError}</span>
            </div>
          )}

          <div className="form-control">
            <label htmlFor="metric-publication" className="label py-1">
              <span className="label-text font-medium text-slate-700">
                Published Video &amp; Platform *
              </span>
            </label>
            <select
              id="metric-publication"
              className="select select-bordered w-full bg-white"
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
                <span className="label-text font-medium text-slate-700">Views *</span>
              </label>
              <input
                id="metric-views"
                type="number"
                min={0}
                className="input input-bordered w-full bg-white"
                value={views}
                onChange={(e) => setViews(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-likes" className="label py-1">
                <span className="label-text font-medium text-slate-700">Likes *</span>
              </label>
              <input
                id="metric-likes"
                type="number"
                min={0}
                className="input input-bordered w-full bg-white"
                value={likes}
                onChange={(e) => setLikes(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-comments" className="label py-1">
                <span className="label-text font-medium text-slate-700">Comments *</span>
              </label>
              <input
                id="metric-comments"
                type="number"
                min={0}
                className="input input-bordered w-full bg-white"
                value={comments}
                onChange={(e) => setComments(Number(e.target.value))}
              />
            </div>

            <div className="form-control">
              <label htmlFor="metric-shares" className="label py-1">
                <span className="label-text font-medium text-slate-700">Shares *</span>
              </label>
              <input
                id="metric-shares"
                type="number"
                min={0}
                className="input input-bordered w-full bg-white"
                value={shares}
                onChange={(e) => setShares(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <span className="text-slate-600">Calculated Engagement Rate: </span>
            <span className="font-semibold text-teal-700">{previewRate.toFixed(2)}%</span>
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
