import { z } from 'zod';
import { loadRulePack } from '../rules/rulesLoader.js';

export const GetFixStepsInputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  failedRuleIds: z.array(z.string()).default([]),
});

export const GetFixStepsOutputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  orderedSteps: z.array(
    z.object({
      ruleId: z.string(),
      severity: z.enum(['high', 'medium', 'low']),
      description: z.string(),
      fixSteps: z.array(z.string()),
      sourceUrl: z.string(),
      confidence: z.enum(['verified', 'needs_verification']),
    })
  ),
});

const SEVERITY_RANK = { high: 0, medium: 1, low: 2 };

export function getFixSteps(input) {
  const parsed = GetFixStepsInputSchema.parse(input);
  const pack = loadRulePack(parsed.section);
  const idSet = new Set(parsed.failedRuleIds);

  const matched = pack.rules
    .filter((r) => idSet.has(r.id))
    .sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity])
    .map((r) => ({
      ruleId: r.id,
      severity: r.severity,
      description: r.description,
      fixSteps: r.fixSteps,
      sourceUrl: r.sourceUrl,
      confidence: r.confidence,
    }));

  return GetFixStepsOutputSchema.parse({
    section: pack.section,
    orderedSteps: matched,
  });
}
