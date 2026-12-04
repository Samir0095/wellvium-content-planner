export const WELLVIUM_CATEGORIES = [
  "Brain Health & Psychology",
  "Human Body & Health Facts",
  "Sleep & Recovery",
  "Nutrition & Fitness",
  "Healthy Habits & Lifestyle",
] as const;

export type ContentCategory = (typeof WELLVIUM_CATEGORIES)[number];

export const PRIORITIES = ["LOW", "MEDIUM", "HIGH"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const CONTENT_STATUSES = [
  "IDEA",
  "SCRIPTED",
  "READY_FOR_PUBLISHING",
  "PUBLISHED",
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];

export const PLATFORMS = [
  "YouTube Shorts",
  "Facebook Reels",
  "Instagram Reels",
  "TikTok",
] as const;
export type Platform = (typeof PLATFORMS)[number];

export const PUBLICATION_STATUSES = ["SCHEDULED", "PUBLISHED"] as const;
export type PublicationStatus = (typeof PUBLICATION_STATUSES)[number];

export const DEFAULT_WPM = 140;
export const DEADLINE_REMINDER_HOURS = 48;

export const STATUS_LABELS: Record<ContentStatus, string> = {
  IDEA: "Idea",
  SCRIPTED: "Scripted",
  READY_FOR_PUBLISHING: "Ready for Publishing",
  PUBLISHED: "Published",
};
