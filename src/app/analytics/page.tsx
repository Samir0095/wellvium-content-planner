"use client";

import { useCallback, useEffect, useState } from "react";
import { Info, Plus } from "lucide-react";
import { MetricsModal } from "@/components/analytics/MetricsModal";
import { PlatformCharts } from "@/components/analytics/PlatformCharts";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { PlatformPill } from "@/components/layout/StatusBadge";
import { PLATFORMS } from "@/lib/constants";
import type {
  PerformanceMetricDTO,
  PlatformComparisonDTO,
  PublicationDTO,
} from "@/types/domain";

interface AnalyticsReportResponse {
  metrics: PerformanceMetricDTO[];
  platformComparison: PlatformComparisonDTO[];
  topVideos: PerformanceMetricDTO[];
  summary: {
    totalViews: number;
    totalLikes: number;
    totalComments: number;
    totalShares: number;
    averageEngagementRate: number;
    totalEntries: number;
  };
}

export default function AnalyticsPage() {
  const [report, setReport] = useState<AnalyticsReportResponse | null>(null);
  const [publishedItems, setPublishedItems] = useState<PublicationDTO[]>([]);
  const [platformFilter, setPlatformFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (platformFilter !== "ALL") params.set("platform", platformFilter);
      if (fromDate) params.set("from", fromDate);
      if (toDate) params.set("to", toDate);

      const [reportRes, pubRes] = await Promise.all([
        fetch(`/api/analytics?${params.toString()}`),
        fetch("/api/publications?status=PUBLISHED"),
      ]);
      const reportData = await reportRes.json();
      const pubData = await pubRes.json();
      if (!reportRes.ok) throw new Error(reportData.error ?? "Failed to load analytics.");
      if (!pubRes.ok) throw new Error(pubData.error ?? "Failed to load published videos.");

      setReport(reportData);
      setPublishedItems(pubData.publications);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }, [platformFilter, fromDate, toDate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleRecordMetric = async (values: {
    publicationId: number;
    views: number;
    likes: number;
    comments: number;
    shares: number;
  }) => {
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to record metrics.");

      setModalOpen(false);
      setSuccessMsg(
        `Manual metrics recorded (${data.metric.engagementRate.toFixed(2)}% engagement rate).`
      );
      await loadAnalytics();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to record metrics.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f5c4d]">
            Module 04 · Performance Ledger
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#12211d]">
              Performance Analytics
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
              <Info className="h-3.5 w-3.5 text-amber-700" />
              Manually Entered Metrics
            </span>
          </div>
          <p className="mt-1 text-sm text-[#5f6b67]">
            Track manual video metrics, compare platforms, and identify top-performing content.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary rounded-xl shadow-sm"
          onClick={() => setModalOpen(true)}
          disabled={publishedItems.length === 0}
          title={
            publishedItems.length === 0
              ? "Publish a video first before recording metrics"
              : "Record metrics manually"
          }
        >
          <Plus className="h-4 w-4" />
          Log Manual Metrics
        </button>
      </div>

      <FeedbackBanner
        type="success"
        message={successMsg}
        onDismiss={() => setSuccessMsg(null)}
      />
      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      {/* Platform & Date Range Filters */}
      <div className="studio-card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="form-control">
            <label htmlFor="filter-platform" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#55615d]">
                Platform
              </span>
            </label>
            <select
              id="filter-platform"
              className="studio-select select-sm"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
            >
              <option value="ALL">All Platforms</option>
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="form-control">
            <label htmlFor="filter-from" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#55615d]">
                From Date
              </span>
            </label>
            <input
              id="filter-from"
              type="date"
              className="studio-input input-sm font-mono"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="filter-to" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#55615d]">
                To Date
              </span>
            </label>
            <input
              id="filter-to"
              type="date"
              className="studio-input input-sm font-mono"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              className="btn btn-ghost btn-sm w-full rounded-xl border border-[#dcd5c6]"
              onClick={() => {
                setPlatformFilter("ALL");
                setFromDate("");
                setToDate("");
              }}
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="studio-card flex items-center justify-center py-14 text-sm text-[#5f6b67]">
          <span className="loading loading-spinner loading-sm mr-2 text-[#0f5c4d]" />
          Loading analytics...
        </div>
      ) : report ? (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="studio-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66726d]">
                Total Views (Manual)
              </p>
              <p className="mt-2 font-editorial text-3xl font-bold tabular-nums text-[#12211d]">
                {report.summary.totalViews.toLocaleString()}
              </p>
            </div>
            <div className="studio-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66726d]">
                Avg Engagement Rate
              </p>
              <p className="mt-2 font-editorial text-3xl font-bold tabular-nums text-[#0f5c4d]">
                {report.summary.averageEngagementRate.toFixed(2)}%
              </p>
            </div>
            <div className="studio-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66726d]">
                Total Interactions
              </p>
              <p className="mt-2 font-editorial text-3xl font-bold tabular-nums text-[#c25e3a]">
                {(
                  report.summary.totalLikes +
                  report.summary.totalComments +
                  report.summary.totalShares
                ).toLocaleString()}
              </p>
            </div>
            <div className="studio-card p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#66726d]">
                Metric Entries Logged
              </p>
              <p className="mt-2 font-editorial text-3xl font-bold tabular-nums text-[#12211d]">
                {report.summary.totalEntries}
              </p>
            </div>
          </div>

          <PlatformCharts data={report.platformComparison} />

          {/* Top Performing Videos Leaderboard */}
          <div className="studio-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-[#ece7dc] px-6 py-4">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                  Top-Performing Videos (Manually Entered Metrics)
                </h2>
                <p className="text-xs text-[#6e7773]">
                  Ranked by total views and engagement rate
                </p>
              </div>
            </div>

            {report.topVideos.length === 0 ? (
              <div className="p-10 text-center text-sm text-[#767f7b]">
                No manual performance metrics recorded for the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead className="bg-[#f4f1ea] text-[11px] uppercase tracking-wider text-[#55615d]">
                    <tr>
                      <th>Rank</th>
                      <th>Video</th>
                      <th>Platform</th>
                      <th className="text-right">Views</th>
                      <th className="text-right">Likes</th>
                      <th className="text-right">Comments</th>
                      <th className="text-right">Shares</th>
                      <th className="text-right">Engagement Rate</th>
                      <th>Recorded</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.topVideos.map((entry, idx) => (
                      <tr key={entry.id} className="border-b border-[#ece7dc] hover:bg-[#f9f7f2]">
                        <td>
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                              idx === 0
                                ? "bg-[#0e1f1b] text-white"
                                : idx === 1
                                  ? "bg-[#e5dfd2] text-[#12211d]"
                                  : "bg-[#f4f1ea] text-[#55615d]"
                            }`}
                          >
                            #{idx + 1}
                          </span>
                        </td>
                        <td className="font-semibold text-[#12211d]">
                          {entry.videoTitle ?? `Publication #${entry.publicationId}`}
                        </td>
                        <td>
                          {entry.platform ? (
                            <PlatformPill platform={entry.platform} />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="text-right font-mono">{entry.views.toLocaleString()}</td>
                        <td className="text-right font-mono">{entry.likes.toLocaleString()}</td>
                        <td className="text-right font-mono">{entry.comments.toLocaleString()}</td>
                        <td className="text-right font-mono">{entry.shares.toLocaleString()}</td>
                        <td className="text-right font-mono font-bold text-[#0f5c4d]">
                          {entry.engagementRate.toFixed(2)}%
                        </td>
                        <td className="font-mono text-xs text-[#767f7b]">
                          {new Date(entry.recordedAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}

      <MetricsModal
        open={modalOpen}
        publishedItems={publishedItems}
        submitting={submitting}
        onClose={() => setModalOpen(false)}
        onSubmit={handleRecordMetric}
      />
    </div>
  );
}
