import { UsersRepository } from "../repository/users.repository";
import { User } from "@prisma/client";

export type SafeUser = Omit<User, "passwordHash">;

export class UsersService {
  constructor(private readonly usersRepo: UsersRepository) {}

  async getProfile(userId: string): Promise<SafeUser> {
    const user = await this.usersRepo.findById(userId);
    if (!user) throw new Error("User not found");

    const { passwordHash: _, ...safe } = user;
    return safe;
  }

  async getAllUsers(): Promise<Omit<User, "passwordHash">[]> {
    return this.usersRepo.findAll();
  }
}
