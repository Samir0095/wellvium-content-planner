"use client";

import { useCallback, useEffect, useState } from "react";
import { Info, Plus } from "lucide-react";
import { MetricsModal } from "@/components/analytics/MetricsModal";
import { PlatformCharts } from "@/components/analytics/PlatformCharts";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">Performance Analytics</h1>
            <span className="badge badge-outline border-amber-400 bg-amber-50 text-xs font-medium text-amber-800">
              <Info className="mr-1 h-3 w-3" />
              Manually Entered Metrics
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Track manual video metrics, compare platforms, and identify top-performing content.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary btn-sm sm:btn-md"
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
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="form-control">
            <label htmlFor="filter-platform" className="label py-1">
              <span className="label-text text-xs font-medium text-slate-600">Platform</span>
            </label>
            <select
              id="filter-platform"
              className="select select-bordered select-sm bg-white"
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
              <span className="label-text text-xs font-medium text-slate-600">From Date</span>
            </label>
            <input
              id="filter-from"
              type="date"
              className="input input-bordered input-sm bg-white"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="filter-to" className="label py-1">
              <span className="label-text text-xs font-medium text-slate-600">To Date</span>
            </label>
            <input
              id="filter-to"
              type="date"
              className="input input-bordered input-sm bg-white"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="flex items-end">
            <button
              type="button"
              className="btn btn-ghost btn-sm w-full"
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
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-500">
          <span className="loading loading-spinner loading-sm mr-2" />
          Loading analytics...
        </div>
      ) : report ? (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Views (Manual)</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {report.summary.totalViews.toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Avg Engagement Rate</p>
              <p className="mt-1 text-2xl font-bold text-teal-700">
                {report.summary.averageEngagementRate.toFixed(2)}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total Interactions</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {(
                  report.summary.totalLikes +
                  report.summary.totalComments +
                  report.summary.totalShares
                ).toLocaleString()}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Metric Entries Logged</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {report.summary.totalEntries}
              </p>
            </div>
          </div>

          <PlatformCharts data={report.platformComparison} />

          {/* Top Performing Videos */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Top-Performing Videos (Manually Entered Metrics)
              </h2>
            </div>

            {report.topVideos.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No manual performance metrics recorded for the selected filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-600">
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
                      <tr key={entry.id} className="hover:bg-slate-50/70">
                        <td className="font-semibold text-slate-700">#{idx + 1}</td>
                        <td className="font-medium text-slate-900">
                          {entry.videoTitle ?? `Publication #${entry.publicationId}`}
                        </td>
                        <td className="text-xs text-slate-600">{entry.platform}</td>
                        <td className="text-right">{entry.views.toLocaleString()}</td>
                        <td className="text-right">{entry.likes.toLocaleString()}</td>
                        <td className="text-right">{entry.comments.toLocaleString()}</td>
                        <td className="text-right">{entry.shares.toLocaleString()}</td>
                        <td className="text-right font-semibold text-teal-700">
                          {entry.engagementRate.toFixed(2)}%
                        </td>
                        <td className="text-xs text-slate-500">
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
