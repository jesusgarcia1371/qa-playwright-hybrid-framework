import { APIRequestContext, APIResponse } from '@playwright/test';
import { PaymentCard, ShippingAddress } from '../../data/testDataFactory';
import {
  AddBasketItemResponseSchema,
  GetBasketResponse,
  GetBasketResponseSchema,
} from '../schemas/product.schema';

export class BasketApiClient {
  constructor(private readonly request: APIRequestContext) {}

  private authHeaders(token: string): Record<string, string> {
    return { Authorization: `Bearer ${token}` };
  }

  async addItemRaw(
    basketId: number,
    productId: number,
    quantity: number,
    token?: string
  ): Promise<APIResponse> {
    return this.request.post('/api/BasketItems/', {
      headers: token ? this.authHeaders(token) : undefined,
      data: {
        ProductId: productId,
        BasketId: String(basketId),
        quantity,
      },
    });
  }

  async addItem(
    basketId: number,
    productId: number,
    quantity: number,
    token: string
  ) {
    const response = await this.addItemRaw(basketId, productId, quantity, token);
    if (response.status() !== 200) {
      throw new Error(
        `Expected 200 adding basket item, got ${response.status()}: ${await response.text()}`
      );
    }
    return AddBasketItemResponseSchema.parse(await response.json());
  }

  async getBasketRaw(basketId: number, token?: string): Promise<APIResponse> {
    return this.request.get(`/rest/basket/${basketId}`, {
      headers: token ? this.authHeaders(token) : undefined,
    });
  }

  async getBasket(basketId: number, token: string): Promise<GetBasketResponse> {
    const response = await this.getBasketRaw(basketId, token);
    if (response.status() !== 200) {
      throw new Error(
        `Expected 200 fetching basket, got ${response.status()}: ${await response.text()}`
      );
    }
    return GetBasketResponseSchema.parse(await response.json());
  }

  async updateItemQuantity(
    basketItemId: number,
    quantity: number,
    token: string
  ): Promise<APIResponse> {
    return this.request.put(`/api/BasketItems/${basketItemId}`, {
      headers: this.authHeaders(token),
      data: { quantity },
    });
  }

  async removeItem(basketItemId: number, token: string): Promise<APIResponse> {
    return this.request.delete(`/api/BasketItems/${basketItemId}`, {
      headers: this.authHeaders(token),
    });
  }

  async createAddress(address: ShippingAddress, token: string): Promise<number> {
    const response = await this.request.post('/api/Addresss/', {
      headers: this.authHeaders(token),
      data: {
        country: address.country,
        fullName: address.name,
        mobileNum: Number(address.mobileNumber),
        zipCode: address.zipCode,
        streetAddress: address.streetAddress,
        city: address.city,
        state: address.state,
      },
    });
    if (response.status() !== 201) {
      throw new Error(
        `Expected 201 creating address, got ${response.status()}: ${await response.text()}`
      );
    }
    const body = (await response.json()) as { data: { id: number } };
    return body.data.id;
  }

  async createPaymentCard(card: PaymentCard, token: string): Promise<number> {
    const response = await this.request.post('/api/Cards/', {
      headers: this.authHeaders(token),
      data: {
        fullName: card.name,
        cardNum: Number(card.cardNumber),
        expMonth: Number(card.expiryMonth),
        expYear: Number(card.expiryYear),
      },
    });
    if (response.status() !== 201) {
      throw new Error(
        `Expected 201 creating card, got ${response.status()}: ${await response.text()}`
      );
    }
    const body = (await response.json()) as { data: { id: number } };
    return body.data.id;
  }
}
