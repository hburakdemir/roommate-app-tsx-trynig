import { UsersRepository } from "../repository/users.repository";
export class UsersService {
  constructor(private repo: UsersRepository) {}
  async getProfile(id: string) {
    const u = await this.repo.findById(id);
    if (!u) throw new Error("Not found");
    const { passwordHash: _, ...safe } = u;
    return safe;
  }
  getAll = () => this.repo.findAll();
}
