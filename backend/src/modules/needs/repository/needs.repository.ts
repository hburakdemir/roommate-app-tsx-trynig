import { prisma } from "../../../common/utils/prisma.client";
import { Need, NeedCompletion } from "@prisma/client";

export type NeedWithRelations = Need & {
  createdBy: { id: string; firstName: string; lastName: string; avatar: string };
  completion: (NeedCompletion & {
    completedBy: { id: string; firstName: string; lastName: string; avatar: string };
  }) | null;
};

export interface ListNeedsOptions {
  filter?: "all" | "completed" | "pending";
  sort?: "newest" | "oldest";
  createdById?: string;
}

const include = {
  createdBy: { select: { id: true, firstName: true, lastName: true, avatar: true } },
  completion: {
    include: { completedBy: { select: { id: true, firstName: true, lastName: true, avatar: true } } },
  },
} as const;

export class NeedsRepository {
  findAll(opts: ListNeedsOptions = {}): Promise<NeedWithRelations[]> {
    const { filter = "all", sort = "newest", createdById } = opts;
    const where: Record<string, unknown> = {};
    if (createdById) where.createdById = createdById;
    if (filter === "completed") where.completion = { isNot: null };
    if (filter === "pending") where.completion = { is: null };
    return prisma.need.findMany({ where, include, orderBy: { createdAt: sort === "newest" ? "desc" : "asc" } }) as Promise<NeedWithRelations[]>;
  }

  findById(id: string): Promise<NeedWithRelations | null> {
    return prisma.need.findUnique({ where: { id }, include }) as Promise<NeedWithRelations | null>;
  }

  create(data: { title: string; createdById: string }): Promise<NeedWithRelations> {
    return prisma.need.create({ data, include }) as Promise<NeedWithRelations>;
  }

  async getStats() {
    const [total, completed] = await Promise.all([prisma.need.count(), prisma.needCompletion.count()]);
    return { total, completed };
  }

  async createCompletion(needId: string, completedById: string): Promise<NeedWithRelations> {
    await prisma.needCompletion.create({ data: { needId, completedById } });
    return prisma.need.findUniqueOrThrow({ where: { id: needId }, include }) as Promise<NeedWithRelations>;
  }

  async deleteCompletion(needId: string): Promise<NeedWithRelations> {
    await prisma.needCompletion.delete({ where: { needId } });
    return prisma.need.findUniqueOrThrow({ where: { id: needId }, include }) as Promise<NeedWithRelations>;
  }
}
