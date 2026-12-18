import { FunctionTool } from '@google/adk';
import { z } from 'zod';
import { extractDocument, ExtractDocumentInputSchema } from './extractDocument.js';
import { compareFields, CompareFieldsInputSchema } from '../tools/compareFields.js';
import { checkRules, CheckRulesInputSchema } from '../tools/checkRules.js';
import { getFixSteps, GetFixStepsInputSchema } from '../tools/getFixSteps.js';
import { sanitizeMaskedPayload } from '../utils/privacy.js';

export const TOOL_RISK_LEVELS = {
  extract_document: 'low',
  compare_fields: 'low',
  check_rules: 'low',
  get_fix_steps: 'low',
  draft_letter: 'medium',
  save_report: 'medium',
};

export const DraftLetterInputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  recipientRole: z.string().min(1).describe('e.g. Previous Employer HR, College Nodal Officer, Bank Manager'),
  applicantName: z.string().min(1),
  issueSummary: z.string().min(1),
  language: z.enum(['en', 'hi', 'or']).default('en'),
});

export const SaveReportInputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  language: z.enum(['en', 'hi', 'or']).default('en'),
  summary: z.object({
    ok: z.number(),
    problem: z.number(),
    needsConfirmation: z.number(),
  }),
  results: z.array(z.any()),
  fixPlan: z.array(z.any()),
  maskedFields: z.record(z.any()).optional().default({}),
});

export function buildDraftLetter({ section, recipientRole, applicantName, issueSummary }) {
  const safeName = String(applicantName || 'Applicant').trim();
  const safeIssue = String(issueSummary || 'document alignment').trim();

  if (section === 'odisha-scholarship') {
    return {
      title: `Draft Letter to ${recipientRole}`,
      body: `To,\nThe ${recipientRole},\n\nSubject: Request for Odisha Post-Matric Scholarship Verification (${safeIssue})\n\nRespected Sir/Madam,\n\nI am applying for the Odisha Post-Matric Scholarship on scholarship.odisha.gov.in. Regarding ${safeIssue}, could you kindly verify and assist with the required update so my application is processed smoothly?\n\nThank you,\n${safeName}`,
    };
  }

  if (section === 'education-loan') {
    return {
      title: `Draft Letter to ${recipientRole}`,
      body: `To,\nThe ${recipientRole},\n\nSubject: Education Loan Document & PM-Vidyalaxmi Clarification (${safeIssue})\n\nDear Sir/Madam,\n\nI am applying for an education loan and would like to confirm the details regarding ${safeIssue}. Kindly advise on the exact requirement or collateral-free limit applicable.\n\nSincerely,\n${safeName}`,
    };
  }

  return {
    title: `Draft Letter to ${recipientRole}`,
    body: `To,\nThe ${recipientRole},\n\nSubject: Request for EPFO Joint Declaration / Profile Correction (${safeIssue})\n\nDear Team,\n\nBefore filing my PF claim under my UAN, I noticed an issue regarding ${safeIssue}. Kindly assist with a Joint Declaration / correction on the EPFO portal.\n\nThank you,\n${safeName}`,
  };
}

export function createRejectShieldTools({ store, userId = null, checkId = null } = {}) {
  const extractDocumentTool = new FunctionTool({
    name: 'extract_document',
    description:
      'Reads an uploaded image or PDF (or sanitizes manual fields) and returns structured fields with Aadhaar immediately masked to the last 4 digits.',
    parameters: ExtractDocumentInputSchema,
    execute: async (input) => {
      return extractDocument(input);
    },
  });

  const compareFieldsTool = new FunctionTool({
    name: 'compare_fields',
    description:
      'Deterministically compares names, dates, or IFSC/ID values handling case, initials, name order, spelling variations, and swapped day/month dates.',
    parameters: CompareFieldsInputSchema,
    execute: async (input) => {
      return compareFields(input);
    },
  });

  const checkRulesTool = new FunctionTool({
    name: 'check_rules',
    description:
      'Loads the official rule pack JSON for pf, odisha-scholarship, or education-loan and evaluates each rule into OK, PROBLEM, or NEEDS CONFIRMATION.',
    parameters: CheckRulesInputSchema,
    execute: async (input) => {
      return checkRules(input);
    },
  });

  const getFixStepsTool = new FunctionTool({
    name: 'get_fix_steps',
    description:
      'Returns ordered fix steps from the rule pack for a list of failed or unconfirmed rule IDs.',
    parameters: GetFixStepsInputSchema,
    execute: async (input) => {
      return getFixSteps(input);
    },
  });

  const draftLetterTool = new FunctionTool({
    name: 'draft_letter',
    description:
      'Medium-risk tool that drafts a correction or confirmation letter to HR, a college, or a bank. Requires explicit user approval before running.',
    parameters: DraftLetterInputSchema,
    requireConfirmation: true,
    execute: async (input) => {
      return buildDraftLetter(input);
    },
  });

  const saveReportTool = new FunctionTool({
    name: 'save_report',
    description:
      'Medium-risk tool that saves the masked report summary and fix plan to the database. Requires explicit user approval before running.',
    parameters: SaveReportInputSchema,
    requireConfirmation: true,
    execute: async (input) => {
      const disclaimer =
        'RejectShield checks common document rules to help you prepare. It does not guarantee official approval.';
      if (!store) {
        return { saved: false, reason: 'No database store attached.' };
      }
      const safeFields = sanitizeMaskedPayload(input.maskedFields || {});
      const { check, report } = await store.createCheckAndReport({
        userId,
        section: input.section,
        language: input.language,
        optInSave: true,
        maskedFields: safeFields,
        summary: input.summary,
        results: input.results,
        fixPlan: input.fixPlan,
        disclaimer,
      });
      await store.appendAuditLog({
        checkId: checkId || check.id,
        userId,
        action: 'save_report',
        riskLevel: 'medium',
        decision: 'approved',
        details: { reportId: report.id, section: input.section },
      });
      return { saved: true, checkId: check.id, reportId: report.id };
    },
  });

  return [
    extractDocumentTool,
    compareFieldsTool,
    checkRulesTool,
    getFixStepsTool,
    draftLetterTool,
    saveReportTool,
  ];
}
