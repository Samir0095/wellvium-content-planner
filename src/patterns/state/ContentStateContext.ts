import type { ContentStatus } from "@/lib/constants";
import { ValidationError } from "@/lib/errors";
import { ContentState } from "./ContentState";
import { IdeaState } from "./states/IdeaState";
import { ScriptedState } from "./states/ScriptedState";
import { ReadyForPublishingState } from "./states/ReadyForPublishingState";
import { PublishedState } from "./states/PublishedState";

const STATE_FACTORY: Record<ContentStatus, () => ContentState> = {
  IDEA: () => new IdeaState(),
  SCRIPTED: () => new ScriptedState(),
  READY_FOR_PUBLISHING: () => new ReadyForPublishingState(),
  PUBLISHED: () => new PublishedState(),
};

/**
 * Context holding the active ContentState and delegating lifecycle behavior.
 */
export class ContentStateContext {
  private currentState: ContentState;

  constructor(initialStatus: ContentStatus) {
    const factory = STATE_FACTORY[initialStatus];
    if (!factory) {
      throw new ValidationError(`Unsupported content status: ${String(initialStatus)}`);
    }
    this.currentState = factory();
  }

  public setState(nextState: ContentState): void {
    this.currentState = nextState;
  }

  public getStatus(): ContentStatus {
    return this.currentState.status;
  }

  public getAllowedTransitions(): ContentStatus[] {
    return this.currentState.getAllowedTransitions();
  }

  public canTransitionTo(target: ContentStatus): boolean {
    return this.currentState.canTransitionTo(target);
  }

  public transitionTo(target: ContentStatus): ContentStatus {
    this.currentState.transitionTo(this, target);
    return this.currentState.status;
  }
}
