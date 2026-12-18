import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const RULES_DIR = path.resolve(__dirname, '../../rules');

export const RuleSchema = z.object({
  id: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(['high', 'medium', 'low']),
  checkType: z.string().min(1),
  fixSteps: z.array(z.string().min(1)).min(1),
  sourceUrl: z.string().min(1),
  lastVerified: z.string().min(1),
  confidence: z.enum(['verified', 'needs_verification']),
});

export const RulePackSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  title: z.string().min(1),
  rules: z.array(RuleSchema).min(1),
});

const cache = new Map();

export function loadRulePack(section) {
  const clean = String(section || '').trim();
  if (!['pf', 'odisha-scholarship', 'education-loan'].includes(clean)) {
    throw new Error(`Unsupported rule pack section: "${section}"`);
  }
  if (cache.has(clean)) {
    return cache.get(clean);
  }
  const filePath = path.join(RULES_DIR, `${clean}.json`);
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = RulePackSchema.parse(JSON.parse(raw));
  cache.set(clean, parsed);
  return parsed;
}
