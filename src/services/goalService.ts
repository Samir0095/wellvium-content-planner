import { NotFoundError } from "@/lib/errors";
import { goalModel } from "@/models/goalModel";
import { parsePositiveIntId, validateGoalInput } from "@/models/validators";
import { contentEventSubject } from "@/patterns/observer";
import type {
  PillarBalanceDTO,
  PublishingGoalDTO,
  PublishingGoalWithProgressDTO,
} from "@/types/domain";

export interface GoalsOverviewDTO {
  goals: PublishingGoalWithProgressDTO[];
  pillarBalance: PillarBalanceDTO[];
}

export const goalService = {
  async getGoalsOverview(): Promise<GoalsOverviewDTO> {
    const [goals, pillarBalance] = await Promise.all([
      goalModel.findAll(),
      goalModel.getPillarCounts(),
    ]);

    const enriched: PublishingGoalWithProgressDTO[] = [];
    for (const goal of goals) {
      const currentCount = await goalModel.countMatchingPublished(goal);
      const progressPercentage = Math.min(
        100,
        Math.round((currentCount / goal.targetCount) * 100)
      );
      const isAchieved = currentCount >= goal.targetCount;

      if (isAchieved) {
        await contentEventSubject.notify({
          type: "GOAL_ACHIEVED",
          goalId: goal.id,
          goalTitle: goal.title,
          targetCount: goal.targetCount,
          currentCount,
        });
      }

      enriched.push({
        ...goal,
        currentCount,
        progressPercentage,
        isAchieved,
      });
    }

    return { goals: enriched, pillarBalance };
  },

  async createGoal(payload: Record<string, unknown>): Promise<PublishingGoalDTO> {
    const valid = validateGoalInput(payload);
    return goalModel.create(valid);
  },

  async updateGoal(
    rawId: string | number,
    payload: Record<string, unknown>
  ): Promise<PublishingGoalDTO> {
    const id = parsePositiveIntId(rawId, "goalId");
    const existing = await goalModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Publishing goal #${id} not found.`);
    }
    const valid = validateGoalInput(payload);
    return goalModel.update(id, valid);
  },

  async deleteGoal(rawId: string | number): Promise<void> {
    const id = parsePositiveIntId(rawId, "goalId");
    const existing = await goalModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Publishing goal #${id} not found.`);
    }
    await goalModel.deleteById(id);
  },
};
