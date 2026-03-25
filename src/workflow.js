// src/workflow.js
import { proxyActivities } from '@temporalio/workflow';

const { verifyIdentity, fetchCreditScore, evaluateRules, recordDecision } =
  proxyActivities({
    startToCloseTimeout: '30s',
  });

const { evaluateRules: evaluateRulesFast, recordDecision: recordDecisionFast } =
  proxyActivities({
    startToCloseTimeout: '10s',
  });

export async function screeningWorkflow(application) {
  const { applicantId, income, debtAmount } = application;

  // Step 1 — identity check
  await verifyIdentity(applicantId);

  // Step 2 — credit score (cache-aside via Redis)
  const creditScore = await fetchCreditScore(applicantId);

  // Step 3 — rule evaluation
  const decision = await evaluateRulesFast({
    creditScore,
    income,
    debtAmount,
  });

  // Step 4 — record decision
  const result = await recordDecisionFast(applicantId, decision);

  return result;
}