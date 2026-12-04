"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

export function FeedbackBanner({
  type,
  message,
  onDismiss,
}: {
  type: "success" | "error";
  message: string | null;
  onDismiss?: () => void;
}) {
  if (!message) return null;

  const isSuccess = type === "success";
  return (
    <div
      role="alert"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 shadow-sm ${
        isSuccess
          ? "border-emerald-200 bg-emerald-50/90 text-emerald-950"
          : "border-[#e8bfb0] bg-[#fdf2ee] text-[#7c2d12]"
      }`}
    >
      <div className="flex items-center gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
        ) : (
          <AlertCircle className="h-5 w-5 shrink-0 text-[#c25e3a]" />
        )}
        <span className="text-sm font-medium">{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="btn btn-ghost btn-xs"
          aria-label="Dismiss message"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
