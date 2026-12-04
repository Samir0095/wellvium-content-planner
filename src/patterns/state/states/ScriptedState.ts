import type { ContentStatus } from "@/lib/constants";
import { ContentState } from "../ContentState";
import { InvalidStateTransitionError } from "../InvalidStateTransitionError";
import { ReadyForPublishingState } from "./ReadyForPublishingState";

/**
 * Scripted state. Only transitions to READY_FOR_PUBLISHING.
 */
export class ScriptedState extends ContentState {
  public readonly status: ContentStatus = "SCRIPTED";

  public getAllowedTransitions(): ContentStatus[] {
    return ["READY_FOR_PUBLISHING"];
  }

  protected buildNextState(target: ContentStatus): ContentState {
    if (target === "READY_FOR_PUBLISHING") {
      return new ReadyForPublishingState();
    }
    throw new InvalidStateTransitionError(this.status, target);
  }
}
