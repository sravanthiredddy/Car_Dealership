import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { IUserRepository } from '../repositories/user.repository';
import { User } from '../models/user.model';

export interface DecodedToken {
  id: string;
  userId: string;
  email: string;
  role: string;
}

export class AuthService {
  private jwtSecret: string;

  constructor(
    private userRepository: IUserRepository,
    jwtSecret?: string
  ) {
    this.jwtSecret = jwtSecret || process.env.JWT_SECRET || 'fallback_secret';
  }

  async register(
    nameOrPayload: string | { name?: string; fullName?: string; email: string; password: string; role?: 'USER' | 'ADMIN' },
    emailParam?: string,
    passwordParam?: string
  ): Promise<any> {
    let name: string;
    let email: string;
    let password: string;
    let role: 'USER' | 'ADMIN' = 'USER';

    if (typeof nameOrPayload === 'object' && nameOrPayload !== null) {
      name = nameOrPayload.name || nameOrPayload.fullName || '';
      email = nameOrPayload.email;
      password = nameOrPayload.password;
      if (nameOrPayload.role) {
        role = nameOrPayload.role;
      }
    } else {
      name = nameOrPayload;
      email = emailParam || '';
      password = passwordParam || '';
    }

    if (!name || !email || !password) {
      throw new Error('Name, email, and password are required');
    }

    const existing = await this.userRepository.findByEmail(email);
    if (existing) {
      throw new Error('Email is already in use');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user: User = {
      id: randomUUID(),
      name,
      email,
      passwordHash,
      role,
      createdAt: new Date(),
    };

    const created = await this.userRepository.create(user);
    const token = this.generateToken(created);

    const { passwordHash: _, ...userWithoutPassword } = created;
    return {
      ...userWithoutPassword,
      token,
      user: userWithoutPassword,
    };
  }

  async login(
    emailOrPayload: string | { email: string; password: string },
    passwordParam?: string
  ): Promise<{ token: string; user: any }> {
    let email: string;
    let password: string;

    if (typeof emailOrPayload === 'object' && emailOrPayload !== null) {
      email = emailOrPayload.email;
      password = emailOrPayload.password;
    } else {
      email = emailOrPayload;
      password = passwordParam || '';
    }

    if (!email || !password) {
      throw new Error('Email and password are required');
    }

    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const storedHash = user.passwordHash || (user as any).password;
    if (!storedHash) {
      throw new Error('Invalid credentials');
    }

    const isValid = await bcrypt.compare(password, storedHash);
    if (!isValid) {
      throw new Error('Invalid credentials');
    }

    const token = this.generateToken(user);
    const userWithoutPassword = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    };

    return { token, user: userWithoutPassword };
  }

  generateToken(user: User): string {
    return jwt.sign(
      { id: user.id, userId: user.id, email: user.email, role: user.role },
      this.jwtSecret,
      { expiresIn: '7d' }
    );
  }

  verifyToken(token: string): DecodedToken {
    try {
      return jwt.verify(token, this.jwtSecret) as DecodedToken;
    } catch {
      throw new Error('Invalid or expired token');
    }
  }

  authorizeRole(token: string, allowedRoles: string[]): boolean {
    try {
      const decoded = this.verifyToken(token);
      return allowedRoles.includes(decoded.role);
    } catch {
      return false;
    }
  }
}