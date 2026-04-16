export interface User {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string;
  createdAt: string;
}

export interface NeedCompletion {
  id: string;
  completedAt: string;
  completedBy: User;
}

export interface Need {
  id: string;
  title: string;
  createdAt: string;
  createdById: string;
  createdBy: User;
  completion: NeedCompletion | null;
}

export interface NeedsStats {
  total: number;
  completed: number;
  pending: number;
  completionPercentage: number;
}

export type ActivityType =
  | "USER_REGISTERED"
  | "USER_LOGGED_IN"
  | "NEED_CREATED"
  | "NEED_COMPLETED"
  | "NEED_COMPLETION_UNDONE";

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  user: User;
  relatedNeed: { id: string; title: string } | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type NeedsFilter = "all" | "completed" | "pending";
export type NeedsSort = "newest" | "oldest";
export type NeedsScope = "all" | "mine";
