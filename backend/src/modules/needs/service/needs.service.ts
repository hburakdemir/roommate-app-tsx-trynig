import {
  NeedsRepository,
  NeedWithRelations,
  ListNeedsOptions,
} from "../repository/needs.repository";
import { eventBus } from "../../../common/events/event-bus";

export interface CreateNeedDto {
  title: string;
}

export interface NeedsStats {
  total: number;
  completed: number;
  pending: number;
  completionPercentage: number;
}

export class NeedsService {
  constructor(private readonly needsRepo: NeedsRepository) {}

  // ── Queries ─────────────────────────────────────────────────────────────

  async listNeeds(opts: ListNeedsOptions): Promise<NeedWithRelations[]> {
    return this.needsRepo.findAll(opts);
  }

  async getNeedById(id: string): Promise<NeedWithRelations> {
    const need = await this.needsRepo.findById(id);
    if (!need) throw new Error("Need not found");
    return need;
  }

  async getStats(): Promise<NeedsStats> {
    const { total, completed } = await this.needsRepo.getStats();
    const pending = total - completed;
    const completionPercentage =
      total === 0 ? 0 : Math.round((completed / total) * 100);

    return { total, completed, pending, completionPercentage };
  }

  // ── Commands ────────────────────────────────────────────────────────────

  async createNeed(
    dto: CreateNeedDto,
    createdById: string
  ): Promise<NeedWithRelations> {
    const need = await this.needsRepo.create({
      title: dto.title.trim(),
      createdById,
    });

    // Emit — the activity listener handles persistence
    eventBus.emit("NEED_CREATED", {
      needId: need.id,
      title: need.title,
      createdById,
    });

    return need;
  }

  async completeNeed(
    needId: string,
    completedById: string
  ): Promise<NeedWithRelations> {
    const need = await this.needsRepo.findById(needId);
    if (!need) throw new Error("Need not found");

    // Business rule: a need can only be completed once
    if (need.completion) {
      throw new Error("This need has already been completed");
    }

    const updated = await this.needsRepo.createCompletion(needId, completedById);

    eventBus.emit("NEED_COMPLETED", {
      needId,
      title: need.title,
      completedById,
    });

    return updated;
  }

  async undoCompletion(
    needId: string,
    requestedById: string
  ): Promise<NeedWithRelations> {
    const need = await this.needsRepo.findById(needId);
    if (!need) throw new Error("Need not found");

    if (!need.completion) {
      throw new Error("This need is not completed");
    }

    const updated = await this.needsRepo.deleteCompletion(needId);

    eventBus.emit("NEED_COMPLETION_UNDONE", {
      needId,
      title: need.title,
      undonById: requestedById,
    });

    return updated;
  }
}
