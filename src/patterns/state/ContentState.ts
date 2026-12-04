import type { ContentStatus } from "@/lib/constants";
import type { ContentStateContext } from "./ContentStateContext";
import { InvalidStateTransitionError } from "./InvalidStateTransitionError";

/**
 * Abstract State abstraction for the content production lifecycle.
 * Concrete states encapsulate valid transitions and reject invalid ones.
 */
export abstract class ContentState {
  public abstract readonly status: ContentStatus;

  public abstract getAllowedTransitions(): ContentStatus[];

  protected abstract buildNextState(target: ContentStatus): ContentState;

  public canTransitionTo(target: ContentStatus): boolean {
    return this.getAllowedTransitions().includes(target);
  }

  public transitionTo(context: ContentStateContext, target: ContentStatus): ContentState {
    if (target === this.status) {
      throw new InvalidStateTransitionError(
        this.status,
        target,
        `Content is already in ${this.status} state.`
      );
    }

    if (!this.canTransitionTo(target)) {
      const allowed = this.getAllowedTransitions();
      const allowedText = allowed.length > 0 ? allowed.join(", ") : "none (terminal state)";
      throw new InvalidStateTransitionError(
        this.status,
        target,
        `Allowed transitions from ${this.status}: ${allowedText}.`
      );
    }

    const nextState = this.buildNextState(target);
    context.setState(nextState);
    return nextState;
  }
}
