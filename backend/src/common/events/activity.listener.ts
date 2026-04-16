import { eventBus } from "./event-bus";
import { ActivityRepository } from "../../modules/activity/repository/activity.repository";
import { ActivityType } from "@prisma/client";

export function registerActivityListener(repo: ActivityRepository) {
  eventBus.on("USER_REGISTERED", async ({ userId, firstName, lastName }) => {
    try { await repo.create({ type: ActivityType.USER_REGISTERED, userId, relatedNeedId: null, metadata: { firstName, lastName } }); }
    catch (e) { console.error("[Listener] USER_REGISTERED failed", e); }
  });

  eventBus.on("USER_LOGGED_IN", async ({ userId, firstName }) => {
    try { await repo.create({ type: ActivityType.USER_LOGGED_IN, userId, relatedNeedId: null, metadata: { firstName } }); }
    catch (e) { console.error("[Listener] USER_LOGGED_IN failed", e); }
  });

  eventBus.on("NEED_CREATED", async ({ needId, title, createdById }) => {
    try { await repo.create({ type: ActivityType.NEED_CREATED, userId: createdById, relatedNeedId: needId, metadata: { needTitle: title } }); }
    catch (e) { console.error("[Listener] NEED_CREATED failed", e); }
  });

  eventBus.on("NEED_COMPLETED", async ({ needId, title, completedById }) => {
    try { await repo.create({ type: ActivityType.NEED_COMPLETED, userId: completedById, relatedNeedId: needId, metadata: { needTitle: title } }); }
    catch (e) { console.error("[Listener] NEED_COMPLETED failed", e); }
  });

  eventBus.on("NEED_COMPLETION_UNDONE", async ({ needId, title, undonById }) => {
    try { await repo.create({ type: ActivityType.NEED_COMPLETION_UNDONE, userId: undonById, relatedNeedId: needId, metadata: { needTitle: title } }); }
    catch (e) { console.error("[Listener] NEED_UNDONE failed", e); }
  });

  console.log("[ActivityListener] Ready");
}
