import { prisma } from "../../../common/utils/prisma.client";
import { User } from "@prisma/client";

export class AuthRepository {
  findByFirstName = (firstName: string) =>
    prisma.user.findFirst({ where: { firstName } });

  findByFullName = (firstName: string, lastName: string) =>
    prisma.user.findUnique({ where: { firstName_lastName: { firstName, lastName } } });

  create = (data: { firstName: string; lastName: string; passwordHash: string; avatar: string }): Promise<User> =>
    prisma.user.create({ data });
}
