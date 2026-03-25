// src/ruleEngine.js
import { Engine } from 'json-rules-engine';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const { rules } = JSON.parse(
  readFileSync(resolve(__dirname, '../rules.json'), 'utf8')
);

const engine = new Engine(rules);

// Computed fact: derive debtToIncomeRatio from income + debtAmount
engine.addFact('debtToIncomeRatio', (params, almanac) =>
  almanac.factValue('debtAmount').then((debt) =>
    almanac.factValue('income').then((income) => debt / income)
  )
);

/**
 * @param {{ creditScore: number, income: number, debtAmount: number }} facts
 * @returns {Promise<'approved'|'referred'|'rejected'>}
 */
export async function evaluate(facts) {
  const { events } = await engine.run(facts);
  if (events.length === 0) return 'referred'; // safe fallback
  return events[0].type;
}