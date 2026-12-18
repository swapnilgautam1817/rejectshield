import { getSectionById } from '../data/mockSections';
import { buildDraftLetterText } from './reportTemplates';

export function normalizeReportData(raw) {
  if (!raw) return null;

  const sectionId = raw.sectionId || raw.section || 'pf';
  const section = getSectionById(sectionId);
  const sectionTitleKey = raw.sectionTitleKey || section?.titleKey || 'section_pf_title';

  // Already normalized (from mockAgentRun / buildSampleReport)
  if (Array.isArray(raw.checks)) {
    return {
      ...raw,
      sectionId,
      sectionTitleKey,
      checks: raw.checks,
      fixPlan: Array.isArray(raw.fixPlan) ? raw.fixPlan : [],
      auditLog: Array.isArray(raw.auditLog) ? raw.auditLog : [],
    };
  }

  // Normalize backend /api/agent/run or DB reports table format
  const rawResults = Array.isArray(raw.results) ? raw.results : [];
  const checks = rawResults.map((r) => ({
    id: r.ruleId || r.id,
    status:
      r.status === 'OK'
        ? 'ok'
        : r.status === 'PROBLEM'
        ? 'problem'
        : 'confirm',
    title: r.description || r.title || r.ruleId,
    detail: r.reason || r.detail || '',
    confidence: r.confidence || 'needs_verification',
    sourceUrl: r.sourceUrl || 'TODO: official link',
    lastVerified: r.lastVerified || '',
  }));

  const rawFixPlan = Array.isArray(raw.fix_plan)
    ? raw.fix_plan
    : Array.isArray(raw.fixPlan)
    ? raw.fixPlan
    : [];

  const fixPlan = rawFixPlan.flatMap((item) => {
    if (typeof item === 'string') return [item];
    if (Array.isArray(item?.fixSteps)) return item.fixSteps;
    if (item?.description) return [item.description];
    return [];
  });

  const letterFallback = buildDraftLetterText(sectionId, checks);

  return {
    id: raw.id,
    checkId: raw.checkId || raw.check_id || null,
    sectionId,
    sectionTitleKey,
    isSample: Boolean(raw.isSample),
    createdAt: raw.createdAt || raw.created_at || new Date().toISOString(),
    summary: raw.summary || null,
    checks,
    rawResults,
    rawFixPlan,
    fixPlan,
    narrative: raw.narrative || '',
    disclaimer: raw.disclaimer || '',
    draftLetterTitle: raw.draftLetterTitle || letterFallback.title,
    draftLetterBody: raw.draftLetterBody || letterFallback.body,
    auditLog: Array.isArray(raw.auditLog) ? raw.auditLog : [],
  };
}
