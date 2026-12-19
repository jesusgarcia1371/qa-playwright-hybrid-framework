import { APIRequestContext, APIResponse } from '@playwright/test';
import { TestUser } from '../../data/testDataFactory';
import {
  LoginResponse,
  LoginResponseSchema,
  RegisterResponse,
  RegisterResponseSchema,
  WhoAmIResponse,
  WhoAmIResponseSchema,
} from '../schemas/auth.schema';

export interface AuthSession {
  user: TestUser;
  userId: number;
  token: string;
  basketId: number;
}

export class AuthApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async registerRaw(payload: Record<string, unknown>): Promise<APIResponse> {
    return this.request.post('/api/Users/', { data: payload });
  }

  async register(user: TestUser): Promise<RegisterResponse> {
    const response = await this.registerRaw({
      email: user.email,
      password: user.password,
      passwordRepeat: user.password,
      securityQuestion: {
        id: user.securityQuestionId,
        question: 'Your eldest siblings middle name?',
      },
      securityAnswer: user.securityAnswer,
    });

    if (response.status() !== 201) {
      throw new Error(
        `Expected 201 on user registration, got ${response.status()}: ${await response.text()}`
      );
    }

    return RegisterResponseSchema.parse(await response.json());
  }

  async loginRaw(email: string, password: string): Promise<APIResponse> {
    return this.request.post('/rest/user/login', {
      data: { email, password },
    });
  }

  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await this.loginRaw(email, password);

    if (response.status() !== 200) {
      throw new Error(
        `Expected 200 on login, got ${response.status()}: ${await response.text()}`
      );
    }

    return LoginResponseSchema.parse(await response.json());
  }

  async whoAmI(token?: string): Promise<WhoAmIResponse> {
    const headers: Record<string, string> = {};
    if (token) {
      headers['Cookie'] = `token=${token}`;
    }

    const response = await this.request.get('/rest/user/whoami', { headers });
    if (response.status() !== 200) {
      throw new Error(
        `Expected 200 on whoami, got ${response.status()}: ${await response.text()}`
      );
    }

    return WhoAmIResponseSchema.parse(await response.json());
  }

  /**
   * High-speed API setup helper: creates a fresh user and authenticates them
   * so UI tests can start already logged in without slow UI login steps.
   */
  async registerAndAuthenticate(user: TestUser): Promise<AuthSession> {
    const registered = await this.register(user);
    const loggedIn = await this.login(user.email, user.password);

    return {
      user,
      userId: registered.data.id,
      token: loggedIn.authentication.token,
      basketId: loggedIn.authentication.bid,
    };
  }
}
