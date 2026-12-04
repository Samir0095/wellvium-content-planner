"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { GoalFormModal } from "@/components/goals/GoalFormModal";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { PILLAR_ACCENTS } from "@/components/layout/StatusBadge";
import type { ContentCategory, Platform } from "@/lib/constants";
import type {
  PillarBalanceDTO,
  PublishingGoalDTO,
  PublishingGoalWithProgressDTO,
} from "@/types/domain";

function RadialRing({ percent, achieved }: { percent: number; achieved: boolean }) {
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
      <svg className="h-14 w-14 -rotate-90" viewBox="0 0 56 56">
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke="#e5dfd2"
          strokeWidth="5"
          fill="none"
        />
        <circle
          cx="28"
          cy="28"
          r={radius}
          stroke={achieved ? "#15803d" : "#0f5c4d"}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          fill="none"
        />
      </svg>
      <span className="absolute font-mono text-[11px] font-bold text-[#12211d]">
        {percent}%
      </span>
    </div>
  );
}

export default function GoalsPage() {
  const [goals, setGoals] = useState<PublishingGoalWithProgressDTO[]>([]);
  const [pillarBalance, setPillarBalance] = useState<PillarBalanceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<PublishingGoalDTO | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<PublishingGoalWithProgressDTO | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/goals");
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to load goals.");
      setGoals(data.goals);
      setPillarBalance(data.pillarBalance);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load goals.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGoals();
  }, [loadGoals]);

  const handleSave = async (values: {
    title: string;
    category: ContentCategory | "ALL";
    platform: Platform | "ALL";
    targetCount: number;
    periodStart: string;
    periodEnd: string;
    notes: string;
  }) => {
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const url = editingGoal ? `/api/goals/${editingGoal.id}` : "/api/goals";
      const method = editingGoal ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save goal.");
      setModalOpen(false);
      setEditingGoal(null);
      setSuccessMsg(editingGoal ? "Publishing goal updated." : "Publishing goal created.");
      await loadGoals();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save goal.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingGoal) return;
    setSubmitting(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/goals/${deletingGoal.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to delete goal.");
      setDeletingGoal(null);
      setSuccessMsg("Publishing goal deleted.");
      await loadGoals();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete goal.");
    } finally {
      setSubmitting(false);
    }
  };

  const maxIdeas = Math.max(1, ...pillarBalance.map((p) => p.totalIdeas));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f5c4d]">
            Module 05 · Cadence &amp; Balance
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-[#12211d]">
            Publishing Goals &amp; Pillar Balance
          </h1>
          <p className="mt-1 text-sm text-[#5f6b67]">
            Set publishing cadence targets and monitor content distribution across Wellvium&apos;s five pillars.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary rounded-xl shadow-sm"
          onClick={() => {
            setEditingGoal(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Goal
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

      {loading ? (
        <div className="studio-card flex items-center justify-center py-14 text-sm text-[#5f6b67]">
          <span className="loading loading-spinner loading-sm mr-2 text-[#0f5c4d]" />
          Loading publishing goals...
        </div>
      ) : (
        <>
          {/* Goal Progress Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {goals.length === 0 ? (
              <div className="studio-card col-span-full p-12 text-center">
                <Target className="mx-auto h-8 w-8 text-[#8b8578]" />
                <p className="mt-2 font-editorial text-lg font-medium text-[#12211d]">
                  No publishing goals defined yet.
                </p>
                <p className="mt-1 text-xs text-[#6e7773]">
                  Create a weekly target to track published output across pillars and platforms.
                </p>
              </div>
            ) : (
              goals.map((goal) => (
                <div key={goal.id} className="studio-card-hover p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-4">
                      <RadialRing
                        percent={goal.progressPercentage}
                        achieved={goal.isAchieved}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                            {goal.title}
                          </h2>
                          {goal.isAchieved && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                              <CheckCircle2 className="h-3 w-3" />
                              Achieved
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-[#5f6b67]">
                          Pillar: {goal.category} · Platform: {goal.platform}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#857f72]">
                          {new Date(goal.periodStart).toLocaleDateString()} –{" "}
                          {new Date(goal.periodEnd).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs rounded-lg"
                        aria-label={`Edit ${goal.title}`}
                        onClick={() => {
                          setEditingGoal(goal);
                          setModalOpen(true);
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs rounded-lg text-[#b91c1c] hover:bg-red-50"
                        aria-label={`Delete ${goal.title}`}
                        onClick={() => setDeletingGoal(goal)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1.5 flex justify-between text-xs font-medium">
                      <span className="font-mono text-[#3b4d47]">
                        {goal.currentCount} / {goal.targetCount} published videos
                      </span>
                      <span className="font-mono font-bold text-[#0f5c4d]">
                        {goal.progressPercentage}%
                      </span>
                    </div>
                    <progress
                      className="progress progress-primary w-full"
                      value={goal.progressPercentage}
                      max={100}
                    />
                  </div>

                  {goal.notes && (
                    <p className="mt-3 rounded-xl bg-[#f4f1ea] px-3 py-2 text-xs text-[#4f5d58]">
                      {goal.notes}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* 5-Pillar Balance Breakdown */}
          <div className="studio-card overflow-hidden">
            <div className="border-b border-[#ece7dc] px-6 py-4">
              <h2 className="font-editorial text-lg font-semibold text-[#12211d]">
                Wellvium Five-Pillar Content Balance
              </h2>
              <p className="text-xs text-[#6e7773]">
                Spot underrepresented wellness topics across ideas and published videos.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead className="bg-[#f4f1ea] text-[11px] uppercase tracking-wider text-[#55615d]">
                  <tr>
                    <th>Wellvium Content Pillar</th>
                    <th className="w-48">Distribution</th>
                    <th className="text-right">Total Ideas</th>
                    <th className="text-right">Published Records</th>
                  </tr>
                </thead>
                <tbody>
                  {pillarBalance.map((row) => (
                    <tr key={row.category} className="border-b border-[#ece7dc] hover:bg-[#f9f7f2]">
                      <td>
                        <div className="flex items-center gap-2.5 font-semibold text-[#12211d]">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${PILLAR_ACCENTS[row.category]}`}
                          />
                          {row.category}
                        </div>
                      </td>
                      <td>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#ece7dc]">
                          <div
                            className={`h-full rounded-full ${PILLAR_ACCENTS[row.category]}`}
                            style={{
                              width: `${Math.round((row.totalIdeas / maxIdeas) * 100)}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="text-right font-mono">{row.totalIdeas}</td>
                      <td className="text-right font-mono font-bold text-[#0f5c4d]">
                        {row.publishedVideos}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {modalOpen && (
        <GoalFormModal
          editingGoal={editingGoal}
          submitting={submitting}
          onClose={() => {
            setModalOpen(false);
            setEditingGoal(null);
          }}
          onSubmit={handleSave}
        />
      )}

      {deletingGoal && (
        <div className="studio-modal-backdrop" role="dialog" aria-modal="true">
          <div className="studio-modal-box max-w-md">
            <h2 className="font-editorial text-xl font-semibold text-[#12211d]">
              Delete Publishing Goal?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#54615d]">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-[#12211d]">
                &ldquo;{deletingGoal.title}&rdquo;
              </span>
              ?
            </p>
            <div className="modal-action pt-2">
              <button
                type="button"
                className="btn btn-ghost rounded-xl"
                onClick={() => setDeletingGoal(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-error rounded-xl text-white"
                onClick={handleDelete}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
