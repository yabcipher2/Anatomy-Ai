import dotenv from 'dotenv';
import { z } from 'zod';
import type { SignOptions } from 'jsonwebtoken';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('5000'),
  API_VERSION: z.string().default('v1'),
  DATABASE_URL: z.string(),
  JWT_SECRET: z.string(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  GEMINI_API_KEY: z.string().optional(),
  AI_PROVIDER: z.enum(['gemini', 'openai', 'anthropic']).default('gemini'),
  RATE_LIMIT_WINDOW_MS: z.string().default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().default('100'),
  LOG_LEVEL: z.string().default('info'),
  // Optional comma-separated allowlist for direct/HLS media hosts.
  VIDEO_ALLOWED_HOSTS: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  throw new Error('Invalid environment variables');
}

/**
 * The string forms jsonwebtoken accepts for `expiresIn` (it parses them with
 * `ms`, e.g. "7d", "12h", "120"). The value is checked at startup so a typo
 * fails fast instead of when the first token is signed.
 */
type JwtExpiry = Extract<NonNullable<SignOptions['expiresIn']>, string>;
const JWT_EXPIRY_PATTERN = /^\d+(?:\.\d+)?(?:ms|s|m|h|d|w|y)?$/i;
const isJwtExpiry = (value: string): value is JwtExpiry => JWT_EXPIRY_PATTERN.test(value);

const jwtExpiresIn = parsed.data.JWT_EXPIRES_IN.trim();
if (!isJwtExpiry(jwtExpiresIn)) {
  console.error('❌ Invalid JWT_EXPIRES_IN:', parsed.data.JWT_EXPIRES_IN);
  throw new Error('Invalid JWT_EXPIRES_IN');
}

export const env = {
  ...parsed.data,
  /** Validated `expiresIn` value, typed for `jwt.sign` without a cast. */
  jwtExpiresIn,
  port: parseInt(parsed.data.PORT, 10),
  rateLimitWindowMs: parseInt(parsed.data.RATE_LIMIT_WINDOW_MS, 10),
  rateLimitMaxRequests: parseInt(parsed.data.RATE_LIMIT_MAX_REQUESTS, 10),
};
