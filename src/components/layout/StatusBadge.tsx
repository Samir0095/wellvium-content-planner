import {
  STATUS_LABELS,
  type ContentCategory,
  type ContentStatus,
  type Platform,
  type Priority,
  type PublicationStatus,
} from "@/lib/constants";

const STATUS_CLASSES: Record<ContentStatus, string> = {
  IDEA: "border border-[#d8d1c2] bg-[#f4f1ea] text-[#4b5652]",
  SCRIPTED: "border border-sky-200 bg-sky-50 text-sky-800",
  READY_FOR_PUBLISHING: "border border-amber-200 bg-amber-50 text-amber-800",
  PUBLISHED: "border border-emerald-200 bg-emerald-50 text-emerald-800",
};

const PRIORITY_CLASSES: Record<Priority, string> = {
  LOW: "border border-slate-200 bg-slate-50 text-slate-600",
  MEDIUM: "border border-amber-200 bg-amber-50/70 text-amber-800",
  HIGH: "border border-[#e8bfb0] bg-[#fdf2ee] text-[#a84c2b]",
};

const PUB_STATUS_CLASSES: Record<PublicationStatus, string> = {
  SCHEDULED: "border border-amber-200 bg-amber-50 text-amber-800",
  PUBLISHED: "border border-emerald-200 bg-emerald-50 text-emerald-800",
};

export const PLATFORM_STYLES: Record<Platform, string> = {
  "YouTube Shorts": "border border-rose-200 bg-rose-50 text-rose-800",
  "Instagram Reels": "border border-fuchsia-200 bg-fuchsia-50 text-fuchsia-800",
  TikTok: "border border-slate-300 bg-slate-900 text-white",
  "Facebook Reels": "border border-blue-200 bg-blue-50 text-blue-800",
};

export const PILLAR_ACCENTS: Record<ContentCategory, string> = {
  "Brain Health & Psychology": "bg-[#0f5c4d]",
  "Human Body & Health Facts": "bg-[#c25e3a]",
  "Sleep & Recovery": "bg-[#335c81]",
  "Nutrition & Fitness": "bg-[#3e7b47]",
  "Healthy Habits & Lifestyle": "bg-[#b7791f]",
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight ${STATUS_CLASSES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider ${PRIORITY_CLASSES[priority]}`}
    >
      {priority}
    </span>
  );
}

export function PublicationStatusBadge({ status }: { status: PublicationStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${PUB_STATUS_CLASSES[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status === "PUBLISHED" ? "Published" : "Scheduled"}
    </span>
  );
}

export function PlatformPill({ platform }: { platform: Platform }) {
  return (
    <span
      className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-semibold ${PLATFORM_STYLES[platform]}`}
    >
      {platform}
    </span>
  );
}
