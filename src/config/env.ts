import dotenv from 'dotenv';

dotenv.config();

export const env = {
  baseUrl: (process.env.BASE_URL ?? 'http://localhost:3000').replace(/\/+$/, ''),
  isCI: Boolean(process.env.CI && process.env.CI !== 'false'),
} as const;
