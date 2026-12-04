"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, FileText, Save } from "lucide-react";
import { DEFAULT_WPM } from "@/lib/constants";
import { computeScriptMetrics } from "@/services/scriptMetrics";
import type { ContentIdeaDTO, ScriptDTO } from "@/types/domain";

interface ScriptWorkspaceProps {
  ideas: ContentIdeaDTO[];
  scripts: ScriptDTO[];
  onSave: (input: {
    scriptId?: number;
    contentIdeaId: number;
    videoTitle: string;
    content: string;
    visualInstructions: string;
    wpmAssumption: number;
  }) => Promise<void>;
  saving: boolean;
}

export function ScriptWorkspace({
  ideas,
  scripts,
  onSave,
  saving,
}: ScriptWorkspaceProps) {
  const [selectedIdeaId, setSelectedIdeaId] = useState<number | "">("");
  const [videoTitle, setVideoTitle] = useState("");
  const [content, setContent] = useState("");
  const [visualInstructions, setVisualInstructions] = useState("");
  const [wpm, setWpm] = useState<number>(DEFAULT_WPM);
  const [validationError, setValidationError] = useState<string | null>(null);

  const scriptByIdeaId = useMemo(() => {
    const map = new Map<number, ScriptDTO>();
    for (const s of scripts) {
      map.set(s.contentIdeaId, s);
    }
    return map;
  }, [scripts]);

  useEffect(() => {
    if (selectedIdeaId === "" && ideas.length > 0) {
      setSelectedIdeaId(ideas[0].id);
    }
  }, [ideas, selectedIdeaId]);

  useEffect(() => {
    if (typeof selectedIdeaId !== "number") return;
    const existingScript = scriptByIdeaId.get(selectedIdeaId);
    const idea = ideas.find((i) => i.id === selectedIdeaId);

    if (existingScript) {
      setVideoTitle(existingScript.videoTitle);
      setContent(existingScript.content);
      setVisualInstructions(existingScript.visualInstructions);
      setWpm(existingScript.wpmAssumption);
    } else {
      setVideoTitle(idea?.title ?? "");
      setContent("");
      setVisualInstructions("");
      setWpm(DEFAULT_WPM);
    }
    setValidationError(null);
  }, [selectedIdeaId, scriptByIdeaId, ideas]);

  const liveMetrics = useMemo(() => {
    const safeWpm = Number.isFinite(wpm) && wpm > 0 ? wpm : DEFAULT_WPM;
    return computeScriptMetrics(content, safeWpm);
  }, [content, wpm]);

  const activeScript =
    typeof selectedIdeaId === "number" ? scriptByIdeaId.get(selectedIdeaId) : undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof selectedIdeaId !== "number") {
      setValidationError("Please select a content idea.");
      return;
    }
    if (!videoTitle.trim()) {
      setValidationError("Video title is required.");
      return;
    }
    if (!content.trim()) {
      setValidationError("Script narration content is required.");
      return;
    }
    if (!Number.isInteger(wpm) || wpm <= 0 || wpm > 500) {
      setValidationError("WPM must be an integer between 1 and 500.");
      return;
    }

    setValidationError(null);
    await onSave({
      scriptId: activeScript?.id,
      contentIdeaId: selectedIdeaId,
      videoTitle: videoTitle.trim(),
      content: content.trim(),
      visualInstructions: visualInstructions.trim(),
      wpmAssumption: wpm,
    });
  };

  if (ideas.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <p className="text-sm font-medium text-slate-700">
          No content ideas available yet.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Create a content idea first on the Content Ideas page before writing a script.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Saved Scripts List */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
          Content Ideas &amp; Scripts ({scripts.length}/{ideas.length})
        </h2>
        <div className="mt-3 space-y-2">
          {ideas.map((idea) => {
            const linked = scriptByIdeaId.get(idea.id);
            const active = selectedIdeaId === idea.id;
            return (
              <button
                key={idea.id}
                type="button"
                onClick={() => setSelectedIdeaId(idea.id)}
                className={`w-full rounded-lg border p-3 text-left transition-colors ${
                  active
                    ? "border-teal-600 bg-teal-50/60"
                    : "border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {idea.title}
                  </span>
                  <span
                    className={`badge badge-xs shrink-0 ${
                      linked ? "badge-info text-white" : "badge-ghost"
                    }`}
                  >
                    {linked ? "Scripted" : "No Script"}
                  </span>
                </div>
                {linked && (
                  <p className="mt-1 text-xs text-slate-500">
                    {linked.wordCount} words · Est. {linked.estimatedDurationFormatted}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Script Editor */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {activeScript ? `Edit Script #${activeScript.id}` : "Create New Script"}
            </h2>
            {activeScript && (
              <p className="text-xs text-slate-500">
                Last modified: {new Date(activeScript.updatedAt).toLocaleString()}
              </p>
            )}
          </div>

          {/* Live Word Count & Duration Estimator */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
              <FileText className="h-3.5 w-3.5 text-teal-600" />
              <span data-testid="script-word-count">{liveMetrics.wordCount} words</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700">
              <Clock className="h-3.5 w-3.5 text-teal-600" />
              <span data-testid="script-duration">
                Est. {liveMetrics.estimatedDurationFormatted} ({liveMetrics.estimatedDurationSeconds}s)
              </span>
            </div>
          </div>
        </div>

        {validationError && (
          <div className="alert alert-error mt-4 py-2 text-sm text-white">
            <span>{validationError}</span>
          </div>
        )}

        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="form-control sm:col-span-2">
              <label htmlFor="script-idea-select" className="label py-1">
                <span className="label-text font-medium text-slate-700">
                  Associated Content Idea *
                </span>
              </label>
              <select
                id="script-idea-select"
                className="select select-bordered w-full bg-white"
                value={selectedIdeaId}
                onChange={(e) => setSelectedIdeaId(Number(e.target.value))}
              >
                {ideas.map((idea) => (
                  <option key={idea.id} value={idea.id}>
                    #{idea.id} — {idea.title} ({idea.status})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-control">
              <label htmlFor="script-wpm" className="label py-1">
                <span className="label-text font-medium text-slate-700">
                  Speaking Pace (WPM)
                </span>
              </label>
              <input
                id="script-wpm"
                type="number"
                min={1}
                max={500}
                className="input input-bordered w-full bg-white"
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="script-video-title" className="label py-1">
              <span className="label-text font-medium text-slate-700">Video Title *</span>
            </label>
            <input
              id="script-video-title"
              type="text"
              className="input input-bordered w-full bg-white"
              placeholder="Short-form video hook/title"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="script-content" className="label py-1">
              <span className="label-text font-medium text-slate-700">
                Video Narration *
              </span>
            </label>
            <textarea
              id="script-content"
              rows={6}
              className="textarea textarea-bordered w-full bg-white leading-relaxed"
              placeholder="Write the spoken script narration here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="script-visuals" className="label py-1">
              <span className="label-text font-medium text-slate-700">
                Scene-by-Scene Visual Instructions
              </span>
            </label>
            <textarea
              id="script-visuals"
              rows={4}
              className="textarea textarea-bordered w-full bg-white"
              placeholder="Scene 1 (0-5s): Close-up hook...&#10;Scene 2 (5-25s): B-roll + on-screen callout..."
              value={visualInstructions}
              onChange={(e) => setVisualInstructions(e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : activeScript ? "Update Script" : "Save Script"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
