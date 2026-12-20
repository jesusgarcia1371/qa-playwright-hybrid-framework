import { expect, test } from '../../src/fixtures/testFixtures';

test.describe('Basket API CRUD & Authorization', () => {
  test('completes full basket item lifecycle (create, read, update, delete)', async ({
    authenticatedSession,
    productsApi,
    basketApi,
  }) => {
    const catalog = await productsApi.search('Apple Juice');
    const appleJuice = catalog.data[0];
    expect(appleJuice).toBeDefined();

    const added = await basketApi.addItem(
      authenticatedSession.basketId,
      appleJuice.id,
      1,
      authenticatedSession.token
    );
    const basketItemId = added.data.id;
    expect(added.data.quantity).toBe(1);

    const basketAfterAdd = await basketApi.getBasket(
      authenticatedSession.basketId,
      authenticatedSession.token
    );
    expect(basketAfterAdd.data.Products).toHaveLength(1);
    expect(basketAfterAdd.data.Products[0].id).toBe(appleJuice.id);

    const updateRes = await basketApi.updateItemQuantity(
      basketItemId,
      3,
      authenticatedSession.token
    );
    expect(updateRes.status()).toBe(200);

    const basketAfterUpdate = await basketApi.getBasket(
      authenticatedSession.basketId,
      authenticatedSession.token
    );
    expect(basketAfterUpdate.data.Products[0].BasketItem.quantity).toBe(3);

    const deleteRes = await basketApi.removeItem(
      basketItemId,
      authenticatedSession.token
    );
    expect(deleteRes.status()).toBe(200);

    const basketAfterDelete = await basketApi.getBasket(
      authenticatedSession.basketId,
      authenticatedSession.token
    );
    expect(basketAfterDelete.data.Products).toHaveLength(0);
  });

  test('blocks unauthenticated read access to a basket (401)', async ({
    authenticatedSession,
    basketApi,
  }) => {
    const response = await basketApi.getBasketRaw(authenticatedSession.basketId);

    expect(response.status()).toBe(401);
  });

  test('blocks unauthenticated item insertion into a basket (401)', async ({
    authenticatedSession,
    basketApi,
  }) => {
    const response = await basketApi.addItemRaw(authenticatedSession.basketId, 1, 1);

    expect(response.status()).toBe(401);
  });
});
