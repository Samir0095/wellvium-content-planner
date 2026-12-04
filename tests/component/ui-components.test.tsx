import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MetricsModal } from "@/components/analytics/MetricsModal";
import { DeleteConfirmModal } from "@/components/ideas/DeleteConfirmModal";
import { IdeaFormModal } from "@/components/ideas/IdeaFormModal";
import { ScriptWorkspace } from "@/components/scripts/ScriptWorkspace";
import type { ContentIdeaDTO, PublicationDTO } from "@/types/domain";

const sampleIdea: ContentIdeaDTO = {
  id: 1,
  title: "Morning Light Reset",
  description: "Outdoor exposure benefits",
  category: "Sleep & Recovery",
  priority: "HIGH",
  status: "IDEA",
  allowedNextStatuses: ["SCRIPTED"],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Component Tests — React Testing Library", () => {
  it("validates empty title and submits valid IdeaFormModal input", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(async () => {});

    render(
      <IdeaFormModal
        open={true}
        editingIdea={null}
        submitting={false}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );

    await user.click(screen.getByRole("button", { name: "Create Idea" }));
    expect(screen.getByText("Title is required.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Title/i), "Deep Breathing Benefits");
    await user.click(screen.getByRole("button", { name: "Create Idea" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("requires explicit confirmation in DeleteConfirmModal", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn(async () => {});
    const onCancel = vi.fn();

    render(
      <DeleteConfirmModal
        idea={sampleIdea}
        deleting={false}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText(/Morning Light Reset/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirm Delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("TC-06: updates live word count and WPM estimated duration in ScriptWorkspace", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn(async () => {});

    render(
      <ScriptWorkspace
        ideas={[sampleIdea]}
        scripts={[]}
        onSave={onSave}
        saving={false}
      />
    );

    const wpmInput = screen.getByLabelText(/Speaking Pace/i);
    await user.clear(wpmInput);
    await user.type(wpmInput, "120");

    const narration = screen.getByLabelText(/Video Narration/i);
    await user.type(narration, "one two three four five six");

    expect(screen.getByTestId("script-word-count")).toHaveTextContent("6 words");
    expect(screen.getByTestId("script-duration")).toHaveTextContent("00:03 (3s)");
  });

  it("previews live engagement rate inside MetricsModal", async () => {
    const user = userEvent.setup();
    const pub: PublicationDTO = {
      id: 10,
      contentIdeaId: 1,
      ideaTitle: "Morning Light Reset",
      platform: "YouTube Shorts",
      scheduledAt: new Date().toISOString(),
      publishedAt: new Date().toISOString(),
      publishedUrl: "https://youtube.com/shorts/demo",
      status: "PUBLISHED",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    render(
      <MetricsModal
        open={true}
        publishedItems={[pub]}
        submitting={false}
        onClose={vi.fn()}
        onSubmit={vi.fn(async () => {})}
      />
    );

    const viewsInput = screen.getByLabelText(/Views/i);
    const likesInput = screen.getByLabelText(/Likes/i);

    await user.clear(viewsInput);
    await user.type(viewsInput, "500");
    await user.clear(likesInput);
    await user.type(likesInput, "50");

    expect(screen.getByText("10.00%")).toBeInTheDocument();
  });
});
