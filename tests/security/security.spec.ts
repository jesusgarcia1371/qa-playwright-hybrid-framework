import { expect, test } from '../../src/fixtures/testFixtures';
import { TestDataFactory } from '../../src/data/testDataFactory';

test.describe('Shift-Left Security & Authorization Hygiene', () => {
  test('enforces baseline HTTP clickjacking and MIME-sniffing headers', async ({
    request,
  }, testInfo) => {
    const response = await request.get('/');
    const headers = response.headers();

    const audit = {
      'x-content-type-options': headers['x-content-type-options'] ?? 'MISSING',
      'x-frame-options': headers['x-frame-options'] ?? 'MISSING',
      'content-security-policy': headers['content-security-policy'] ?? 'MISSING (tracked as BUG-004)',
      'strict-transport-security': headers['strict-transport-security'] ?? 'MISSING (HTTP local)',
      'access-control-allow-origin': headers['access-control-allow-origin'] ?? 'NONE',
    };

    await testInfo.attach('security-headers-audit.json', {
      body: JSON.stringify(audit, null, 2),
      contentType: 'application/json',
    });

    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('SAMEORIGIN');
  });

  test('rejects forged or malformed JWT tokens on protected basket endpoints (401)', async ({
    authenticatedSession,
    basketApi,
  }) => {
    const forgedToken = `${authenticatedSession.token.slice(0, -10)}TAMPERED00`;

    const response = await basketApi.getBasketRaw(
      authenticatedSession.basketId,
      forgedToken
    );

    expect(response.status()).toBe(401);
  });

  test('blocks cross-user basket write tampering (IDOR write isolation)', async ({
    authApi,
    basketApi,
  }) => {
    const [attacker, victim] = await Promise.all([
      authApi.registerAndAuthenticate(TestDataFactory.createUser('sec.attacker')),
      authApi.registerAndAuthenticate(TestDataFactory.createUser('sec.victim')),
    ]);

    const tamperResponse = await basketApi.addItemRaw(
      victim.basketId,
      1,
      1,
      attacker.token
    );

    expect(tamperResponse.status()).toBe(401);
  });

  test('blocks unauthenticated access to saved addresses and payment cards (401)', async ({
    request,
  }) => {
    const [addressRes, cardsRes] = await Promise.all([
      request.get('/api/Addresss/'),
      request.get('/api/Cards/'),
    ]);

    expect(addressRes.status()).toBe(401);
    expect(cardsRes.status()).toBe(401);
  });
});
