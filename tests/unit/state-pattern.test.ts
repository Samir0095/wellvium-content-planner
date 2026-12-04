import { describe, expect, it } from "vitest";
import {
  ContentStateContext,
  IdeaState,
  InvalidStateTransitionError,
  PublishedState,
  ReadyForPublishingState,
  ScriptedState,
} from "@/patterns/state";

describe("State Pattern — Content Production Lifecycle", () => {
  it("TC-15: transitions linearly through IDEA -> SCRIPTED -> READY_FOR_PUBLISHING -> PUBLISHED", () => {
    const context = new ContentStateContext("IDEA");
    expect(context.getStatus()).toBe("IDEA");
    expect(context.getAllowedTransitions()).toEqual(["SCRIPTED"]);

    expect(context.transitionTo("SCRIPTED")).toBe("SCRIPTED");
    expect(context.getAllowedTransitions()).toEqual(["READY_FOR_PUBLISHING"]);

    expect(context.transitionTo("READY_FOR_PUBLISHING")).toBe("READY_FOR_PUBLISHING");
    expect(context.getAllowedTransitions()).toEqual(["PUBLISHED"]);

    expect(context.transitionTo("PUBLISHED")).toBe("PUBLISHED");
    expect(context.getAllowedTransitions()).toEqual([]);
  });

  it("TC-16: rejects invalid forward skip IDEA -> PUBLISHED and IDEA -> READY_FOR_PUBLISHING", () => {
    const context = new ContentStateContext("IDEA");
    expect(context.canTransitionTo("PUBLISHED")).toBe(false);
    expect(() => context.transitionTo("PUBLISHED")).toThrow(InvalidStateTransitionError);
    expect(context.getStatus()).toBe("IDEA");

    expect(() => context.transitionTo("READY_FOR_PUBLISHING")).toThrow(
      InvalidStateTransitionError
    );
    expect(context.getStatus()).toBe("IDEA");
  });

  it("TC-17: rejects backward transition from PUBLISHED -> SCRIPTED or IDEA", () => {
    const context = new ContentStateContext("PUBLISHED");
    expect(() => context.transitionTo("SCRIPTED")).toThrow(InvalidStateTransitionError);
    expect(() => context.transitionTo("IDEA")).toThrow(InvalidStateTransitionError);
    expect(() => context.transitionTo("READY_FOR_PUBLISHING")).toThrow(
      InvalidStateTransitionError
    );
    expect(context.getStatus()).toBe("PUBLISHED");
  });

  it("rejects self-transitions and unknown initial statuses (white-box branch checks)", () => {
    const scripted = new ContentStateContext("SCRIPTED");
    expect(() => scripted.transitionTo("SCRIPTED")).toThrow(InvalidStateTransitionError);
    expect(() => scripted.transitionTo("IDEA")).toThrow(InvalidStateTransitionError);

    const ready = new ContentStateContext("READY_FOR_PUBLISHING");
    expect(() => ready.transitionTo("SCRIPTED")).toThrow(InvalidStateTransitionError);

    expect(() => new ContentStateContext("UNKNOWN" as never)).toThrow(
      "Unsupported content status"
    );

    expect(new IdeaState().status).toBe("IDEA");
    expect(new ScriptedState().status).toBe("SCRIPTED");
    expect(new ReadyForPublishingState().status).toBe("READY_FOR_PUBLISHING");
    expect(new PublishedState().status).toBe("PUBLISHED");
  });
});
