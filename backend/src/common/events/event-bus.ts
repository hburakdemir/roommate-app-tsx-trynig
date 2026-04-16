/**
 * AppEventBus
 *
 * Central, typed event bus. Modules emit domain events here.
 * Listeners (activity.listener.ts) subscribe and react — zero coupling
 * between business logic and the activity log.
 */

import EventEmitter from "eventemitter3";

// ── Event payload types ────────────────────────────────────────────────────

export interface UserRegisteredPayload {
  userId: string;
  firstName: string;
  lastName: string;
}

export interface UserLoggedInPayload {
  userId: string;
  firstName: string;
}

export interface NeedCreatedPayload {
  needId: string;
  title: string;
  createdById: string;
}

export interface NeedCompletedPayload {
  needId: string;
  title: string;
  completedById: string;
}

export interface NeedCompletionUndonePayload {
  needId: string;
  title: string;
  undonById: string;
}

// ── Typed event map ────────────────────────────────────────────────────────

export interface AppEvents {
  USER_REGISTERED: (payload: UserRegisteredPayload) => void;
  USER_LOGGED_IN: (payload: UserLoggedInPayload) => void;
  NEED_CREATED: (payload: NeedCreatedPayload) => void;
  NEED_COMPLETED: (payload: NeedCompletedPayload) => void;
  NEED_COMPLETION_UNDONE: (payload: NeedCompletionUndonePayload) => void;
}

// ── Singleton bus ──────────────────────────────────────────────────────────

class AppEventBus extends EventEmitter<AppEvents> {}

/**
 * Single shared instance — import this everywhere.
 * Never construct a second instance; events would be lost.
 */
export const eventBus = new AppEventBus();
