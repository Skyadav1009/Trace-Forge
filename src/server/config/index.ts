import dotenv from 'dotenv';
dotenv.config();

export interface AppConfig {
  port: number;
  nodeEnv: string;
  appUrl: string;
  jwtSecret: string;
  jwtRefreshSecret: string;
  jwtAccessExpiresIn: string;
  jwtRefreshExpiresIn: string;
  mongoUri: string;
  redisUrl: string;
  enableSsrfProtection: boolean;
  maxVirtualUsers: number;
  maxTestDurationSeconds: number;
}

export const config: AppConfig = {
  port: 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  jwtSecret: process.env.JWT_SECRET || 'traceforge-default-dev-secret-change-in-production',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'traceforge-default-dev-refresh-secret',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  mongoUri: process.env.MONGO_URI || '',
  redisUrl: process.env.REDIS_URL || '',
  enableSsrfProtection: process.env.ENABLE_SSRF_PROTECTION !== 'false',
  maxVirtualUsers: parseInt(process.env.MAX_VIRTUAL_USERS || '200', 10),
  maxTestDurationSeconds: parseInt(process.env.MAX_TEST_DURATION_SECONDS || '300', 10),
};
