import { AppError } from "@/lib/errors";
import type { ContentStatus } from "@/lib/constants";

/**
 * Thrown when an invalid content lifecycle state transition is requested.
 */
export class InvalidStateTransitionError extends AppError {
  public readonly fromStatus: ContentStatus;
  public readonly toStatus: ContentStatus;

  constructor(fromStatus: ContentStatus, toStatus: ContentStatus, reason?: string) {
    const baseMessage = `Invalid state transition from ${fromStatus} to ${toStatus}.`;
    super(reason ? `${baseMessage} ${reason}` : baseMessage, 400);
    this.fromStatus = fromStatus;
    this.toStatus = toStatus;
  }
}
