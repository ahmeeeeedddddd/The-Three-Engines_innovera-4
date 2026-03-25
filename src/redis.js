// src/redis.js
import { createClient } from 'redis';

const client = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });

client.on('error', (err) => console.error('[Redis] Client error:', err));

await client.connect();

/**
 * @param {string} key
 * @returns {string|null}
 */
export async function getCached(key) {
  return client.get(key);
}

/**
 * @param {string} key
 * @param {string} value
 * @param {number} ttlSeconds
 */
export async function setCached(key, value, ttlSeconds) {
  await client.set(key, value, { EX: ttlSeconds });
}

export default client;