"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  Bell,
  CalendarClock,
  Check,
  CheckCheck,
  FileText,
  Lightbulb,
  RefreshCw,
  TrendingUp,
  Video,
} from "lucide-react";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import {
  ContentStatusBadge,
  PILLAR_ACCENTS,
  PlatformPill,
} from "@/components/layout/StatusBadge";
import { CONTENT_STATUSES } from "@/lib/constants";
import type { DashboardSummaryDTO } from "@/types/domain";

function formatRelativeCountdown(iso: string): string {
  const diffHours = Math.round((new Date(iso).getTime() - Date.now()) / 3600000);
  if (diffHours <= 0) return "Due now";
  if (diffHours < 24) return `In ${diffHours}h`;
  return `In ${Math.ceil(diffHours / 24)}d`;
}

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
      if (res.ok) await loadDashboard();
    } catch {
      setErrorMsg("Failed to update notification.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PATCH" });
      if (res.ok) await loadDashboard();
    } catch {
      setErrorMsg("Failed to clear notifications.");
    }
  };

  return (
    <div className="space-y-7">
      {/* Studio Hero Header */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1d3f36] bg-gradient-to-br from-[#0e1f1b] via-[#133029] to-[#1a4339] p-6 text-white shadow-xl shadow-[#0e1f1b]/15 sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#389b84]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-[#c25e3a]/15 blur-3xl"
        />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium tracking-wide text-[#bfe9dc]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#e59866]" />
              Wellvium Production Command
            </div>
            <h1 className="mt-3 font-editorial text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Dashboard
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-[#bdd4cd]">
              Overview of Wellvium short-form production, upcoming deadlines, and performance across USA, UK, Canada &amp; Australia.
            </p>
          </div>

          <button
            type="button"
            className="btn border-white/20 bg-white/10 text-white backdrop-blur-sm hover:border-white/35 hover:bg-white/20 btn-sm sm:btn-md"
            onClick={loadDashboard}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh &amp; Check Deadlines
          </button>
        </div>
      </section>

      <FeedbackBanner
        type="error"
        message={errorMsg}
        onDismiss={() => setErrorMsg(null)}
      />

      {loading && !data ? (
        <div className="studio-card flex items-center justify-center py-16 text-sm text-[#5f6b67]">
          <span className="loading loading-spinner loading-sm mr-2 text-[#0f5c4d]" />
          Loading dashboard...
        </div>
      ) : data ? (
        <>
          {/* 4 Bento KPI Tiles */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: "/ideas",
                label: "Total Content Ideas",
                value: data.counts.totalIdeas,
                sub: "In creative vault",
                icon: Lightbulb,
                accent: "bg-[#0f5c4d]/10 text-[#0f5c4d]",
              },
              {
                href: "/scripts",
                label: "Scripts Created",
                value: data.counts.scriptsCreated,
                sub: "Narration & cues",
                icon: FileText,
                accent: "bg-sky-500/10 text-sky-700",
              },
              {
                href: "/publishing",
                label: "Upcoming Publications",
                value: data.counts.upcomingPublications,
                sub: "Scheduled slots",
                icon: CalendarClock,
                accent: "bg-[#c25e3a]/10 text-[#c25e3a]",
              },
              {
                href: "/analytics",
                label: "Published Videos",
                value: data.counts.publishedVideos,
                sub: "Live platform links",
                icon: Video,
                accent: "bg-emerald-500/10 text-emerald-700",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.href} href={card.href} className="studio-card-hover group p-5">
                  <div className="flex items-center justify-between">
                    <span className={`inline-flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#9a9384] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0f5c4d]" />
                  </div>
                  <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#66726d]">
                    {card.label}
                  </p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <p className="font-editorial text-3xl font-bold tabular-nums text-[#12211d]">
                      {card.value}
                    </p>
                    <span className="text-[11px] text-[#857f72]">{card.sub}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Asymmetric 12-Col Bento Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 Cols */}
            <div className="space-y-6 lg:col-span-7">
              {/* Upcoming Publishing Timeline */}
              <div className="studio-card p-6">
                <div className="flex items-center justify-between border-b border-[#ece7dc] pb-3.5">
                  <div>
                    <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                      Upcoming Publishing Schedule
                    </h2>
                    <p className="text-xs text-[#6e7773]">
                      Chronological queue across short-form channels
                    </p>
                  </div>
                  <Link
                    href="/publishing"
                    className="text-xs font-semibold text-[#0f5c4d] hover:underline"
                  >
                    View all →
                  </Link>
                </div>

                {data.upcomingSchedule.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#767f7b]">
                    No upcoming scheduled publications.
                  </p>
                ) : (
                  <ol className="relative mt-4 space-y-3 border-l border-[#e1dacb] pl-5">
                    {data.upcomingSchedule.map((pub) => (
                      <li
                        key={pub.id}
                        className="relative flex flex-col gap-2 rounded-xl border border-[#ece7dc] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute -left-[25px] top-5 h-2.5 w-2.5 rounded-full border-2 border-white bg-[#c25e3a] shadow-sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#12211d]">
                            {pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <PlatformPill platform={pub.platform} />
                            <span className="font-mono text-[11px] font-medium text-[#b45309]">
                              {formatRelativeCountdown(pub.scheduledAt)}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-[#66726d]">
                          {new Date(pub.scheduledAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              {/* Recent Content Activity with Pipeline Dots */}
              <div className="studio-card p-6">
                <div className="flex items-center justify-between border-b border-[#ece7dc] pb-3.5">
                  <div>
                    <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                      Recent Content Activity
                    </h2>
                    <p className="text-xs text-[#6e7773]">
                      Production stage progress across recent concepts
                    </p>
                  </div>
                  <Link
                    href="/ideas"
                    className="text-xs font-semibold text-[#0f5c4d] hover:underline"
                  >
                    Manage ideas →
                  </Link>
                </div>

                {data.recentIdeas.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#767f7b]">
                    No content activity recorded yet.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {data.recentIdeas.map((idea) => {
                      const stageIndex = CONTENT_STATUSES.indexOf(idea.status);
                      return (
                        <li
                          key={idea.id}
                          className="flex flex-col gap-2.5 rounded-xl border border-[#ece7dc] bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`h-8 w-1.5 shrink-0 rounded-full ${PILLAR_ACCENTS[idea.category]}`}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#12211d]">
                                {idea.title}
                              </p>
                              <p className="text-xs text-[#6e7773]">{idea.category}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div
                              aria-hidden="true"
                              className="hidden items-center gap-1 sm:flex"
                            >
                              {CONTENT_STATUSES.map((st, idx) => (
                                <span
                                  key={st}
                                  className={`h-1.5 w-4 rounded-full ${
                                    idx <= stageIndex ? "bg-[#0f5c4d]" : "bg-[#e5dfd2]"
                                  }`}
                                />
                              ))}
                            </div>
                            <ContentStatusBadge status={idea.status} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Right 5 Cols */}
            <div className="space-y-6 lg:col-span-5">
              {/* Performance Pulse Card */}
              <div className="relative overflow-hidden rounded-2xl border border-[#1d3f36] bg-gradient-to-br from-[#122a24] to-[#0d1d19] p-6 text-white shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8ab8ab]">
                      Performance Summary
                    </p>
                    <p className="mt-0.5 text-xs text-[#9fc2b8]">
                      Manually entered metrics
                    </p>
                  </div>
                  <Link
                    href="/analytics"
                    className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-xs font-medium text-[#d4eae3] hover:bg-white/20"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    Open Analytics
                  </Link>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[11px] text-[#9ec0b7]">Total Views</p>
                    <p className="mt-1 font-editorial text-xl font-bold tabular-nums text-white">
                      {data.performanceSummary.totalViews.toLocaleString()}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[11px] text-[#9ec0b7]">Avg Engagement</p>
                    <p className="mt-1 font-editorial text-xl font-bold tabular-nums text-[#8be8cf]">
                      {data.performanceSummary.averageEngagementRate.toFixed(2)}%
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                    <p className="text-[11px] text-[#9ec0b7]">Top Platform</p>
                    <p className="mt-1 truncate text-xs font-bold text-white">
                      {data.performanceSummary.topPlatform ?? "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* In-App Notifications (Observer + Factory Method) */}
              <div className="studio-card p-6">
                <div className="flex items-center justify-between border-b border-[#ece7dc] pb-3.5">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4 text-[#0f5c4d]" />
                    <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                      In-App Notifications
                    </h2>
                    {data.unreadCount > 0 && (
                      <span className="rounded-full bg-[#0f5c4d] px-2 py-0.5 text-[11px] font-semibold text-white">
                        {data.unreadCount} unread
                      </span>
                    )}
                  </div>
                  {data.unreadCount > 0 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs text-[#0f5c4d]"
                      onClick={handleMarkAllRead}
                    >
                      <CheckCheck className="h-3.5 w-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>

                {data.notifications.length === 0 ? (
                  <p className="py-8 text-center text-sm text-[#767f7b]">
                    No notifications yet. Status updates, goal achievements, and approaching deadlines appear here.
                  </p>
                ) : (
                  <ul className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
                    {data.notifications.map((notif) => (
                      <li
                        key={notif.id}
                        className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                          notif.isRead
                            ? "border-[#ece7dc] bg-[#f8f6f0] text-[#5e6864]"
                            : "border-[#b8d8cf] bg-[#eef7f4] text-[#12211d]"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {!notif.isRead && (
                              <span className="h-2 w-2 shrink-0 rounded-full bg-[#0f5c4d]" />
                            )}
                            <p className="font-semibold">{notif.title}</p>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed">{notif.message}</p>
                          <p className="mt-1.5 font-mono text-[10px] text-[#837d70]">
                            {new Date(notif.createdAt).toLocaleString()}
                          </p>
                        </div>
                        {!notif.isRead && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs shrink-0 text-[#0f5c4d]"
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
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
