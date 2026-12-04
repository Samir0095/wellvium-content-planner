import type { ContentStatus } from "@/lib/constants";
import { ContentState } from "../ContentState";
import { InvalidStateTransitionError } from "../InvalidStateTransitionError";

/**
 * Terminal production state. Cannot transition backward to earlier states.
 */
export class PublishedState extends ContentState {
  public readonly status: ContentStatus = "PUBLISHED";

  public getAllowedTransitions(): ContentStatus[] {
    return [];
  }

  protected buildNextState(target: ContentStatus): ContentState {
    throw new InvalidStateTransitionError(
      this.status,
      target,
      "Published content cannot revert to an earlier lifecycle state."
    );
  }
}
