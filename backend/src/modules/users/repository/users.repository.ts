import { prisma } from "../../../common/utils/prisma.client";
import { User } from "@prisma/client";

export class UsersRepository {
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  }

  async findAll(): Promise<Omit<User, "passwordHash">[]> {
    return prisma.user.findMany({
      select: {
        id: true,
        firstName: true,
        lastName: true,
        avatar: true,
        createdAt: true,
      },
    });
  }
}
