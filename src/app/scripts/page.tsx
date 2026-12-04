"use client";

import { useCallback, useEffect, useState } from "react";
import { FeedbackBanner } from "@/components/layout/FeedbackBanner";
import { ScriptWorkspace } from "@/components/scripts/ScriptWorkspace";
import type { ContentIdeaDTO, ScriptDTO } from "@/types/domain";

export default function ScriptsPage() {
  const [ideas, setIdeas] = useState<ContentIdeaDTO[]>([]);
  const [scripts, setScripts] = useState<ScriptDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ideasRes, scriptsRes] = await Promise.all([
        fetch("/api/ideas"),
        fetch("/api/scripts"),
      ]);
      const ideasData = await ideasRes.json();
      const scriptsData = await scriptsRes.json();
      if (!ideasRes.ok) throw new Error(ideasData.error ?? "Failed to load ideas.");
      if (!scriptsRes.ok) throw new Error(scriptsData.error ?? "Failed to load scripts.");

      setIdeas(ideasData.ideas);
      setScripts(scriptsData.scripts);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to load script workspace.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (input: {
    scriptId?: number;
    contentIdeaId: number;
    videoTitle: string;
    content: string;
    visualInstructions: string;
    wpmAssumption: number;
  }) => {
    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const url = input.scriptId ? `/api/scripts/${input.scriptId}` : "/api/scripts";
      const method = input.scriptId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contentIdeaId: input.contentIdeaId,
          videoTitle: input.videoTitle,
          content: input.content,
          visualInstructions: input.visualInstructions,
          wpmAssumption: input.wpmAssumption,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Failed to save script.");
      }

      setSuccessMsg(
        input.scriptId
          ? "Script updated successfully."
          : "Script created and linked idea updated."
      );
      await loadData();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save script.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0f5c4d]">
          Module 02 · Teleprompter &amp; Visual Cues
        </p>
        <h1 className="mt-1 font-editorial text-3xl font-semibold tracking-tight text-[#12211d]">
          Script Management
        </h1>
        <p className="mt-1 text-sm text-[#5f6b67]">
          Write narration, plan scene-by-scene visuals, and estimate duration from your speaking pace.
        </p>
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
          Loading scripts...
        </div>
      ) : (
        <ScriptWorkspace
          ideas={ideas}
          scripts={scripts}
          onSave={handleSave}
          saving={saving}
        />
      )}
    </div>
  );
}
