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
});