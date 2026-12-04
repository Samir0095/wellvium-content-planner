"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarPlus, CheckCircle2, ExternalLink, Pencil } from "lucide-react";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { PlatformPill, PublicationStatusBadge } from "@/components/layout/StatusBadge";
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f5c4d]">
            Module 03 · Release Queue
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-[#12211d]">
            Publishing Tracker
          </h1>
          <p className="mt-1 text-sm text-[#5f6b67]">
            Schedule short-form releases per platform and record live video URLs manually.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary rounded-xl shadow-sm"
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

      {/* Segmented Filter Pills */}
      <div className="inline-flex rounded-xl border border-[#dcd5c6] bg-white p-1 shadow-sm">
        {(["ALL", "SCHEDULED", "PUBLISHED"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
              statusTab === tab
                ? "bg-[#0e1f1b] text-white shadow-sm"
                : "text-[#5f6b67] hover:text-[#12211d]"
            }`}
            onClick={() => setStatusTab(tab)}
          >
            {tab === "ALL" ? "All Records" : tab === "SCHEDULED" ? "Upcoming" : "Published"}
          </button>
        ))}
      </div>

      {/* Publications Table */}
      <div className="studio-card overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-sm text-[#5f6b67]">
            <span className="loading loading-spinner loading-sm mr-2 text-[#0f5c4d]" />
            Loading publishing schedule...
          </div>
        ) : publications.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-editorial text-lg font-medium text-[#12211d]">
              No publication records match this view.
            </p>
            <p className="mt-1 text-xs text-[#6e7773]">
              Schedule a video across YouTube Shorts, Facebook Reels, Instagram Reels, or TikTok.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead className="bg-[#f4f1ea] text-[11px] uppercase tracking-wider text-[#55615d]">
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
                  <tr key={pub.id} className="border-b border-[#ece7dc] hover:bg-[#f9f7f2]">
                    <td>
                      <div className="font-semibold text-[#12211d]">
                        {pub.ideaTitle ?? `Idea #${pub.contentIdeaId}`}
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[#767f7b]">
                        Lifecycle: {pub.ideaStatus ?? "—"}
                      </div>
                    </td>
                    <td>
                      <PlatformPill platform={pub.platform} />
                    </td>
                    <td className="font-mono text-xs text-[#4f5d58]">
                      {new Date(pub.scheduledAt).toLocaleString()}
                    </td>
                    <td className="font-mono text-xs text-[#4f5d58]">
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
                          className="inline-flex items-center gap-1 rounded-lg bg-[#eef7f4] px-2.5 py-1 font-semibold text-[#0f5c4d] hover:underline"
                        >
                          Open Link
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-[#9a9384]">Pending</span>
                      )}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        {pub.status === "SCHEDULED" && (
                          <>
                            <button
                              type="button"
                              className="btn btn-ghost btn-xs rounded-lg"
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
                              className="btn btn-outline btn-xs rounded-lg border-emerald-700 text-emerald-800 hover:bg-emerald-700 hover:text-white"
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
