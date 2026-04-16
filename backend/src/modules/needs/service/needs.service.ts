import { NeedsRepository, ListNeedsOptions, NeedWithRelations } from "../repository/needs.repository";
import { eventBus } from "../../../common/events/event-bus";

export class NeedsService {
  constructor(private repo: NeedsRepository) {}

  listNeeds(opts: ListNeedsOptions) { return this.repo.findAll(opts); }

  async getNeedById(id: string) {
    const n = await this.repo.findById(id);
    if (!n) throw Object.assign(new Error("Need not found"), { status: 404 });
    return n;
  }

  async getStats() {
    const { total, completed } = await this.repo.getStats();
    return { total, completed, pending: total - completed, completionPercentage: total === 0 ? 0 : Math.round((completed / total) * 100) };
  }

  async createNeed(title: string, createdById: string): Promise<NeedWithRelations> {
    const need = await this.repo.create({ title: title.trim(), createdById });
    eventBus.emit("NEED_CREATED", { needId: need.id, title: need.title, createdById });
    return need;
  }

  async completeNeed(needId: string, completedById: string): Promise<NeedWithRelations> {
    const need = await this.repo.findById(needId);
    if (!need) throw Object.assign(new Error("Need not found"), { status: 404 });
    if (need.completion) throw Object.assign(new Error("Need already completed"), { status: 409 });
    const updated = await this.repo.createCompletion(needId, completedById);
    eventBus.emit("NEED_COMPLETED", { needId, title: need.title, completedById });
    return updated;
  }

  async undoCompletion(needId: string, undonById: string): Promise<NeedWithRelations> {
    const need = await this.repo.findById(needId);
    if (!need) throw Object.assign(new Error("Need not found"), { status: 404 });
    if (!need.completion) throw Object.assign(new Error("Need is not completed"), { status: 409 });
    const updated = await this.repo.deleteCompletion(needId);
    eventBus.emit("NEED_COMPLETION_UNDONE", { needId, title: need.title, undonById });
    return updated;
  }
}
