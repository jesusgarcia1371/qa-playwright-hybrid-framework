import { z } from 'zod';

export const ProductSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  description: z.string(),
  price: z.number().nonnegative(),
  deluxePrice: z.number().nonnegative(),
  image: z.string().min(1),
  createdAt: z.string(),
  updatedAt: z.string(),
  deletedAt: z.string().nullable(),
});

export const ProductSearchResponseSchema = z.object({
  status: z.literal('success'),
  data: z.array(ProductSchema),
});

export const BasketItemSchema = z.object({
  id: z.number().int().positive(),
  ProductId: z.number().int().positive(),
  BasketId: z.union([z.number().int().positive(), z.string().min(1)]),
  quantity: z.number().int().positive(),
});

export const AddBasketItemResponseSchema = z.object({
  status: z.literal('success'),
  data: BasketItemSchema,
});

export const BasketProductSchema = ProductSchema.extend({
  BasketItem: BasketItemSchema,
});

export const GetBasketResponseSchema = z.object({
  status: z.literal('success'),
  data: z.object({
    id: z.number().int().positive(),
    coupon: z.string().nullable(),
    UserId: z.number().int().positive(),
    Products: z.array(BasketProductSchema),
  }),
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductSearchResponse = z.infer<typeof ProductSearchResponseSchema>;
export type GetBasketResponse = z.infer<typeof GetBasketResponseSchema>;
