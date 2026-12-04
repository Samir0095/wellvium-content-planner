"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, LayoutGrid, List, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { DeleteConfirmModal } from "@/components/ideas/DeleteConfirmModal";
import { IdeaFormModal } from "@/components/ideas/IdeaFormModal";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import {
  ContentStatusBadge,
  PILLAR_ACCENTS,
  PriorityBadge,
} from "@/components/layout/StatusBadge";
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
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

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
      setSuccessMsg(`"${idea.title}" transitioned to ${STATUS_LABELS[targetStatus]}.`);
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
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f5c4d]">
            Module 01 · Creative Vault
          </p>
          <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-[#12211d]">
            Content Ideas
          </h1>
          <p className="mt-1 text-sm text-[#5f6b67]">
            Capture video concepts, organize by Wellvium pillar, and advance lifecycle states.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-[#dcd5c6] bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "cards"
                  ? "bg-[#0e1f1b] text-white"
                  : "text-[#5f6b67] hover:text-[#12211d]"
              }`}
              aria-label="Cards view"
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                viewMode === "table"
                  ? "bg-[#0e1f1b] text-white"
                  : "text-[#5f6b67] hover:text-[#12211d]"
              }`}
              aria-label="Table view"
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>

          <button
            type="button"
            className="btn btn-primary rounded-xl shadow-sm"
            onClick={() => {
              setEditingIdea(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            New Idea
          </button>
        </div>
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

      {/* Pillar Quick-Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategoryFilter("ALL")}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
            categoryFilter === "ALL"
              ? "bg-[#0e1f1b] text-white shadow-sm"
              : "border border-[#dcd5c6] bg-white/80 text-[#4f5d58] hover:border-[#0f5c4d]"
          }`}
        >
          All Pillars
        </button>
        {WELLVIUM_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(active ? "ALL" : cat)}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "bg-[#0f5c4d] text-white shadow-sm"
                  : "border border-[#dcd5c6] bg-white/80 text-[#4f5d58] hover:border-[#0f5c4d]"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${PILLAR_ACCENTS[cat]}`} />
              {cat}
            </button>
          );
        })}
      </div>

      {/* Search & Dropdown Filters */}
      <div className="studio-card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="studio-input flex items-center gap-2">
            <Search className="h-4 w-4 text-[#8b8578]" />
            <input
              type="text"
              className="grow bg-transparent text-sm focus:outline-none"
              placeholder="Search ideas by title..."
              aria-label="Search ideas by title"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <select
            className="studio-select"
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
            className="studio-select"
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

      {/* Content View */}
      {loading ? (
        <div className="studio-card flex items-center justify-center py-14 text-sm text-[#5f6b67]">
          <span className="loading loading-spinner loading-sm mr-2 text-[#0f5c4d]" />
          Loading content ideas...
        </div>
      ) : ideas.length === 0 ? (
        <div className="studio-card p-12 text-center">
          <p className="font-editorial text-lg font-medium text-[#12211d]">
            No content ideas found.
          </p>
          <p className="mt-1 text-xs text-[#6e7773]">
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
      ) : viewMode === "cards" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ideas.map((idea) => {
            const stageIndex = CONTENT_STATUSES.indexOf(idea.status);
            return (
              <article
                key={idea.id}
                className="studio-card-hover relative flex flex-col justify-between overflow-hidden p-5 pl-6"
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 w-1.5 ${PILLAR_ACCENTS[idea.category]}`}
                />

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <PriorityBadge priority={idea.priority} />
                      <span className="text-[11px] font-medium text-[#6e7773]">
                        {idea.category}
                      </span>
                    </div>
                    <ContentStatusBadge status={idea.status} />
                  </div>

                  <h2 className="mt-3 font-editorial text-lg font-semibold leading-snug text-[#12211d]">
                    {idea.title}
                  </h2>
                  {idea.description && (
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#5f6b67]">
                      {idea.description}
                    </p>
                  )}

                  {/* 4-Stage Visual Lifecycle Stepper */}
                  <div className="mt-4 grid grid-cols-4 gap-1.5">
                    {CONTENT_STATUSES.map((st, idx) => (
                      <div key={st} className="space-y-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            idx <= stageIndex ? "bg-[#0f5c4d]" : "bg-[#e5dfd2]"
                          }`}
                        />
                        <p
                          className={`truncate text-[9px] font-medium ${
                            idx <= stageIndex ? "text-[#0f5c4d]" : "text-[#9a9384]"
                          }`}
                        >
                          {STATUS_LABELS[st]}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#ece7dc] pt-3.5">
                  <span className="font-mono text-[11px] text-[#857f72]">
                    {new Date(idea.createdAt).toLocaleDateString()}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {idea.allowedNextStatuses.map((nextStatus) => (
                      <button
                        key={nextStatus}
                        type="button"
                        className="btn btn-outline btn-xs rounded-lg border-[#0f5c4d] text-[#0f5c4d] hover:bg-[#0f5c4d] hover:text-white"
                        onClick={() => handleTransition(idea, nextStatus)}
                        title={`Advance to ${STATUS_LABELS[nextStatus]}`}
                      >
                        {STATUS_LABELS[nextStatus]}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ))}
                    <button
                      type="button"
                      className="btn btn-ghost btn-xs rounded-lg"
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
                      className="btn btn-ghost btn-xs rounded-lg text-[#b91c1c] hover:bg-red-50"
                      aria-label={`Delete ${idea.title}`}
                      onClick={() => setDeletingIdea(idea)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="studio-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead className="bg-[#f4f1ea] text-[11px] uppercase tracking-wider text-[#55615d]">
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
                  <tr key={idea.id} className="border-b border-[#ece7dc] hover:bg-[#f9f7f2]">
                    <td className="max-w-xs">
                      <div className="font-semibold text-[#12211d]">{idea.title}</div>
                      {idea.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#6e7773]">
                          {idea.description}
                        </p>
                      )}
                    </td>
                    <td className="text-xs text-[#4f5d58]">{idea.category}</td>
                    <td>
                      <PriorityBadge priority={idea.priority} />
                    </td>
                    <td>
                      <ContentStatusBadge status={idea.status} />
                    </td>
                    <td className="font-mono text-xs text-[#767f7b]">
                      {new Date(idea.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        {idea.allowedNextStatuses.map((nextStatus) => (
                          <button
                            key={nextStatus}
                            type="button"
                            className="btn btn-outline btn-xs rounded-lg border-[#0f5c4d] text-[#0f5c4d] hover:bg-[#0f5c4d] hover:text-white"
                            onClick={() => handleTransition(idea, nextStatus)}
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
                          className="btn btn-ghost btn-xs text-[#b91c1c] hover:bg-red-50"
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
        </div>
      )}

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
