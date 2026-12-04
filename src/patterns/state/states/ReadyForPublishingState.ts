import type { ContentStatus } from "@/lib/constants";
import { ContentState } from "../ContentState";
import { InvalidStateTransitionError } from "../InvalidStateTransitionError";
import { PublishedState } from "./PublishedState";

/**
 * Ready-for-publishing state. Only transitions to PUBLISHED.
 */
export class ReadyForPublishingState extends ContentState {
  public readonly status: ContentStatus = "READY_FOR_PUBLISHING";

  public getAllowedTransitions(): ContentStatus[] {
    return ["PUBLISHED"];
  }

  protected buildNextState(target: ContentStatus): ContentState {
    if (target === "PUBLISHED") {
      return new PublishedState();
    }
    throw new InvalidStateTransitionError(this.status, target);
  }
}
