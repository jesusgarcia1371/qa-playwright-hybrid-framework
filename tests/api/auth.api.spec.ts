import { expect, test } from '../../src/fixtures/testFixtures';
import { TestDataFactory } from '../../src/data/testDataFactory';

test.describe('Auth API & Contract Validation', () => {
  test('registers a new customer and validates response schema', async ({ authApi }) => {
    const user = TestDataFactory.createUser('api.reg');

    const registered = await authApi.register(user);

    expect(registered.status).toBe('success');
    expect(registered.data.email).toBe(user.email);
    expect(registered.data.role).toBe('customer');
    expect(registered.data.isActive).toBe(true);
  });

  test('authenticates a registered user and returns valid JWT session', async ({
    authApi,
  }) => {
    const user = TestDataFactory.createUser('api.login');
    await authApi.register(user);

    const loginData = await authApi.login(user.email, user.password);

    expect(loginData.authentication.umail).toBe(user.email);
    expect(loginData.authentication.bid).toBeGreaterThan(0);
    expect(loginData.authentication.token.split('.')).toHaveLength(3);

    const identity = await authApi.whoAmI(loginData.authentication.token);
    expect(identity.user.email).toBe(user.email);
  });

  test('rejects login with invalid credentials (401)', async ({ authApi }) => {
    const user = TestDataFactory.createUser('api.badpass');
    await authApi.register(user);

    const response = await authApi.loginRaw(user.email, 'WrongPassword!999');

    expect(response.status()).toBe(401);
  });

  test('rejects duplicate email registration (400)', async ({ authApi }) => {
    const user = TestDataFactory.createUser('api.dup');
    await authApi.register(user);

    const duplicateResponse = await authApi.registerRaw({
      email: user.email,
      password: user.password,
      passwordRepeat: user.password,
      securityQuestion: { id: 1, question: 'Your eldest siblings middle name?' },
      securityAnswer: user.securityAnswer,
    });

    expect(duplicateResponse.status()).toBe(400);
  });

  test('returns empty user context for unauthenticated whoami request', async ({
    authApi,
  }) => {
    const identity = await authApi.whoAmI();
    expect(identity.user.email).toBeUndefined();
  });
});
