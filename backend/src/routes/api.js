import express from 'express';
import { z } from 'zod';
import { loadRulePack } from '../rules/rulesLoader.js';
import { checkRules } from '../tools/checkRules.js';
import { getFixSteps } from '../tools/getFixSteps.js';
import { compareFields } from '../tools/compareFields.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { sanitizeMaskedPayload } from '../utils/privacy.js';

const DISCLAIMER =
  'RejectShield checks common document rules to help you prepare. It does not guarantee official approval.';

const EvaluateBodySchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  language: z.enum(['en', 'hi', 'or']).default('en'),
  optInSave: z.boolean().default(false),
  documents: z.record(z.any()).default({}),
});

const AuditBodySchema = z.object({
  checkId: z.string().uuid().optional().nullable(),
  action: z.string().min(1).max(200),
  riskLevel: z.enum(['low', 'medium', 'high']).default('low'),
  decision: z.enum(['auto_ran', 'pending', 'approved', 'rejected', 'stopped', 'failed']),
  details: z.record(z.any()).optional().default({}),
});

export function createApiRouter(store) {
  const router = express.Router();

  router.get('/rules/:section', (req, res) => {
    try {
      const pack = loadRulePack(req.params.section);
      return res.json(pack);
    } catch {
      return res.status(404).json({ message: 'Rule pack not found.' });
    }
  });

  router.post('/tools/compare-fields', (req, res) => {
    try {
      const result = compareFields(req.body || {});
      return res.json(result);
    } catch (err) {
      return res.status(400).json({ message: err.message || 'Invalid comparison input.' });
    }
  });

  router.post('/checks/evaluate', optionalAuth, async (req, res, next) => {
    try {
      const parsed = EvaluateBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid check input.' });
      }

      const { section, language, optInSave, documents } = parsed.data;
      const maskedDocs = sanitizeMaskedPayload(documents);
      const evaluation = checkRules({ section, documents: maskedDocs });

      const failedOrConfirmIds = evaluation.results
        .filter((r) => r.status !== 'OK')
        .map((r) => r.ruleId);

      const fixPlanResult = getFixSteps({ section, failedRuleIds: failedOrConfirmIds });

      let savedIds = null;
      if (optInSave) {
        const { check, report } = await store.createCheckAndReport({
          userId: req.user?.id || null,
          section,
          language,
          optInSave: true,
          maskedFields: maskedDocs,
          summary: evaluation.summary,
          results: evaluation.results,
          fixPlan: fixPlanResult.orderedSteps,
          disclaimer: DISCLAIMER,
        });

        await store.appendAuditLog({
          checkId: check.id,
          userId: req.user?.id || null,
          action: 'check_rules_and_save_opted_in',
          riskLevel: 'low',
          decision: 'auto_ran',
          details: { section, summary: evaluation.summary },
        });

        savedIds = { checkId: check.id, reportId: report.id };
      }

      return res.json({
        ...evaluation,
        fixPlan: fixPlanResult.orderedSteps,
        disclaimer: DISCLAIMER,
        saved: Boolean(savedIds),
        ...(savedIds || {}),
      });
    } catch (err) {
      return next(err);
    }
  });

  router.post('/audit', optionalAuth, async (req, res, next) => {
    try {
      const parsed = AuditBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid audit entry.' });
      }
      const row = await store.appendAuditLog({
        ...parsed.data,
        userId: req.user?.id || null,
      });
      return res.status(201).json(row);
    } catch (err) {
      return next(err);
    }
  });

  router.get('/history', requireAuth, async (req, res, next) => {
    try {
      const reports = await store.listReportsForUser(req.user.id);
      return res.json({ reports });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/reports/:id', requireAuth, async (req, res, next) => {
    try {
      const report = await store.getReportById(req.params.id);
      if (!report || (report.user_id && report.user_id !== req.user.id)) {
        return res.status(404).json({ message: 'Report not found.' });
      }
      return res.json({ report });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
