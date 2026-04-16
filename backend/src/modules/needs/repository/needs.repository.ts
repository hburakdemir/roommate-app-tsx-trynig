import { prisma } from "../../../common/utils/prisma.client";
import { Need, NeedCompletion } from "@prisma/client";

export type NeedWithRelations = Need & {
  createdBy: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;
  };
  completion:
    | (NeedCompletion & {
        completedBy: {
          id: string;
          firstName: string;
          lastName: string;
          avatar: string;
        };
      })
    | null;
};

export interface ListNeedsOptions {
  filter?: "all" | "completed" | "pending";
  sort?: "newest" | "oldest";
  createdById?: string; // for "My Needs"
}

const needInclude = {
  createdBy: {
    select: { id: true, firstName: true, lastName: true, avatar: true },
  },
  completion: {
    include: {
      completedBy: {
        select: { id: true, firstName: true, lastName: true, avatar: true },
      },
    },
  },
} as const;

export class NeedsRepository {
  async findAll(opts: ListNeedsOptions = {}): Promise<NeedWithRelations[]> {
    const { filter = "all", sort = "newest", createdById } = opts;

    const where: Record<string, unknown> = {};

    if (createdById) {
      where.createdById = createdById;
    }

    if (filter === "completed") {
      where.completion = { isNot: null };
    } else if (filter === "pending") {
      where.completion = { is: null };
    }

    return prisma.need.findMany({
      where,
      include: needInclude,
      orderBy: { createdAt: sort === "newest" ? "desc" : "asc" },
    }) as Promise<NeedWithRelations[]>;
  }

  async findById(id: string): Promise<NeedWithRelations | null> {
    return prisma.need.findUnique({
      where: { id },
      include: needInclude,
    }) as Promise<NeedWithRelations | null>;
  }

  async create(data: {
    title: string;
    createdById: string;
  }): Promise<NeedWithRelations> {
    return prisma.need.create({
      data,
      include: needInclude,
    }) as Promise<NeedWithRelations>;
  }

  async getStats(): Promise<{ total: number; completed: number }> {
    const [total, completed] = await Promise.all([
      prisma.need.count(),
      prisma.needCompletion.count(),
    ]);
    return { total, completed };
  }

  // ── Completion ──────────────────────────────────────────────────────────

  async createCompletion(
    needId: string,
    completedById: string
  ): Promise<NeedWithRelations> {
    // Run as a transaction: create completion + return updated need atomically
    await prisma.needCompletion.create({
      data: { needId, completedById },
    });

    return prisma.need.findUniqueOrThrow({
      where: { id: needId },
      include: needInclude,
    }) as Promise<NeedWithRelations>;
  }

  async deleteCompletion(needId: string): Promise<NeedWithRelations> {
    await prisma.needCompletion.delete({ where: { needId } });

    return prisma.need.findUniqueOrThrow({
      where: { id: needId },
      include: needInclude,
    }) as Promise<NeedWithRelations>;
  }

  async findCompletionByNeedId(
    needId: string
  ): Promise<NeedCompletion | null> {
    return prisma.needCompletion.findUnique({ where: { needId } });
  }
}
