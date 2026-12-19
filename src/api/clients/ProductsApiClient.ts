import { APIRequestContext, APIResponse } from '@playwright/test';
import {
  ProductSearchResponse,
  ProductSearchResponseSchema,
} from '../schemas/product.schema';

export class ProductsApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async searchRaw(query: string): Promise<APIResponse> {
    return this.request.get('/rest/products/search', {
      params: { q: query },
    });
  }

  async search(query: string): Promise<ProductSearchResponse> {
    const response = await this.searchRaw(query);
    if (response.status() !== 200) {
      throw new Error(
        `Expected 200 on product search, got ${response.status()}: ${await response.text()}`
      );
    }
    return ProductSearchResponseSchema.parse(await response.json());
  }

  async getAllProducts(): Promise<ProductSearchResponse> {
    return this.search('');
  }
}
