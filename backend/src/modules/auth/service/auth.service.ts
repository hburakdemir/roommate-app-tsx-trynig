import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthRepository } from "../repository/auth.repository";
import { eventBus } from "../../../common/events/event-bus";
import { generateAvatar } from "../../../common/utils/avatar.util";
import { User } from "@prisma/client";

export class AuthService {
  constructor(private repo: AuthRepository) {}

  async register(firstName: string, lastName: string, password: string) {
    if (await this.repo.findByFullName(firstName, lastName))
      throw Object.assign(new Error("User already exists"), { status: 409 });

    const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS ?? "12"));
    const avatar = generateAvatar(`${firstName}.${lastName}`);
    const user = await this.repo.create({ firstName, lastName, passwordHash, avatar });

    eventBus.emit("USER_REGISTERED", { userId: user.id, firstName, lastName });
    return { token: this.sign(user), user: this.safe(user) };
  }

  async login(firstName: string, password: string) {
    const user = await this.repo.findByFirstName(firstName);
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      throw Object.assign(new Error("Invalid credentials"), { status: 401 });

    eventBus.emit("USER_LOGGED_IN", { userId: user.id, firstName });
    return { token: this.sign(user), user: this.safe(user) };
  }

  private sign = (u: User) =>
    jwt.sign({ sub: u.id, firstName: u.firstName }, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
    });

  private safe = ({ passwordHash: _, ...u }: User) => u;
}
