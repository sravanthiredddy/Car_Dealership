export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'USER' | 'ADMIN';
  createdAt: Date;
}

export type CreateUserDTO = {
  name: string;
  email: string;
  password: string;
  role?: 'USER' | 'ADMIN';
};

export type UserResponse = Omit<User, 'passwordHash'>;