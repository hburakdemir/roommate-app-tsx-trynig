/**
 * activity.listener.ts
 *
 * This is the ONLY place that writes Activity records.
 * Business logic in services emits events; this listener converts
 * those events into persistent Activity rows.
 *
 * Call registerActivityListener() once at application startup.
 */

import { eventBus } from "./event-bus";
import { ActivityRepository } from "../../../src-/modules/activity/repository/activity.repository";
import { ActivityType } from "@prisma/client";

export function registerActivityListener(
  activityRepo: ActivityRepository
): void {
  // ── USER_REGISTERED ────────────────────────────────────────────────────

  eventBus.on("USER_REGISTERED", async (payload) => {
    try {
      await activityRepo.create({
        type: ActivityType.USER_REGISTERED,
        userId: payload.userId,
        relatedNeedId: null,
        metadata: {
          firstName: payload.firstName,
          lastName: payload.lastName,
        },
      });
      console.log(`[Activity] USER_REGISTERED → user ${payload.userId}`);
    } catch (err) {
      console.error("[Activity] Failed to log USER_REGISTERED", err);
    }
  });

  // ── USER_LOGGED_IN ─────────────────────────────────────────────────────

  eventBus.on("USER_LOGGED_IN", async (payload) => {
    try {
      await activityRepo.create({
        type: ActivityType.USER_LOGGED_IN,
        userId: payload.userId,
        relatedNeedId: null,
        metadata: {
          firstName: payload.firstName,
        },
      });
      console.log(`[Activity] USER_LOGGED_IN → user ${payload.userId}`);
    } catch (err) {
      console.error("[Activity] Failed to log USER_LOGGED_IN", err);
    }
  });

  // ── NEED_CREATED ───────────────────────────────────────────────────────

  eventBus.on("NEED_CREATED", async (payload) => {
    try {
      await activityRepo.create({
        type: ActivityType.NEED_CREATED,
        userId: payload.createdById,
        relatedNeedId: payload.needId,
        metadata: {
          needTitle: payload.title,
        },
      });
      console.log(`[Activity] NEED_CREATED → need "${payload.title}"`);
    } catch (err) {
      console.error("[Activity] Failed to log NEED_CREATED", err);
    }
  });

  // ── NEED_COMPLETED ─────────────────────────────────────────────────────

  eventBus.on("NEED_COMPLETED", async (payload) => {
    try {
      await activityRepo.create({
        type: ActivityType.NEED_COMPLETED,
        userId: payload.completedById,
        relatedNeedId: payload.needId,
        metadata: {
          needTitle: payload.title,
        },
      });
      console.log(`[Activity] NEED_COMPLETED → need "${payload.title}"`);
    } catch (err) {
      console.error("[Activity] Failed to log NEED_COMPLETED", err);
    }
  });

  // ── NEED_COMPLETION_UNDONE ─────────────────────────────────────────────

  eventBus.on("NEED_COMPLETION_UNDONE", async (payload) => {
    try {
      await activityRepo.create({
        type: ActivityType.NEED_COMPLETION_UNDONE,
        userId: payload.undonById,
        relatedNeedId: payload.needId,
        metadata: {
          needTitle: payload.title,
        },
      });
      console.log(`[Activity] NEED_UNDONE → need "${payload.title}"`);
    } catch (err) {
      console.error("[Activity] Failed to log NEED_COMPLETION_UNDONE", err);
    }
  });

  console.log("[ActivityListener] Registered all event handlers");
}
