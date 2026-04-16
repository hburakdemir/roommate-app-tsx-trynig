import EventEmitter from "eventemitter3";

export interface AppEvents {
  USER_REGISTERED: (p: { userId: string; firstName: string; lastName: string }) => void;
  USER_LOGGED_IN: (p: { userId: string; firstName: string }) => void;
  NEED_CREATED: (p: { needId: string; title: string; createdById: string }) => void;
  NEED_COMPLETED: (p: { needId: string; title: string; completedById: string }) => void;
  NEED_COMPLETION_UNDONE: (p: { needId: string; title: string; undonById: string }) => void;
}

class AppEventBus extends EventEmitter<AppEvents> {}
export const eventBus = new AppEventBus();
