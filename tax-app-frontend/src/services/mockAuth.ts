import type { User, LoginRequest, RegisterRequest, AuthResponse } from '@/types';
import { logger } from '@/utils/logger';

const USERS_KEY = 'tax_app_users';
const CURRENT_USER_KEY = 'tax_app_current_user';

interface StoredUser extends User {
  password: string;
}

/**
 * Mock authentication service using localStorage
 * This simulates backend auth for development/demo purposes
 */
class MockAuthService {
  private getUsers(): StoredUser[] {
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : this.getDefaultUsers();
  }

  private getDefaultUsers(): StoredUser[] {
    const defaultUsers: StoredUser[] = [
      {
        userId: 'admin-001',
        email: 'admin@tax.com',
        password: 'admin123',
        role: 'admin',
        createdAt: new Date().toISOString(),
      },
      {
        userId: 'preparer-001',
        email: 'preparer@tax.com',
        password: 'preparer123',
        role: 'preparer',
        createdAt: new Date().toISOString(),
      },
      {
        userId: 'taxpayer-001',
        email: 'taxpayer@tax.com',
        password: 'taxpayer123',
        role: 'taxpayer',
        createdAt: new Date().toISOString(),
      },
    ];

    this.saveUsers(defaultUsers);
    return defaultUsers;
  }

  private saveUsers(users: StoredUser[]): void {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  private generateUserId(): string {
    return `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
  }

  private generateToken(user: User): string {
    // Mock JWT token (not secure, just for UI purposes)
    const payload = {
      userId: user.userId,
      email: user.email,
      role: user.role,
      iat: Date.now(),
      exp: Date.now() + 3600000, // 1 hour
    };

    return btoa(JSON.stringify(payload));
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async login(credentials: LoginRequest): Promise<AuthResponse> {
    // Simulate network delay
    await this.delay(500);

    const users = this.getUsers();
    const user = users.find(
      u => u.email === credentials.email && u.password === credentials.password
    );

    if (!user) {
      logger.warn('Login failed - invalid credentials', { email: credentials.email });
      throw new Error('Invalid email or password');
    }

    const { password, ...userWithoutPassword } = user;

    // Update last login
    user.lastLogin = new Date().toISOString();
    this.saveUsers(users);

    // Store current user
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));

    const token = this.generateToken(userWithoutPassword);

    logger.info('User logged in (mock)', { userId: user.userId, email: user.email });

    return {
      user: userWithoutPassword,
      token,
    };
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    // Simulate network delay
    await this.delay(500);

    const users = this.getUsers();

    // Check if user already exists
    if (users.find(u => u.email === data.email)) {
      logger.warn('Registration failed - email exists', { email: data.email });
      throw new Error('Email already registered');
    }

    // Validate password
    if (data.password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    // Create new user
    const newUser: StoredUser = {
      userId: this.generateUserId(),
      email: data.email,
      password: data.password,
      role: data.role,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };

    users.push(newUser);
    this.saveUsers(users);

    const { password, ...userWithoutPassword } = newUser;

    // Store current user
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userWithoutPassword));

    const token = this.generateToken(userWithoutPassword);

    logger.info('User registered (mock)', { userId: newUser.userId, email: newUser.email });

    return {
      user: userWithoutPassword,
      token,
    };
  }

  async logout(): Promise<void> {
    await this.delay(200);
    localStorage.removeItem(CURRENT_USER_KEY);
    logger.info('User logged out (mock)');
  }

  async getProfile(): Promise<User> {
    await this.delay(300);

    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    if (!userJson) {
      throw new Error('Not authenticated');
    }

    return JSON.parse(userJson);
  }

  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(CURRENT_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  }

  async listUsers(): Promise<User[]> {
    await this.delay(400);

    const currentUser = this.getCurrentUser();
    if (!currentUser || currentUser.role !== 'admin') {
      throw new Error('Access denied - Admin only');
    }

    const users = this.getUsers();
    return users.map(({ password, ...user }) => user);
  }
}

export const mockAuth = new MockAuthService();
