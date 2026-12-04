import {
  CONTENT_STATUSES,
  DEFAULT_WPM,
  PLATFORMS,
  PRIORITIES,
  PUBLICATION_STATUSES,
  WELLVIUM_CATEGORIES,
  type ContentCategory,
  type ContentStatus,
  type Platform,
  type Priority,
  type PublicationStatus,
} from "@/lib/constants";
import { ValidationError } from "@/lib/errors";

export function parsePositiveIntId(raw: string | number, fieldName = "id"): number {
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new ValidationError(`Invalid ${fieldName}: must be a positive integer.`);
  }
  return num;
}

export function parseDateInput(raw: unknown, fieldName: string): Date {
  if (raw instanceof Date) {
    if (Number.isNaN(raw.getTime())) {
      throw new ValidationError(`Invalid ${fieldName} date.`);
    }
    return raw;
  }
  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new ValidationError(`${fieldName} is required.`);
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError(`Invalid ${fieldName} date.`);
  }
  return parsed;
}

export function parseNonNegativeInt(raw: unknown, fieldName: string): number {
  const num = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isInteger(num) || num < 0) {
    throw new ValidationError(`${fieldName} must be a non-negative integer.`);
  }
  return num;
}

export function validateCreateIdeaInput(body: Record<string, unknown>): {
  title: string;
  description: string;
  category: ContentCategory;
  priority: Priority;
} {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    throw new ValidationError("Title is required.");
  }
  if (title.length > 200) {
    throw new ValidationError("Title must be 200 characters or fewer.");
  }

  const description = typeof body.description === "string" ? body.description.trim() : "";

  const category = body.category as ContentCategory;
  if (!WELLVIUM_CATEGORIES.includes(category)) {
    throw new ValidationError(
      `Invalid category. Must be one of: ${WELLVIUM_CATEGORIES.join(", ")}.`
    );
  }

  const priority = body.priority as Priority;
  if (!PRIORITIES.includes(priority)) {
    throw new ValidationError(
      `Invalid priority. Must be one of: ${PRIORITIES.join(", ")}.`
    );
  }

  return { title, description, category, priority };
}

export function validateUpdateIdeaInput(body: Record<string, unknown>): {
  title?: string;
  description?: string;
  category?: ContentCategory;
  priority?: Priority;
} {
  const update: {
    title?: string;
    description?: string;
    category?: ContentCategory;
    priority?: Priority;
  } = {};

  if (body.title !== undefined) {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (!title) {
      throw new ValidationError("Title cannot be empty.");
    }
    if (title.length > 200) {
      throw new ValidationError("Title must be 200 characters or fewer.");
    }
    update.title = title;
  }

  if (body.description !== undefined) {
    update.description = typeof body.description === "string" ? body.description.trim() : "";
  }

  if (body.category !== undefined) {
    const category = body.category as ContentCategory;
    if (!WELLVIUM_CATEGORIES.includes(category)) {
      throw new ValidationError(`Invalid category.`);
    }
    update.category = category;
  }

  if (body.priority !== undefined) {
    const priority = body.priority as Priority;
    if (!PRIORITIES.includes(priority)) {
      throw new ValidationError(`Invalid priority.`);
    }
    update.priority = priority;
  }

  if (Object.keys(update).length === 0) {
    throw new ValidationError("No valid fields provided for update.");
  }

  return update;
}

export function validateContentStatus(raw: unknown): ContentStatus {
  if (typeof raw !== "string" || !CONTENT_STATUSES.includes(raw as ContentStatus)) {
    throw new ValidationError(
      `Invalid status. Must be one of: ${CONTENT_STATUSES.join(", ")}.`
    );
  }
  return raw as ContentStatus;
}

export function validateScriptInput(
  body: Record<string, unknown>,
  requireIdeaId: boolean
): {
  contentIdeaId?: number;
  videoTitle: string;
  content: string;
  visualInstructions: string;
  wpmAssumption: number;
} {
  let contentIdeaId: number | undefined;
  if (requireIdeaId || body.contentIdeaId !== undefined) {
    contentIdeaId = parsePositiveIntId(body.contentIdeaId as string | number, "contentIdeaId");
  }

  const videoTitle = typeof body.videoTitle === "string" ? body.videoTitle.trim() : "";
  if (!videoTitle) {
    throw new ValidationError("Video title is required.");
  }

  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (!content) {
    throw new ValidationError("Script narration content is required.");
  }

  const visualInstructions =
    typeof body.visualInstructions === "string" ? body.visualInstructions.trim() : "";

  let wpmAssumption = DEFAULT_WPM;
  if (body.wpmAssumption !== undefined) {
    const wpm = Number(body.wpmAssumption);
    if (!Number.isInteger(wpm) || wpm <= 0 || wpm > 500) {
      throw new ValidationError("WPM assumption must be an integer between 1 and 500.");
    }
    wpmAssumption = wpm;
  }

  return { contentIdeaId, videoTitle, content, visualInstructions, wpmAssumption };
}

