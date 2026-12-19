import { expect, test } from '../../src/fixtures/testFixtures';

test.describe('Products Catalog API & Schema Validation', () => {
  test('returns full product catalog matching strict Zod schema', async ({
    productsApi,
  }) => {
    const result = await productsApi.getAllProducts();

    expect(result.status).toBe('success');
    expect(result.data.length).toBeGreaterThan(10);
    expect(result.data.every((p) => p.price >= 0)).toBe(true);
  });

  test('filters catalog accurately by search query', async ({ productsApi }) => {
    const result = await productsApi.search('apple');

    expect(result.data.length).toBeGreaterThan(0);
    for (const product of result.data) {
      const combined = `${product.name} ${product.description}`.toLowerCase();
      expect(combined).toContain('apple');
    }
  });

  test('returns empty array for non-matching search term', async ({ productsApi }) => {
    const result = await productsApi.search('nonexistent-sku-999999');

    expect(result.status).toBe('success');
    expect(result.data).toEqual([]);
  });

  test('handles URL-encoded and special character queries without 500 error', async ({
    productsApi,
  }) => {
    const response = await productsApi.searchRaw('juice & organic + 100%');

    expect(response.status()).toBe(200);
  });
});
