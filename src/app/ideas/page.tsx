"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DeleteConfirmModal } from "@/components/ideas/DeleteConfirmModal";
import { IdeaFormModal } from "@/components/ideas/IdeaFormModal";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { ContentStatusBadge, PriorityBadge } from "@/components/layout/StatusBadge";
import {
  CONTENT_STATUSES,
  STATUS_LABELS,
  WELLVIUM_CATEGORIES,
  type ContentCategory,
  type ContentStatus,
  type Priority,
} from "@/lib/constants";
import type { ContentIdeaDTO } from "@/types/domain";

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<ContentIdeaDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<ContentIdeaDTO | null>(null);
  const [deletingIdea, setDeletingIdea] = useState<ContentIdeaDTO | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (categoryFilter !== "ALL") params.set("category", categoryFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/ideas?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to load content ideas.");
      }
      setIdeas(data.ideas);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load ideas.");
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, statusFilter]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const handleSaveIdea = async (values: {
    title: string;
    description: string;
    category: ContentCategory;
    priority: Priority;
  }) => {
    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const url = editingIdea ? `/api/ideas/${editingIdea.id}` : "/api/ideas";
      const method = editingIdea ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save content idea.");
      }

      setModalOpen(false);
      setEditingIdea(null);
      setSuccessMsg(
        editingIdea ? "Content idea updated successfully." : "Content idea created successfully."
      );
      await fetchIdeas();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save idea.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTransition = async (idea: ContentIdeaDTO, targetStatus: ContentStatus) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/ideas/${idea.id}/transition`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "State transition rejected.");
      }
      setSuccessMsg(
        `"${idea.title}" transitioned to ${STATUS_LABELS[targetStatus]}.`
      );
      await fetchIdeas();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to advance status.");
    }
  };

  const handleDelete = async () => {
    if (!deletingIdea) return;
    setDeleting(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/ideas/${deletingIdea.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to delete idea.");
      }
      setDeletingIdea(null);
      setSuccessMsg("Content idea deleted.");
      await fetchIdeas();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to delete idea.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Content Ideas</h1>
          <p className="mt-1 text-sm text-slate-600">
            Capture video concepts, organize by Wellvium pillar, and manage lifecycle states.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm sm:btn-md"
          onClick={() => {
            setEditingIdea(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Idea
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

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="input input-bordered flex items-center gap-2 bg-white">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              className="grow"
              placeholder="Search ideas by title..."
              aria-label="Search ideas by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <select
            className="select select-bordered w-full bg-white"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="ALL">All Categories</option>
            {WELLVIUM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            className="select select-bordered w-full bg-white"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            {CONTENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Ideas Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-12 text-sm text-slate-500">
            <span className="loading loading-spinner loading-sm mr-2" />
            Loading content ideas...
          </div>
        ) : ideas.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No content ideas found.</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search/filters or add a new Wellvium video idea.
            </p>
            {(search || categoryFilter !== "ALL" || statusFilter !== "ALL") && (
              <button
                type="button"
                className="btn btn-ghost btn-sm mt-3"
                onClick={() => {
                  setSearch("");
                  setCategoryFilter("ALL");
                  setStatusFilter("ALL");
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                <tr>
                  <th>Title &amp; Notes</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {ideas.map((idea) => (
                  <tr key={idea.id} className="hover:bg-slate-50/70">
                    <td className="max-w-xs">
                      <div className="font-semibold text-slate-900">{idea.title}</div>
                      {idea.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                          {idea.description}
                        </p>
                      )}
                    </td>
                    <td className="text-xs text-slate-700">{idea.category}</td>
                    <td>
                      <PriorityBadge priority={idea.priority} />
                    </td>
                    <td>
                      <ContentStatusBadge status={idea.status} />
                    </td>
                    <td className="text-xs text-slate-500">
                      {new Date(idea.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {idea.allowedNextStatuses.map((nextStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            className="btn btn-outline btn-xs border-teal-600 text-teal-700 hover:bg-teal-600 hover:text-white"
                            onClick={() => handleTransition(idea, nextStatus)}
                            title={`Advance to ${STATUS_LABELS[nextStatus]}`}
                          >
                            {STATUS_LABELS[nextStatus]}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        ))}
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          aria-label={`Edit ${idea.title}`}
                          onClick={() => {
                            setEditingIdea(idea);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs text-red-600 hover:bg-red-50"
                          aria-label={`Delete ${idea.title}`}
                          onClick={() => setDeletingIdea(idea)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <IdeaFormModal
        open={modalOpen}
        editingIdea={editingIdea}
        submitting={submitting}
        onClose={() => {
          setModalOpen(false);
          setEditingIdea(null);
        }}
        onSubmit={handleSaveIdea}
      />

      <DeleteConfirmModal
        idea={deletingIdea}
        deleting={deleting}
        onCancel={() => setDeletingIdea(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
