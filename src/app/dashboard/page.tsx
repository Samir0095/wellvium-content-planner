"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  FileText,
  Lightbulb,
  RefreshCw,
  Video,
} from "lucide-react";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { ContentStatusBadge } from "@/components/layout/StatusBadge";
import type { DashboardSummaryDTO } from "@/types/domain";

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummaryDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Failed to load dashboard.");
      setData(json);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleMarkRead = async (id: number) => {
    try {
      const res = await fetch(`/api/notifications/${id}`, { method: "PATCH" });
      if (res.ok) {
        await loadDashboard();
      }
    } catch {
      setErrorMsg("Failed to update notification.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PATCH" });
      if (res.ok) {
        await loadDashboard();
      }
    } catch {
      setErrorMsg("Failed to clear notifications.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">
            Overview of Wellvium short-form production, upcoming deadlines, and performance.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={loadDashboard}
          disabled={loading}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh &amp; Check Deadlines
        </button>
      </div>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      {loading && !data ? (
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-16 text-sm text-slate-500">
          <span className="loading loading-spinner loading-sm mr-2" />
          Loading dashboard...
        </div>
      ) : data ? (
        <>
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link
              href="/ideas"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Total Content Ideas
                </span>
                <Lightbulb className="h-4 w-4 text-teal-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {data.counts.totalIdeas}
              </p>
            </Link>

            <Link
              href="/scripts"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Scripts Created
                </span>
                <FileText className="h-4 w-4 text-blue-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {data.counts.scriptsCreated}
              </p>
            </Link>

            <Link
              href="/publishing"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Upcoming Publications
                </span>
                <CalendarClock className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {data.counts.upcomingPublications}
              </p>
            </Link>

            <Link
              href="/analytics"
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-500"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Published Videos
                </span>
                <Video className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {data.counts.publishedVideos}
              </p>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* In-App Notifications (Observer Pattern) */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-teal-600" />
                  <h2 className="text-base font-semibold text-slate-900">
                    In-App Notifications
                  </h2>
                  {data.unreadCount > 0 && (
                    <span className="badge badge-primary badge-sm">
                      {data.unreadCount} unread
                    </span>
                  )}
                </div>
                {data.unreadCount > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs text-teal-700"
                    onClick={handleMarkAllRead}
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              {data.notifications.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No notifications yet. Status updates and approaching deadlines appear here.
                </p>
              ) : (
                <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                  {data.notifications.map((notif) => (
                    <li
                      key={notif.id}
                      className={`flex items-start justify-between gap-3 rounded-lg border p-3 text-sm ${
                        notif.isRead
                          ? "border-slate-100 bg-slate-50 text-slate-600"
                          : "border-teal-200 bg-teal-50/50 text-slate-900"
                      }`}
                    >
                      <div>
                        <p className="font-semibold">{notif.title}</p>
                        <p className="mt-0.5 text-xs">{notif.message}</p>
                        <p className="mt-1 text-[11px] text-slate-400">
                          {new Date(notif.createdAt).toLocaleString()}
                        </p>
                      </div>
                      {!notif.isRead && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs shrink-0 text-teal-700"
                          onClick={() => handleMarkRead(notif.id)}
                          aria-label={`Mark notification ${notif.id} read`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Upcoming Publishing Schedule */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming Publishing Schedule
                </h2>
                <Link href="/publishing" className="text-xs font-medium text-teal-700 hover:underline">
                  View all
                </Link>
              </div>
              {data.upcomingSchedule.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No upcoming scheduled publications.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {data.upcomingSchedule.map((pub) => (
                    <li
                      key={pub.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`}
                        </p>
                        <p className="text-xs text-slate-500">{pub.platform}</p>
                      </div>
                      <span className="text-xs font-medium text-slate-700">
                        {new Date(pub.scheduledAt).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Recent Content Activity */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-base font-semibold text-slate-900">
                  Recent Content Activity
                </h2>
                <Link href="/ideas" className="text-xs font-medium text-teal-700 hover:underline">
                  Manage ideas
                </Link>
              </div>
              {data.recentIdeas.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  No content activity recorded yet.
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {data.recentIdeas.map((idea) => (
                    <li
                      key={idea.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-900">
                          {idea.title}
                        </p>
                        <p className="text-xs text-slate-500">{idea.category}</p>
                      </div>
                      <ContentStatusBadge status={idea.status} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Simple Performance Summary */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Performance Summary
                  </h2>
                  <p className="text-xs text-slate-500">Manually entered metrics</p>
                </div>
                <Link href="/analytics" className="text-xs font-medium text-teal-700 hover:underline">
                  Open Analytics
                </Link>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Total Views</p>
                  <p className="mt-1 text-lg font-bold text-slate-900">
                    {data.performanceSummary.totalViews.toLocaleString()}
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Avg Engagement</p>
                  <p className="mt-1 text-lg font-bold text-teal-700">
                    {data.performanceSummary.averageEngagementRate.toFixed(2)}%
                  </p>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Top Platform</p>
                  <p className="mt-1 truncate text-sm font-bold text-slate-900">
                    {data.performanceSummary.topPlatform ?? "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
