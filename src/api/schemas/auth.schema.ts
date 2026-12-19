import { z } from 'zod';

export const RegisterResponseSchema = z.object({
  status: z.literal('success'),
  data: z.object({
    id: z.number().int().positive(),
    email: z.string().email(),
    role: z.string().min(1),
    isActive: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
});

export const LoginResponseSchema = z.object({
  authentication: z.object({
    token: z.string().min(20),
    bid: z.number().int().positive(),
    umail: z.string().email(),
  }),
});

export const WhoAmIResponseSchema = z.object({
  user: z.object({
    id: z.number().int().positive().optional(),
    email: z.string().email().optional(),
    lastLoginIp: z.string().optional(),
    profileImage: z.string().optional(),
  }),
});

export type RegisterResponse = z.infer<typeof RegisterResponseSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type WhoAmIResponse = z.infer<typeof WhoAmIResponseSchema>;
