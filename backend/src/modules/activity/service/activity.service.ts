import { ActivityRepository, ActivityWithUser } from "../repository/activity.repository";
import { ActivityType } from "@prisma/client";

function buildMessage(a: ActivityWithUser): string {
  const { firstName } = a.user;
  const meta = a.metadata as Record<string, string>;
  const title = meta.needTitle ?? a.relatedNeed?.title ?? "a need";
  switch (a.type) {
    case ActivityType.USER_REGISTERED: return `${a.user.firstName} ${a.user.lastName} joined the household`;
    case ActivityType.USER_LOGGED_IN: return `${firstName} logged in`;
    case ActivityType.NEED_CREATED: return `${firstName} created '${title}'`;
    case ActivityType.NEED_COMPLETED: return `${firstName} completed '${title}'`;
    case ActivityType.NEED_COMPLETION_UNDONE: return `${firstName} marked '${title}' as incomplete`;
    default: return `${firstName} performed an action`;
  }
}

function format(a: ActivityWithUser) {
  return { id: a.id, type: a.type, message: buildMessage(a), user: a.user, relatedNeed: a.relatedNeed, metadata: a.metadata, createdAt: a.createdAt };
}

export class ActivityService {
  constructor(private repo: ActivityRepository) {}

  async getRecent(limit = 20) { return (await this.repo.findRecent(limit)).map(format); }

  async getPaginated(page: number, pageSize: number) {
    const { data, ...meta } = await this.repo.findPaginated(page, pageSize);
    return { activities: data.map(format), ...meta };
  }
}
