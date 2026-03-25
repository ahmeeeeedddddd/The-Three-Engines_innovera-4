// src/activities.js
import { getCached, setCached } from './redis.js';
import { evaluate } from './ruleEngine.js';

export async function verifyIdentity(applicantId) {
  await new Promise((r) => setTimeout(r, 200));

  if (Math.random() < 0.1) {
    throw new Error('Identity check failed');
  }

  return { verified: true, applicantId };
}

export async function fetchCreditScore(applicantId) {
  const cacheKey = `credit:${applicantId}`;

  const cached = await getCached(cacheKey);
  if (cached !== null) {
    console.log(`[Redis] Cache hit for ${cacheKey}`);
    return JSON.parse(cached);
  }

  // Cache miss — generate a mock score
  const score = Math.floor(Math.random() * 251) + 600; // 600–850
  console.log(`[Redis] Cache miss for ${cacheKey}, generated score: ${score}`);

  await setCached(cacheKey, JSON.stringify(score), 60);
  return score;
}

export async function evaluateRules(facts) {
  const decision = await evaluate(facts);
  return decision;
}

export async function recordDecision(applicationId, decision) {
  const timestamp = new Date().toISOString();
  console.log(
    `[DECISION] applicationId=${applicationId} decision=${decision} timestamp=${timestamp}`
  );
  return { applicationId, decision, timestamp };
}