export function validateSchedulePublicationsInput(body: Record<string, unknown>): {
  contentIdeaId: number;
  platforms: Platform[];
  scheduledAt: Date;
} {
  const contentIdeaId = parsePositiveIntId(
    body.contentIdeaId as string | number,
    "contentIdeaId"
  );

  if (!Array.isArray(body.platforms) || body.platforms.length === 0) {
    throw new ValidationError("Select at least one publishing platform.");
  }

  const uniquePlatforms = Array.from(new Set(body.platforms));
  for (const p of uniquePlatforms) {
    if (typeof p !== "string" || !PLATFORMS.includes(p as Platform)) {
      throw new ValidationError(`Unsupported platform: ${String(p)}.`);
    }
  }

  const scheduledAt = parseDateInput(body.scheduledAt, "scheduledAt");

  return {
    contentIdeaId,
    platforms: uniquePlatforms as Platform[],
    scheduledAt,
  };
}

export function validatePublishedUrl(raw: unknown): string {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    throw new ValidationError("Published video URL is required.");
  }
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError("Invalid published URL format.");
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new ValidationError("Published URL must start with http:// or https://.");
  }
  return trimmed;
}

export function validateUpdatePublicationInput(body: Record<string, unknown>): {
  scheduledAt?: Date;
  platform?: Platform;
  status?: PublicationStatus;
  publishedAt?: Date;
  publishedUrl?: string;
} {
  const update: {
    scheduledAt?: Date;
    platform?: Platform;
    status?: PublicationStatus;
    publishedAt?: Date;
    publishedUrl?: string;
  } = {};

  if (body.scheduledAt !== undefined) {
    update.scheduledAt = parseDateInput(body.scheduledAt, "scheduledAt");
  }

  if (body.platform !== undefined) {
    if (typeof body.platform !== "string" || !PLATFORMS.includes(body.platform as Platform)) {
      throw new ValidationError(`Unsupported platform: ${String(body.platform)}.`);
    }
    update.platform = body.platform as Platform;
  }

  if (body.status !== undefined) {
    if (
      typeof body.status !== "string" ||
      !PUBLICATION_STATUSES.includes(body.status as PublicationStatus)
    ) {
      throw new ValidationError("Invalid publication status.");
    }
    update.status = body.status as PublicationStatus;
  }

  if (update.status === "PUBLISHED") {
    update.publishedUrl = validatePublishedUrl(body.publishedUrl);
    update.publishedAt = body.publishedAt
      ? parseDateInput(body.publishedAt, "publishedAt")
      : new Date();
  } else if (body.publishedUrl !== undefined && body.publishedUrl !== null && body.publishedUrl !== "") {
    update.publishedUrl = validatePublishedUrl(body.publishedUrl);
  }

  if (Object.keys(update).length === 0) {
    throw new ValidationError("No valid publication fields provided.");
  }

  return update;
}

export function validatePerformanceMetricInput(body: Record<string, unknown>): {
  publicationId: number;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  recordedAt: Date;
} {
  const publicationId = parsePositiveIntId(
    body.publicationId as string | number,
    "publicationId"
  );
  const views = parseNonNegativeInt(body.views, "views");
  const likes = parseNonNegativeInt(body.likes, "likes");
  const comments = parseNonNegativeInt(body.comments, "comments");
  const shares = parseNonNegativeInt(body.shares, "shares");
  const recordedAt = body.recordedAt
    ? parseDateInput(body.recordedAt, "recordedAt")
    : new Date();

  return { publicationId, views, likes, comments, shares, recordedAt };
}

export function validateGoalInput(body: Record<string, unknown>): {
  title: string;
  category: ContentCategory | "ALL";
  platform: Platform | "ALL";
  targetCount: number;
  periodStart: Date;
  periodEnd: Date;
  notes: string;
} {
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    throw new ValidationError("Goal title is required.");
  }
  if (title.length > 200) {
    throw new ValidationError("Goal title must be 200 characters or fewer.");
  }

  const rawCategory = (body.category ?? "ALL") as string;
  if (rawCategory !== "ALL" && !WELLVIUM_CATEGORIES.includes(rawCategory as ContentCategory)) {
    throw new ValidationError("Invalid goal category filter.");
  }

  const rawPlatform = (body.platform ?? "ALL") as string;
  if (rawPlatform !== "ALL" && !PLATFORMS.includes(rawPlatform as Platform)) {
    throw new ValidationError("Invalid goal platform filter.");
  }

  const targetCount = Number(body.targetCount);
  if (!Number.isInteger(targetCount) || targetCount <= 0) {
    throw new ValidationError("Target count must be a positive integer.");
  }

  const periodStart = parseDateInput(body.periodStart, "periodStart");
  let periodEnd = parseDateInput(body.periodEnd, "periodEnd");
  if (typeof body.periodEnd === "string" && body.periodEnd.length <= 10) {
    periodEnd = new Date(`${body.periodEnd}T23:59:59.999Z`);
  }

  if (periodStart > periodEnd) {
    throw new ValidationError("Goal start date cannot be after end date.");
  }

  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  return {
    title,
    category: rawCategory as ContentCategory | "ALL",
    platform: rawPlatform as Platform | "ALL",
    targetCount,
    periodStart,
    periodEnd,
    notes,
  };
}
