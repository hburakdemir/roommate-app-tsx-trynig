import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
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

/**
 * 🔥 Central config (env safety fix)
 */
const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN: SignOptions["expiresIn"] =
  (process.env.JWT_EXPIRES_IN as SignOptions["expiresIn"]) ?? "7d";

const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS ?? 12);

export class AuthService {
  constructor(private readonly authRepo: AuthRepository) {}

  /**
   * REGISTER
   */
  async register(dto: RegisterDto): Promise<AuthResult> {
    const existing = await this.authRepo.findByFullName(
      dto.firstName,
      dto.lastName
    );

    if (existing) {
      throw new Error("A user with that first and last name already exists");
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const avatar = generateAvatar(`${dto.firstName}.${dto.lastName}`);

    const user = await this.authRepo.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      passwordHash,
      avatar,
    });

    // 📡 EVENT: USER REGISTERED
    eventBus.emit("USER_REGISTERED", {
      userId: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
    });

    const token = this.signToken(user);

    const { passwordHash: _, ...safeUser } = user;

    return {
      token,
      user: safeUser,
    };
  }

  /**
   * LOGIN
   */
  async login(dto: LoginDto): Promise<AuthResult> {
    const user = await this.authRepo.findByFirstName(dto.firstName);

    if (!user) {
      throw new Error("Invalid credentials");
    }

    const valid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!valid) {
      throw new Error("Invalid credentials");
    }

    // 📡 EVENT: USER LOGGED IN
    eventBus.emit("USER_LOGGED_IN", {
      userId: user.id,
      firstName: user.firstName,
    });

    const token = this.signToken(user);

    const { passwordHash: _, ...safeUser } = user;

    return {
      token,
      user: safeUser,
    };
  }

  /**
   * JWT SIGN
   */
  private signToken(user: User): string {
    return jwt.sign(
      {
        sub: user.id,
        firstName: user.firstName,
      },
      JWT_SECRET,
      {
        expiresIn: JWT_EXPIRES_IN,
      }
    );
  }
}