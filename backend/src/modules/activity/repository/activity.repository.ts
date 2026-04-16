import { prisma } from "../../../common/utils/prisma.client";
import { Activity, ActivityType } from "@prisma/client";

export type ActivityWithUser = Activity & {
  user: { id: string; firstName: string; lastName: string; avatar: string };
  relatedNeed: { id: string; title: string } | null;
};

const include = {
  user: { select: { id: true, firstName: true, lastName: true, avatar: true } },
  relatedNeed: { select: { id: true, title: true } },
} as const;

export class ActivityRepository {
  create(data: { type: ActivityType; userId: string; relatedNeedId: string | null; metadata: Record<string, unknown> }) {
    return prisma.activity.create({ data: { ...data, metadata: data.metadata } });
  }

  findRecent(limit = 20): Promise<ActivityWithUser[]> {
    return prisma.activity.findMany({ take: limit, orderBy: { createdAt: "desc" }, include }) as Promise<ActivityWithUser[]>;
  }

  async findPaginated(page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const [data, total] = await Promise.all([
      prisma.activity.findMany({ skip, take: pageSize, orderBy: { createdAt: "desc" }, include }),
      prisma.activity.count(),
    ]);
    const totalPages = Math.ceil(total / pageSize);
    return { data: data as ActivityWithUser[], total, page, pageSize, totalPages, hasNextPage: page < totalPages, hasPrevPage: page > 1 };
  }
}
