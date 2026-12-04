import { STATUS_LABELS, type ContentStatus, type Priority, type PublicationStatus } from "@/lib/constants";

const STATUS_CLASSES: Record<ContentStatus, string> = {
  IDEA: "badge badge-ghost border-slate-300 text-slate-700",
  SCRIPTED: "badge badge-info text-white",
  READY_FOR_PUBLISHING: "badge badge-warning text-slate-900",
  PUBLISHED: "badge badge-success text-white",
};

const PRIORITY_CLASSES: Record<Priority, string> = {
  LOW: "badge badge-outline text-slate-600",
  MEDIUM: "badge badge-warning badge-outline",
  HIGH: "badge badge-error badge-outline",
};

const PUB_STATUS_CLASSES: Record<PublicationStatus, string> = {
  SCHEDULED: "badge badge-warning text-slate-900",
  PUBLISHED: "badge badge-success text-white",
};

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  return <span className={STATUS_CLASSES[status]}>{STATUS_LABELS[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return <span className={PRIORITY_CLASSES[priority]}>{priority}</span>;
}

export function PublicationStatusBadge({ status }: { status: PublicationStatus }) {
  return (
    <span className={PUB_STATUS_CLASSES[status]}>
      {status === "PUBLISHED" ? "Published" : "Scheduled"}
    </span>
  );
}
