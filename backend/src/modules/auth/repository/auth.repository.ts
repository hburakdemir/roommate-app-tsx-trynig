import { prisma } from "../../../common/utils/prisma.client";
import { User } from "@prisma/client";

export class AuthRepository {
  async findByFirstName(firstName: string): Promise<User | null> {
    return prisma.user.findFirst({
      where: { firstName },
    });
  }

  async findByFullName(
    firstName: string,
    lastName: string
  ): Promise<User | null> {
    return prisma.user.findUnique({
      where: { firstName_lastName: { firstName, lastName } },
    });
  }

  async create(data: {
    firstName: string;
    lastName: string;
    passwordHash: string;
    avatar: string;
  }): Promise<User> {
    return prisma.user.create({ data });
  }
}
