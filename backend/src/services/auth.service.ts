import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import * as jwt from 'jsonwebtoken';
import type { IUserRepository } from '../repositories/user.repository';
import type {
  CreateUserDTO,
  LoginDTO,
  User,
  UserResponse,
  AuthResponse,
} from '../models/user.model';

export class AuthService {
  constructor(
    private userRepository: IUserRepository,
    private jwtSecret: string = process.env.JWT_SECRET || 'test-jwt-secret'
  ) {}

  async register(data: CreateUserDTO): Promise<UserResponse> {
    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new Error('Email is already in use');
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const newUser: User = {
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email,
      passwordHash,
      role: data.role || 'USER',
      createdAt: new Date(),
    };

    const savedUser = await this.userRepository.create(newUser);
    const { passwordHash: _, ...response } = savedUser;
    return response;
  }

  async login(credentials: LoginDTO): Promise<AuthResponse> {
    const user = await this.userRepository.findByEmail(credentials.email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    const isMatch = await bcrypt.compare(credentials.password, user.passwordHash);
    if (!isMatch) {
      throw new Error('Invalid credentials');
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      this.jwtSecret,
      { expiresIn: '1d' }
    );

    const { passwordHash: _, ...userResponse } = user;
    return {
      user: userResponse,
      token,
    };
  }

  verifyToken(token: string): { id: string; email: string; role: 'USER' | 'ADMIN' } {
    try {
      return jwt.verify(token, this.jwtSecret) as {
        id: string;
        email: string;
        role: 'USER' | 'ADMIN';
      };
    } catch {
      throw new Error('Invalid or expired token');
    }
  }

  authorizeRole(token: string, allowedRoles: Array<'USER' | 'ADMIN'>): boolean {
    const payload = this.verifyToken(token);
    return allowedRoles.includes(payload.role);
  }
}