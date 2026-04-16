// repository
import { prisma } from "../../../common/utils/prisma.client";
export class UsersRepository {
  findById = (id: string) => prisma.user.findUnique({ where: { id } });
  findAll = () => prisma.user.findMany({ select: { id: true, firstName: true, lastName: true, avatar: true, createdAt: true } });
}
