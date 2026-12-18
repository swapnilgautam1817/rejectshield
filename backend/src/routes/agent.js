import crypto from 'node:crypto';
import express from 'express';
import { z } from 'zod';
import { optionalAuth } from '../middleware/auth.js';
import { MAX_AGENT_STEPS, runAgentCheck } from '../agent/orchestrator.js';
import { extractDocument, ExtractDocumentInputSchema } from '../agent/extractDocument.js';
import {
  buildDraftLetter,
  DraftLetterInputSchema,
  SaveReportInputSchema,
} from '../agent/tools.js';
import { sanitizeMaskedPayload } from '../utils/privacy.js';

const RunAgentBodySchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  language: z.enum(['en', 'hi', 'or']).default('en'),
  goal: z.string().max(400).optional(),
  optInSave: z.boolean().default(false),
  documents: z.record(z.any()).default({}),
});

const ApproveBodySchema = z.object({
  checkId: z.string().uuid().optional().nullable(),
  tool: z.enum(['draft_letter', 'save_report']),
  decision: z.enum(['approved', 'rejected']),
  payload: z.record(z.any()).default({}),
});

const DISCLAIMER =
  'RejectShield checks common document rules to help you prepare. It does not guarantee official approval.';

export function createAgentRouter(store, { model } = {}) {
  const router = express.Router();
  const activeRuns = new Map();

  router.post('/extract', optionalAuth, async (req, res, next) => {
    try {
      const parsed = ExtractDocumentInputSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid document payload.' });
      }
      const result = await extractDocument(parsed.data);
      return res.json(result);
    } catch (err) {
      return next(err);
    }
  });

  router.post('/run', optionalAuth, async (req, res) => {
    const parsed = RunAgentBodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid agent run input.' });
    }

    const { section, language, goal, optInSave, documents } = parsed.data;
    const runId = crypto.randomUUID();
    const abortController = new AbortController();
    activeRuns.set(runId, abortController);

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const sendSse = (event, data) => {
      if (res.writableEnded) return;
      res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };

    res.on('close', () => {
      if (!res.writableFinished) {
        abortController.abort();
      }
      activeRuns.delete(runId);
    });

    sendSse('run_started', {
      runId,
      section,
      language,
      maxSteps: MAX_AGENT_STEPS,
    });

    try {
      const outcome = await runAgentCheck({
        store,
        section,
        language,
        goal,
        documents,
        optInSave,
        userId: req.user?.id || null,
        abortSignal: abortController.signal,
        model,
        emit: ({ type, data }) => sendSse(type, data),
      });

      sendSse('done', {
        runId,
        status: outcome.stopped ? 'stopped' : 'completed',
      });
    } catch (err) {
      sendSse('error', {
        runId,
        message: err?.message || 'Agent run failed.',
      });
    } finally {
      activeRuns.delete(runId);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  router.post('/stop/:runId', optionalAuth, async (req, res) => {
    const { runId } = req.params;
    const controller = activeRuns.get(runId);
    if (controller) {
      controller.abort();
      activeRuns.delete(runId);
    }

    await store.appendAuditLog({
      checkId: null,
      userId: req.user?.id || null,
      action: 'agent_run_stopped',
      riskLevel: 'low',
      decision: 'stopped',
      details: { runId },
    });

    return res.json({ ok: true, runId, status: 'stopped' });
  });

  router.post('/approve', optionalAuth, async (req, res, next) => {
    try {
      const parsed = ApproveBodySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Invalid approval payload.' });
      }

      const { checkId, tool, decision, payload } = parsed.data;

      if (decision === 'rejected') {
        await store.appendAuditLog({
          checkId: checkId || null,
          userId: req.user?.id || null,
          action: tool,
          riskLevel: 'medium',
          decision: 'rejected',
          details: {},
        });
        return res.json({ ok: true, tool, decision: 'rejected', executed: false });
      }

      if (tool === 'draft_letter') {
        const letterInput = DraftLetterInputSchema.safeParse(payload);
        if (!letterInput.success) {
          return res.status(400).json({ message: letterInput.error.issues[0]?.message || 'Invalid letter details.' });
        }
        const letter = buildDraftLetter(letterInput.data);
        await store.appendAuditLog({
          checkId: checkId || null,
          userId: req.user?.id || null,
          action: 'draft_letter',
          riskLevel: 'medium',
          decision: 'approved',
          details: { section: letterInput.data.section, recipientRole: letterInput.data.recipientRole },
        });
        return res.json({
          ok: true,
          tool: 'draft_letter',
          decision: 'approved',
          executed: true,
          result: letter,
        });
      }

      // save_report
      const saveInput = SaveReportInputSchema.safeParse(payload);
      if (!saveInput.success) {
        return res.status(400).json({ message: saveInput.error.issues[0]?.message || 'Invalid report payload.' });
      }

      const safeFields = sanitizeMaskedPayload(saveInput.data.maskedFields || {});
      const { check, report } = await store.createCheckAndReport({
        userId: req.user?.id || null,
        section: saveInput.data.section,
        language: saveInput.data.language,
        optInSave: true,
        maskedFields: safeFields,
        summary: saveInput.data.summary,
        results: saveInput.data.results,
        fixPlan: saveInput.data.fixPlan,
        disclaimer: DISCLAIMER,
      });

      await store.appendAuditLog({
        checkId: check.id,
        userId: req.user?.id || null,
        action: 'save_report',
        riskLevel: 'medium',
        decision: 'approved',
        details: { reportId: report.id, section: saveInput.data.section },
      });

      return res.json({
        ok: true,
        tool: 'save_report',
        decision: 'approved',
        executed: true,
        result: { checkId: check.id, reportId: report.id },
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}
