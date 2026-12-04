import { DEFAULT_WPM } from "@/lib/constants";
import { ValidationError } from "@/lib/errors";

/**
 * Counts words in narration text safely across arbitrary whitespace.
 */
export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

/**
 * Estimates narration duration in seconds from word count and WPM assumption.
 */
export function estimateDurationSeconds(wordCount: number, wpm = DEFAULT_WPM): number {
  if (!Number.isFinite(wpm) || wpm <= 0) {
    throw new ValidationError("Words per minute (WPM) must be greater than zero.");
  }
  if (wordCount <= 0) {
    return 0;
  }
  return Math.round((wordCount / wpm) * 60);
}

/**
 * Formats seconds as mm:ss.
 */
export function formatDuration(seconds: number): string {
  const safeSeconds = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function computeScriptMetrics(content: string, wpm = DEFAULT_WPM): {
  wordCount: number;
  estimatedDurationSeconds: number;
  estimatedDurationFormatted: string;
} {
  const wordCount = countWords(content);
  const estimatedDurationSeconds = estimateDurationSeconds(wordCount, wpm);
  return {
    wordCount,
    estimatedDurationSeconds,
    estimatedDurationFormatted: formatDuration(estimatedDurationSeconds),
  };
}
