import {
  ActivityRepository,
  ActivityWithUser,
  PaginatedActivities,
} from "../repository/activity.repository";
import { ActivityType } from "@prisma/client";

export interface FormattedActivity {
  id: string;
  type: ActivityType;
  message: string; // e.g. "Burak created 'Milk'"
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
  relatedNeed: { id: string; title: string } | null;
  metadata: unknown;
  createdAt: Date;
}

export class ActivityService {
  constructor(private readonly activityRepo: ActivityRepository) {}

  async getRecentActivities(limit: number = 20): Promise<FormattedActivity[]> {
    const activities = await this.activityRepo.findRecent(limit);
    return activities.map(this.format);
  }

  async getPaginatedActivities(
    page: number,
    pageSize: number
  ): Promise<{ activities: FormattedActivity[] } & Omit<PaginatedActivities, "data">> {
    const result = await this.activityRepo.findPaginated(page, pageSize);
    const { data, ...pagination } = result;

    return {
      activities: data.map(this.format),
      ...pagination,
    };
  }

  async getUserActivities(
    userId: string,
    limit: number = 20
  ): Promise<FormattedActivity[]> {
    const activities = await this.activityRepo.findByUserId(userId, limit);
    return activities.map(this.format);
  }

  // ── Message formatting ──────────────────────────────────────────────────

  private format = (activity: ActivityWithUser): FormattedActivity => {
    return {
      id: activity.id,
      type: activity.type,
      message: this.buildMessage(activity),
      user: activity.user,
      relatedNeed: activity.relatedNeed,
      metadata: activity.metadata,
      createdAt: activity.createdAt,
    };
  };

  private buildMessage(activity: ActivityWithUser): string {
    const { firstName, lastName } = activity.user;
    const fullName = `${firstName} ${lastName}`;
    const meta = activity.metadata as Record<string, string>;

    switch (activity.type) {
      case ActivityType.USER_REGISTERED:
        return `${fullName} joined the household`;

      case ActivityType.USER_LOGGED_IN:
        return `${firstName} logged in`;

      case ActivityType.NEED_CREATED: {
        const title = meta.needTitle ?? activity.relatedNeed?.title ?? "a need";
        return `${firstName} created '${title}'`;
      }

      case ActivityType.NEED_COMPLETED: {
        const title = meta.needTitle ?? activity.relatedNeed?.title ?? "a need";
        return `${firstName} completed '${title}'`;
      }

      case ActivityType.NEED_COMPLETION_UNDONE: {
        const title = meta.needTitle ?? activity.relatedNeed?.title ?? "a need";
        return `${firstName} marked '${title}' as incomplete`;
      }

      default:
        return `${fullName} performed an action`;
    }
  }
}
