import Redis from 'ioredis';
import { env } from '../config/env';
import { logger } from './logger';

let redis: Redis | null = null;
let redisAvailable = false;
let unavailableLogged = false;

export function getRedis(): Redis | null {
  if (!redis) {
    redis = new Redis(env.redisUrl, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      enableOfflineQueue: false,
      retryStrategy: () => null, // do not reconnect-spam when Redis is down
      showFriendlyErrorStack: false,
    });

    redis.on('connect', () => {
      redisAvailable = true;
      unavailableLogged = false;
      logger.info('redis', 'connected');
    });

    redis.on('ready', () => {
      redisAvailable = true;
      logger.info('redis', 'ready');
    });

    // Swallow noisy reconnect errors — log once via connectRedis / first failure
    redis.on('error', () => {
      redisAvailable = false;
    });

    redis.on('close', () => {
      redisAvailable = false;
    });

    redis.on('end', () => {
      redisAvailable = false;
    });
  }
  return redis;
}

export async function connectRedis(): Promise<boolean> {
  const client = getRedis();
  if (!client) return false;
  try {
    if (client.status === 'wait' || client.status === 'end') {
      await client.connect();
    }
    const pong = await client.ping();
    redisAvailable = pong === 'PONG';
    if (redisAvailable) {
      logger.info('redis', 'cache enabled');
    }
    return redisAvailable;
  } catch {
    redisAvailable = false;
    if (!unavailableLogged) {
      unavailableLogged = true;
      logger.warn('redis', 'unavailable — dashboard will run without cache');
    }
    // Stop reconnect attempts so npm run dev stays quiet
    try {
      client.disconnect(false);
    } catch {
      // ignore
    }
    return false;
  }
}

export function isRedisReady() {
  return redisAvailable;
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  if (!redisAvailable || !redis) return null;
  try {
    const raw = await redis.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  if (!redisAvailable || !redis) return;
  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    // ignore cache write failures
  }
}

export async function cacheDel(pattern: string): Promise<void> {
  if (!redisAvailable || !redis) return;
  try {
    const keys = await redis.keys(pattern);
    if (keys.length) await redis.del(...keys);
  } catch {
    // ignore
  }
}
