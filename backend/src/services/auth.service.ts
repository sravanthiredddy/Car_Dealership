import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import type { IUserRepository } from '../repositories/user.repository';
import type { CreateUserDTO, User, UserResponse } from '../models/user.model';

export class AuthService {
  constructor(private userRepository: IUserRepository) {}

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
}