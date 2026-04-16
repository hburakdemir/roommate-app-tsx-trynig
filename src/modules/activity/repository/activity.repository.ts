import { prisma } from "../../../common/utils/prisma.client";
import { Activity, ActivityType, Prisma } from "@prisma/client";

export type ActivityWithUser = Activity & {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
  relatedNeed: { id: string; title: string } | null;
};

export interface CreateActivityData {
  type: ActivityType;
  userId: string;
  relatedNeedId: string | null;
  metadata: Prisma.InputJsonValue;
}

export interface PaginatedActivities {
  data: ActivityWithUser[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

const activityInclude = {
  user: {
    select: { id: true, firstName: true, lastName: true, avatar: true },
  },
  relatedNeed: {
    select: { id: true, title: true },
  },
} as const;

export class ActivityRepository {
  async create(data: CreateActivityData): Promise<Activity> {
    return prisma.activity.create({
      data: {
        type: data.type,
        userId: data.userId,
        relatedNeedId: data.relatedNeedId,
        metadata: data.metadata,
      },
    });
  }

  async findRecent(limit: number = 20): Promise<ActivityWithUser[]> {
    const result = await prisma.activity.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: activityInclude,
    });

    return result;
  }

  async findPaginated(
    page: number = 1,
    pageSize: number = 20
  ): Promise<PaginatedActivities> {
    const skip = (page - 1) * pageSize;

    const [data, total] = await Promise.all([
      prisma.activity.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: activityInclude,
      }),
      prisma.activity.count(),
    ]);

    const totalPages = Math.ceil(total / pageSize);

    return {
      data: data as ActivityWithUser[],
      total,
      page,
      pageSize,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  async findByUserId(
    userId: string,
    limit: number = 20
  ): Promise<ActivityWithUser[]> {
    const result = await prisma.activity.findMany({
      where: { userId },
      take: limit,
      orderBy: { createdAt: "desc" },
      include: activityInclude,
    });

    return result;
  }
}