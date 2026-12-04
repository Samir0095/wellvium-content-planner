"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { GoalFormModal } from "@/components/goals/GoalFormModal";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import type { ContentCategory, Platform } from "@/lib/constants";
import type {
  PillarBalanceDTO,
  PublishingGoalDTO,
  PublishingGoalWithProgressDTO,
} from "@/types/domain";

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
      setSuccessMsg(
        editingGoal ? "Publishing goal updated." : "Publishing goal created."
      );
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Publishing Goals &amp; Pillar Balance
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Set publishing cadence targets and monitor content distribution across Wellvium&apos;s five pillars.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm sm:btn-md"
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
        <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white py-12 text-sm text-slate-500">
          <span className="loading loading-spinner loading-sm mr-2" />
          Loading publishing goals...
        </div>
      ) : (
        <>
          {/* Goal Progress Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {goals.length === 0 ? (
              <div className="col-span-full rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <Target className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm font-medium text-slate-700">
                  No publishing goals defined yet.
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create a weekly target to track published output across pillars and platforms.
                </p>
              </div>
            ) : (
              goals.map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-semibold text-slate-900">
                          {goal.title}
                        </h2>
                        {goal.isAchieved && (
                          <span className="badge badge-success badge-sm text-white">
                            <CheckCircle2 className="mr-1 h-3 w-3" />
                            Achieved
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Pillar: {goal.category} · Platform: {goal.platform}
                      </p>
                      <p className="text-xs text-slate-400">
                        {new Date(goal.periodStart).toLocaleDateString()} –{" "}
                        {new Date(goal.periodEnd).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        className="btn btn-ghost btn-xs"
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
                        className="btn btn-ghost btn-xs text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${goal.title}`}
                        onClick={() => setDeletingGoal(goal)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-xs font-medium">
                      <span className="text-slate-700">
                        {goal.currentCount} / {goal.targetCount} published videos
                      </span>
                      <span className="text-teal-700">{goal.progressPercentage}%</span>
                    </div>
                    <progress
                      className="progress progress-primary w-full"
                      value={goal.progressPercentage}
                      max={100}
                    />
                  </div>

                  {goal.notes && (
                    <p className="mt-3 text-xs text-slate-600">{goal.notes}</p>
                  )}
                </div>
              ))
            )}
          </div>

          {/* 5-Pillar Balance Breakdown */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                Wellvium Five-Pillar Content Balance
              </h2>
              <p className="text-xs text-slate-500">
                Spot underrepresented wellness topics across ideas and published videos.
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="table w-full">
                <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th>Wellvium Content Pillar</th>
                    <th className="text-right">Total Ideas</th>
                    <th className="text-right">Published Records</th>
                  </tr>
                </thead>
                <tbody>
                  {pillarBalance.map((row) => (
                    <tr key={row.category} className="hover:bg-slate-50/70">
                      <td className="font-medium text-slate-900">{row.category}</td>
                      <td className="text-right">{row.totalIdeas}</td>
                      <td className="text-right font-semibold text-teal-700">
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
        <div className="modal modal-open" role="dialog" aria-modal="true">
          <div className="modal-box max-w-md bg-white">
            <h2 className="text-lg font-semibold text-slate-900">
              Delete Publishing Goal?
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                &ldquo;{deletingGoal.title}&rdquo;
              </span>
              ?
            </p>
            <div className="modal-action">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setDeletingGoal(null)}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-error text-white"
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
