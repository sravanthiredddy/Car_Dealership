import { AuthService } from '../src/services/auth.service';
import { InMemoryUserRepository } from '../src/repositories/user.repository';

describe('AuthService - User Registration', () => {
  let authService: AuthService;
  let userRepository: InMemoryUserRepository;

  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    authService = new AuthService(userRepository);
  });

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