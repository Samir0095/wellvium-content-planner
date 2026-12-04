"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, CheckCircle2, ExternalLink, Pencil } from "lucide-react";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { PublicationStatusBadge } from "@/components/layout/StatusBadge";
import { MarkPublishedModal } from "@/components/publishing/MarkPublishedModal";
import { ScheduleModal } from "@/components/publishing/ScheduleModal";
import type { Platform } from "@/lib/constants";
import type { ContentIdeaDTO, PublicationDTO } from "@/types/domain";

export default function PublishingPage() {
  const [publications, setPublications] = useState<PublicationDTO[]>([]);
  const [ideas, setIdeas] = useState<ContentIdeaDTO[]>([]);
  const [statusTab, setStatusTab] = useState<"ALL" | "SCHEDULED" | "PUBLISHED">("ALL");
  const [loading, setLoading] = useState(true);

  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [activePub, setActivePub] = useState<PublicationDTO | null>(null);
  const [modalMode, setModalMode] = useState<"edit" | "publish">("edit");
  const [submitting, setSubmitting] = useState(false);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pubRes, ideasRes] = await Promise.all([
        fetch(`/api/publications?status=${statusTab}`),
        fetch("/api/ideas"),
      ]);
      const pubData = await pubRes.json();
      const ideasData = await ideasRes.json();
      if (!pubRes.ok) throw new Error(pubData.error ?? "Failed to load publications.");
      if (!ideasRes.ok) throw new Error(ideasData.error ?? "Failed to load ideas.");
      setPublications(pubData.publications);
      setIdeas(ideasData.ideas);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load publishing data.");
    } finally {
      setLoading(false);
    }
  }, [statusTab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSchedule = async (values: {
    contentIdeaId: number;
    platforms: Platform[];
    scheduledAt: string;
  }) => {
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/publications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to schedule publication.");

      setScheduleOpen(false);
      setSuccessMsg(
        `Scheduled ${data.publications.length} platform publication record(s).`
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to schedule.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePublication = async (values: {
    id: number;
    scheduledAt?: string;
    status?: "PUBLISHED";
    publishedAt?: string;
    publishedUrl?: string;
  }) => {
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/publications/${values.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to update publication.");

      setActivePub(null);
      setSuccessMsg(
        values.status === "PUBLISHED"
          ? "Publication marked as published and URL saved."
          : "Publishing schedule updated."
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Update failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Publishing Tracker</h1>
          <p className="mt-1 text-sm text-slate-600">
            Schedule short-form releases per platform and record live video URLs manually.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm sm:btn-md"
          disabled={loading || ideas.length === 0}
          onClick={() => setScheduleOpen(true)}
        >
          <CalendarPlus className="h-4 w-4" />
          Schedule Video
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

      {/* Filter Tabs */}
      <div className="tabs tabs-boxed w-fit bg-white p-1 shadow-sm border border-slate-200">
        {(["ALL", "SCHEDULED", "PUBLISHED"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`tab text-xs sm:text-sm ${
              statusTab === tab ? "tab-active bg-teal-600 text-white" : "text-slate-600"
            }`}
            onClick={() => setStatusTab(tab)}
          >
            {tab === "ALL" ? "All Records" : tab === "SCHEDULED" ? "Upcoming" : "Published"}
          </button>
        ))}
      </div>

      {/* Publications Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <span className="loading loading-spinner loading-sm mr-2" />
            Loading publishing schedule...
          </div>
        ) : publications.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">
              No publication records match this view.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Schedule a video across YouTube Shorts, Facebook Reels, Instagram Reels, or TikTok.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th>Video / Idea</th>
                  <th>Platform</th>
                  <th>Scheduled</th>
                  <th>Published Date</th>
                  <th>Status</th>
                  <th>Video URL</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {publications.map((pub) => (
                  <tr key={pub.id} className="hover:bg-slate-50/70">
                    <td>
                      <div className="font-semibold text-slate-900">
                        {pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`}
                      </div>
                      <div className="text-xs text-slate-500">
                        Lifecycle: {pub.ideaStatus ?? "—"}
                      </div>
                    </td>
                    <td className="text-sm font-medium text-slate-700">{pub.platform}</td>
                    <td className="text-xs text-slate-600">
                      {new Date(pub.scheduledAt).toLocaleString()}
                    </td>
                    <td className="text-xs text-slate-600">
                      {pub.publishedAt ? new Date(pub.publishedAt).toLocaleString() : "—"}
                    </td>
                    <td>
                      <PublicationStatusBadge status={pub.status} />
                    </td>
                    <td className="text-xs">
                      {pub.publishedUrl ? (
                        <a
                          href={pub.publishedUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-teal-700 hover:underline"
                        >
                          Open Link
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-slate-400">Pending</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        {pub.status === "SCHEDULED" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost btn-xs"
                              onClick={() => {
                                setModalMode("edit");
                                setActivePub(pub);
                              }}
                              aria-label={`Edit schedule for ${pub.platform}`}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-xs border-emerald-600 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                              onClick={() => {
                                setModalMode("publish");
                                setActivePub(pub);
                              }}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Mark Published
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {scheduleOpen && (
        <ScheduleModal
          ideas={ideas}
          submitting={submitting}
          onClose={() => setScheduleOpen(false)}
          onSubmit={handleSchedule}
        />
      )}

      <MarkPublishedModal
        publication={activePub}
        mode={modalMode}
        submitting={submitting}
        onClose={() => setActivePub(null)}
        onSubmit={handleUpdatePublication}
      />
    </div>
  );
}
