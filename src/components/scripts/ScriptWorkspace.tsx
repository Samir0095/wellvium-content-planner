"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock, FileText, Film, Save } from "lucide-react";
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

  const pacingPercent = Math.min(
    100,
    Math.round((liveMetrics.estimatedDurationSeconds / 60) * 100)
  );
  const isOverShortLimit = liveMetrics.estimatedDurationSeconds > 60;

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
      <div className="studio-card p-12 text-center">
        <p className="font-editorial text-lg font-medium text-[#12211d]">
          No content ideas available yet.
        </p>
        <p className="mt-1 text-xs text-[#6e7773]">
          Create a content idea first on the Content Ideas page before writing a script.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Cue Rail */}
      <div className="studio-card p-4 lg:col-span-4">
        <div className="flex items-center justify-between border-b border-[#ece7dc] pb-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#55615d]">
            Script Queue ({scripts.length}/{ideas.length})
          </h2>
          <span className="font-mono text-[11px] text-[#0f5c4d]">1:1 Linked</span>
        </div>

        <div className="mt-3 max-h-[540px] space-y-2 overflow-y-auto pr-1">
          {ideas.map((idea) => {
            const linked = scriptByIdeaId.get(idea.id);
            const active = selectedIdeaId === idea.id;
            return (
              <button
                key={idea.id}
                type="button"
                onClick={() => setSelectedIdeaId(idea.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-[#0f5c4d] bg-[#eef7f4] shadow-sm"
                    : "border-[#ece7dc] bg-white hover:border-[#c9c0ae]"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-semibold text-[#12211d] line-clamp-1">
                    {idea.title}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      linked
                        ? "bg-sky-100 text-sky-800"
                        : "bg-[#f4f1ea] text-[#767f7b]"
                    }`}
                  >
                    {linked ? "Scripted" : "No Script"}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-[#767f7b]">{idea.category}</p>
                {linked && (
                  <p className="mt-1.5 font-mono text-[11px] text-[#0f5c4d]">
                    {linked.wordCount} words · {linked.estimatedDurationFormatted}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Teleprompter Studio Editor */}
      <form
        onSubmit={handleSubmit}
        className="studio-card overflow-hidden lg:col-span-8"
      >
        {/* Dark Telemetry Bar */}
        <div className="bg-gradient-to-r from-[#0e1f1b] to-[#17362e] px-6 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-editorial text-xl font-semibold text-white">
                {activeScript ? `Edit Script #${activeScript.id}` : "Create New Script"}
              </h2>
              {activeScript && (
                <p className="mt-0.5 font-mono text-[11px] text-[#9ec0b7]">
                  Last modified: {new Date(activeScript.updatedAt).toLocaleString()}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-xs text-white">
                <FileText className="h-3.5 w-3.5 text-[#8be8cf]" />
                <span data-testid="script-word-count">{liveMetrics.wordCount} words</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-xs text-white">
                <Clock className="h-3.5 w-3.5 text-[#e59866]" />
                <span data-testid="script-duration">
                  Est. {liveMetrics.estimatedDurationFormatted} (
                  {liveMetrics.estimatedDurationSeconds}s)
                </span>
              </div>
            </div>
          </div>

          {/* 60-Second Short-Form Pacing Meter */}
          <div className="mt-3">
            <div className="mb-1 flex justify-between text-[10px] text-[#9ec0b7]">
              <span>Short-form 60s target meter</span>
              <span className={isOverShortLimit ? "text-[#f5b08c]" : "text-[#8be8cf]"}>
                {isOverShortLimit ? "Over 60s short limit" : "Within 60s sweet spot"}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full transition-all duration-200 ${
                  isOverShortLimit ? "bg-[#e59866]" : "bg-[#6fd6ba]"
                }`}
                style={{ width: `${pacingPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4 p-6">
          {validationError && (
            <div className="rounded-xl border border-[#e8bfb0] bg-[#fdf2ee] px-3 py-2 text-sm font-medium text-[#9a3412]">
              {validationError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="form-control sm:col-span-2">
              <label htmlFor="script-idea-select" className="label py-1">
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Associated Content Idea *
                </span>
              </label>
              <select
                id="script-idea-select"
                className="studio-select"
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
                <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                  Speaking Pace (WPM)
                </span>
              </label>
              <input
                id="script-wpm"
                type="number"
                min={1}
                max={500}
                className="studio-input font-mono"
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
              />
            </div>
          </div>

          <div className="form-control">
            <label htmlFor="script-video-title" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Video Title *
              </span>
            </label>
            <input
              id="script-video-title"
              type="text"
              className="studio-input font-editorial text-base"
              placeholder="Short-form video hook/title"
              value={videoTitle}
              onChange={(e) => setVideoTitle(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="script-content" className="label py-1">
              <span className="label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                Video Narration *
              </span>
            </label>
            <textarea
              id="script-content"
              rows={6}
              className="studio-textarea leading-relaxed text-[#12211d]"
              placeholder="Write the spoken script narration here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="form-control">
            <label htmlFor="script-visuals" className="label py-1">
              <span className="flex items-center gap-1.5 label-text text-xs font-semibold uppercase tracking-wide text-[#4f5d58]">
                <Film className="h-3.5 w-3.5 text-[#c25e3a]" />
                Scene-by-Scene Visual Instructions
              </span>
            </label>
            <textarea
              id="script-visuals"
              rows={4}
              className="studio-textarea bg-[#f9f7f2] font-mono text-xs leading-relaxed"
              placeholder="Scene 1 (0-5s): Close-up hook...&#10;Scene 2 (5-25s): B-roll + on-screen callout..."
              value={visualInstructions}
              onChange={(e) => setVisualInstructions(e.target.value)}
            />
          </div>

          <div className="flex justify-end border-t border-[#ece7dc] pt-4">
            <button type="submit" className="btn btn-primary rounded-xl" disabled={saving}>
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : activeScript ? "Update Script" : "Save Script"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
