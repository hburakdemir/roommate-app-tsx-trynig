import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AuthRepository } from "../repository/auth.repository";
import { eventBus } from "../../../common/events/event-bus";
import { generateAvatar } from "../../../common/utils/avatar.util";
import { User } from "@prisma/client";

export interface RegisterDto {
  firstName: string;
  lastName: string;
  password: string;
}

export interface LoginDto {
  firstName: string;
  password: string;
}

export interface AuthResult {
  token: string;
  user: Omit<User, "passwordHash">;
}

export class AuthService {
  constructor(private readonly authRepo: AuthRepository) {}

  async register(dto: RegisterDto): Promise<AuthResult> {
    // Check uniqueness
    const existing = await this.authRepo.findByFullName(
      dto.firstName,
      dto.lastName
    );
    if (existing) {
      throw new Error("A user with that first and last name already exists");
    }

    const rounds = parseInt(process.env.BCRYPT_ROUNDS ?? "12", 10);
    const passwordHash = await bcrypt.hash(dto.password, rounds);

    const avatar = generateAvatar(`${dto.firstName}.${dto.lastName}`);

    const user = await this.authRepo.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      passwordHash,
      avatar,
    });

    // Emit — activity.listener will handle the log write
    eventBus.emit("USER_REGISTERED", {
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const token = this.signToken(user);
    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    // Login uses firstName only — find first match
    const user = await this.authRepo.findByFirstName(dto.firstName);

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new Error("Invalid credentials");
    }

    // Emit
    eventBus.emit("USER_LOGGED_IN", {
      userId: user.id,
      firstName: user.firstName,
    });

    const token = this.signToken(user);
    const { passwordHash: _, ...safeUser } = user;
    return { token, user: safeUser };
  }

  private signToken(user: User): string {
    return jwt.sign(
      { sub: user.id, firstName: user.firstName },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.JWT_EXPIRES_IN ?? "7d" }
    );
  }
}
