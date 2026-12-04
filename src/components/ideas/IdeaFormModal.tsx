"use client";

import { useEffect, useState } from "react";
import {
  PRIORITIES,
  WELLVIUM_CATEGORIES,
  type ContentCategory,
  type Priority,
} from "@/lib/constants";
import type { ContentIdeaDTO } from "@/types/domain";

interface IdeaFormModalProps {
  open: boolean;
  editingIdea: ContentIdeaDTO | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: {
    title: string;
    description: string;
    category: ContentCategory;
    priority: Priority;
  }) => Promise<void>;
}

export function IdeaFormModal({
  open,
  editingIdea,
  submitting,
  onClose,
  onSubmit,
}: IdeaFormModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<ContentCategory>(WELLVIUM_CATEGORIES[0]);
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (editingIdea) {
      setTitle(editingIdea.title);
      setDescription(editingIdea.description);
      setCategory(editingIdea.category);
      setPriority(editingIdea.priority);
    } else {
      setTitle("");
      setDescription("");
      setCategory(WELLVIUM_CATEGORIES[0]);
      setPriority("MEDIUM");
    }
    setValidationError(null);
  }, [editingIdea, open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setValidationError("Title is required.");
      return;
    }
    setValidationError(null);
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
    });
  };

  return (
    <div
      className="studio-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="idea-modal-title"
    >
      <div className="studio-modal-box max-w-lg">
        <div className="border-b border-[#ece7dc] pb-3">
          <h2 id="idea-modal-title" className="font-editorial text-xl font-semibold text-[#12211d]">
            {editingIdea ? "Edit Content Idea" : "New Content Idea"}
          </h2>
          <p className="mt-1 text-xs text-[#6e7773]">
            Organize a short-form Wellvium video concept under one of the five core pillars.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          <div className="form-control">
            <label htmlFor="idea-title" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Title *
              </span>
            </label>
            <input
              id="idea-title"
              type="text"
              className="studio-input"
              placeholder="e.g., Why Afternoon Caffeine Disrupts Deep Sleep"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={200}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="form-control">
              <label htmlFor="idea-category" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Category *
                </span>
              </label>
              <select
                id="idea-category"
                className="studio-select"
                value={category}
                onChange={(e) => setCategory(e.target.value as ContentCategory)}
              >
                {WELLVIUM_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label htmlFor="idea-priority" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Priority *
                </span>
              </label>
              <select
                id="idea-priority"
                className="studio-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="idea-description" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Description / Notes
              </span>
            </label>
            <textarea
              id="idea-description"
              rows={3}
              className="studio-textarea"
              placeholder="Key scientific hook, target takeaway, or production notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-action pt-2">
            <button
              type="button"
              className="btn btn-ghost rounded-xl"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary rounded-xl" disabled={submitting}>
              {submitting ? "Saving..." : editingIdea ? "Save Changes" : "Create Idea"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
