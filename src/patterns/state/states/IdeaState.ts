import type { ContentStatus } from "@/lib/constants";
import { ContentState } from "../ContentState";
import { InvalidStateTransitionError } from "../InvalidStateTransitionError";
import { ScriptedState } from "./ScriptedState";

/**
 * Initial production state. Only transitions to SCRIPTED.
 */
export class IdeaState extends ContentState {
  public readonly status: ContentStatus = "IDEA";

  public getAllowedTransitions(): ContentStatus[] {
    return ["SCRIPTED"];
  }

  protected buildNextState(target: ContentStatus): ContentState {
    if (target === "SCRIPTED") {
      return new ScriptedState();
    }
    throw new InvalidStateTransitionError(this.status, target);
  }
}
