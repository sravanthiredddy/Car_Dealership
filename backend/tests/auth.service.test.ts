import { describe, it, expect, beforeAll, beforeEach } from '@jest/globals';
import { AuthService } from '../src/services/auth.service';
import { InMemoryUserRepository } from '../src/repositories/user.repository';

describe('AuthService', () => {
  let authService: AuthService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    authService = new AuthService(userRepository, 'test-jwt-secret');
  });

  describe('User Registration', () => {
    it('should successfully register a new user and hash password', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'SecurePassword123!',
        role: 'USER' as const,
      };

      const user = await authService.register(userData);

      expect(user).toHaveProperty('id');
      expect(user.email).toBe('john@example.com');
      expect(user.name).toBe('John Doe');
      expect(user.role).toBe('USER');
      expect(user).not.toHaveProperty('password');
      expect(user).not.toHaveProperty('passwordHash');
    });

    it('should throw an error if email is already registered', async () => {
      const userData = {
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'SecurePassword123!',
        role: 'USER' as const,
      };

      await authService.register(userData);

      await expect(authService.register(userData)).rejects.toThrow(
        'Email is already in use'
      );
    });
  });

  describe('User Login', () => {
    beforeEach(async () => {
      await authService.register({
        name: 'Login User',
        email: 'login@example.com',
        password: 'ValidPassword123!',
        role: 'USER',
      });
    });

    it('should authenticate user and return a JWT token', async () => {
      const result = await authService.login({
        email: 'login@example.com',
        password: 'ValidPassword123!',
      });

      expect(result).toHaveProperty('token');
      expect(typeof result.token).toBe('string');
      expect(result.user.email).toBe('login@example.com');
      expect(result.user).not.toHaveProperty('passwordHash');
    });

    it('should throw error for invalid email', async () => {
      await expect(
        authService.login({
          email: 'unknown@example.com',
          password: 'ValidPassword123!',
        })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should throw error for incorrect password', async () => {
      await expect(
        authService.login({
          email: 'login@example.com',
          password: 'WrongPassword123!',
        })
      ).rejects.toThrow('Invalid credentials');
    });
  });

  describe('Token Verification & Role Authorization', () => {
    let token: string;

    beforeEach(async () => {
      await authService.register({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'AdminPassword123!',
        role: 'ADMIN',
      });

      const loginRes = await authService.login({
        email: 'admin@example.com',
        password: 'AdminPassword123!',
      });
      token = loginRes.token;
    });

    it('should verify a valid token and return decoded payload', () => {
      const payload = authService.verifyToken(token);
      expect(payload).toHaveProperty('id');
      expect(payload.email).toBe('admin@example.com');
      expect(payload.role).toBe('ADMIN');
    });

    it('should throw an error for an invalid or tampered token', () => {
      expect(() => authService.verifyToken('invalid.token.here')).toThrow(
        'Invalid or expired token'
      );
    });

    it('should authorize user matching allowed roles', () => {
      const isAuthorized = authService.authorizeRole(token, ['ADMIN']);
      expect(isAuthorized).toBe(true);
    });

    it('should reject user not matching allowed roles', () => {
      const isAuthorized = authService.authorizeRole(token, ['USER']);
      expect(isAuthorized).toBe(false);
    });
  });
});