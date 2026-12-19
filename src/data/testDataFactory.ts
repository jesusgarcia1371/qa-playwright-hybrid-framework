import crypto from 'node:crypto';

export interface TestUser {
  email: string;
  password: string;
  securityQuestionId: number;
  securityAnswer: string;
}

export interface ShippingAddress {
  country: string;
  name: string;
  mobileNumber: string;
  zipCode: string;
  streetAddress: string;
  city: string;
  state: string;
}

export interface PaymentCard {
  name: string;
  cardNumber: string;
  expiryMonth: string;
  expiryYear: string;
}

/**
 * Generates isolated, collision-free test data so every spec can run
 * atomically and in parallel without sharing mutable user state.
 */
export class TestDataFactory {
  static createUser(prefix = 'qa.user'): TestUser {
    const suffix = `${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    return {
      email: `${prefix}.${suffix}@example.com`,
      password: `QaPass!${crypto.randomInt(1000, 9999)}`,
      securityQuestionId: 1,
      securityAnswer: `Pet-${suffix}`,
    };
  }

  static createShippingAddress(): ShippingAddress {
    const randomNum = crypto.randomInt(100, 999);
    return {
      country: 'United States',
      name: `QA Tester ${randomNum}`,
      mobileNumber: `5551234${randomNum}`,
      zipCode: `90${randomNum}`,
      streetAddress: `${randomNum} Automation Blvd`,
      city: 'Austin',
      state: 'TX',
    };
  }

  static createPaymentCard(): PaymentCard {
    return {
      name: 'QA Automation',
      cardNumber: '4111111111111111',
      expiryMonth: '12',
      expiryYear: '2085',
    };
  }
}
