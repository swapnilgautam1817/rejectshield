import { z } from 'zod';
import { loadRulePack } from '../rules/rulesLoader.js';
import { compareFields } from './compareFields.js';

const MERGED_IFSC_PREFIXES = ['ORBC', 'SYNB', 'UTBI', 'ALLA', 'CORP', 'ANDB', 'VIJB', 'DENB'];

export const CheckRulesInputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  documents: z.record(z.any()).default({}),
});

export const RuleEvaluationSchema = z.object({
  ruleId: z.string(),
  description: z.string(),
  severity: z.enum(['high', 'medium', 'low']),
  status: z.enum(['OK', 'PROBLEM', 'NEEDS CONFIRMATION']),
  reason: z.string(),
  fixSteps: z.array(z.string()),
  sourceUrl: z.string(),
  lastVerified: z.string(),
  confidence: z.enum(['verified', 'needs_verification']),
});

export const CheckRulesOutputSchema = z.object({
  section: z.enum(['pf', 'odisha-scholarship', 'education-loan']),
  title: z.string(),
  summary: z.object({
    ok: z.number().int().nonnegative(),
    problem: z.number().int().nonnegative(),
    needsConfirmation: z.number().int().nonnegative(),
  }),
  results: z.array(RuleEvaluationSchema),
});

function field(docs, docId, key) {
  const val = docs?.[docId]?.fields?.[key] ?? docs?.[docId]?.[key];
  return val === undefined || val === null ? '' : String(val).trim();
}

function hasDoc(docs, docId) {
  const entry = docs?.[docId];
  if (!entry) return false;
  if (entry.fileName) return true;
  const fieldsObj = entry.fields || entry;
  return Object.values(fieldsObj).some((v) => String(v || '').trim() !== '');
}

function evalPfRule(rule, docs) {
  const aadhaarName = field(docs, 'pf-aadhaar', 'fullName');
  const aadhaarDob = field(docs, 'pf-aadhaar', 'dob');
  const otpMobile = field(docs, 'pf-aadhaar', 'otpMobileActive');
  const uanName = field(docs, 'pf-uan', 'uanName');
  const uanDob = field(docs, 'pf-uan', 'dob');
  const uanActive = field(docs, 'pf-uan', 'uanActive');
  const aadhaarSeeded = field(docs, 'pf-uan', 'aadhaarSeeded');
  const panSeeded = field(docs, 'pf-uan', 'panSeeded');
  const bankSeeded = field(docs, 'pf-uan', 'bankSeeded');
  const exitUpdated = field(docs, 'pf-uan', 'dateOfExitUpdated');
  const newEmployer = field(docs, 'pf-uan', 'newEmployerContributing');
  const bankHolder = field(docs, 'pf-bank', 'holderName');
  const ifsc = field(docs, 'pf-bank', 'ifsc').toUpperCase();

  switch (rule.id) {
    case 'pf_uan_active': {
      if (uanActive === 'No') return { status: 'PROBLEM', reason: 'UAN is marked inactive.' };
      if (!field(docs, 'pf-uan', 'uanNumber') && !uanActive) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Confirm your UAN is active on the EPFO portal.' };
      }
      return { status: 'OK', reason: 'UAN details provided and active.' };
    }
    case 'pf_aadhaar_seeded': {
      if (aadhaarSeeded === 'No') {
        return { status: 'PROBLEM', reason: 'Aadhaar is not seeded and verified with your UAN.' };
      }
      if (!hasDoc(docs, 'pf-aadhaar')) {
        return { status: 'PROBLEM', reason: 'Aadhaar details are missing.' };
      }
      if (aadhaarSeeded === 'Yes') {
        return { status: 'OK', reason: 'Aadhaar is seeded and verified with UAN.' };
      }
      return { status: 'NEEDS CONFIRMATION', reason: 'Confirm Aadhaar shows Verified under EPFO Manage -> KYC.' };
    }
    case 'pf_pan_seeded': {
      if (panSeeded === 'No') return { status: 'PROBLEM', reason: 'PAN is not seeded with your UAN.' };
      if (!hasDoc(docs, 'pf-pan')) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Add PAN details or confirm PAN is seeded to avoid higher TDS.' };
      }
      return { status: 'OK', reason: 'PAN details present for UAN check.' };
    }
    case 'pf_bank_seeded_and_name': {
      if (bankSeeded === 'No') {
        return { status: 'PROBLEM', reason: 'Bank account is not seeded and verified in EPFO.' };
      }
      if (!bankHolder || !uanName) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Provide both bank holder name and UAN name to verify match.' };
      }
      const cmp = compareFields({ fieldType: 'name', valueA: bankHolder, valueB: uanName });
      if (cmp.status === 'match') {
        return { status: 'OK', reason: 'Bank account holder name matches UAN profile name.' };
      }
      return { status: 'PROBLEM', reason: cmp.reasons.join(' ') };
    }
    case 'pf_bank_ifsc_current': {
      if (!ifsc) return { status: 'PROBLEM', reason: 'Bank IFSC code is missing.' };
      if (MERGED_IFSC_PREFIXES.includes(ifsc.slice(0, 4))) {
        return { status: 'PROBLEM', reason: `IFSC "${ifsc}" belongs to a merged bank. Update to the current IFSC.` };
      }
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
        return { status: 'PROBLEM', reason: `IFSC "${ifsc}" does not match the 11-character IFSC format.` };
      }
      return { status: 'OK', reason: `IFSC "${ifsc}" follows valid format. Confirm branch is active.` };
    }
    case 'pf_name_dob_match': {
      if (!aadhaarName || !uanName) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Provide both Aadhaar and UAN names to compare.' };
      }
      const nameCmp = compareFields({ fieldType: 'name', valueA: aadhaarName, valueB: uanName });
      if (nameCmp.status !== 'match') {
        return { status: 'PROBLEM', reason: nameCmp.reasons.join(' ') };
      }
      if (aadhaarDob && uanDob) {
        const dobCmp = compareFields({ fieldType: 'date', valueA: aadhaarDob, valueB: uanDob });
        if (dobCmp.status !== 'match') {
          return { status: 'PROBLEM', reason: dobCmp.reasons.join(' ') };
        }
      }
      return { status: 'OK', reason: 'Name and date of birth match between Aadhaar and UAN.' };
    }
    case 'pf_date_of_exit_and_single_employer': {
      if (exitUpdated === 'No' || newEmployer === 'Yes') {
        return {
          status: 'PROBLEM',
          reason:
            newEmployer === 'Yes'
              ? 'A new employer is contributing to the same UAN.'
              : 'Date of Exit is not updated in EPFO.',
        };
      }
      if (exitUpdated === 'Yes' && newEmployer === 'No') {
        return { status: 'OK', reason: 'Date of Exit updated and no new employer is contributing.' };
      }
      return { status: 'NEEDS CONFIRMATION', reason: 'Confirm Date of Exit is marked and no new employer contributes.' };
    }
    case 'pf_aadhaar_otp_mobile': {
      if (otpMobile === 'No') {
        return { status: 'PROBLEM', reason: 'Aadhaar-linked mobile is required for OTP verification.' };
      }
      if (otpMobile === 'Yes') return { status: 'OK', reason: 'Aadhaar-linked mobile is active for OTP.' };
      return { status: 'NEEDS CONFIRMATION', reason: 'Confirm your Aadhaar-linked phone number can receive OTPs.' };
    }
    case 'pf_employer_only_if_needed': {
      const nameNeedsFix =
        aadhaarName && uanName && compareFields({ fieldType: 'name', valueA: aadhaarName, valueB: uanName }).status !== 'match';
      if (aadhaarSeeded === 'No' || nameNeedsFix) {
        return {
          status: 'NEEDS CONFIRMATION',
          reason: 'Employer help may be needed only if Aadhaar is unlinked or a Joint Declaration correction is required.',
        };
      }
      return {
        status: 'OK',
        reason: 'Aadhaar and profile look aligned; employer action is not needed for bank seeding.',
      };
    }
    default:
      return { status: 'NEEDS CONFIRMATION', reason: 'Please confirm this requirement.' };
  }
}

function evalOdishaRule(rule, docs) {
  const aadhaarName = field(docs, 'os-aadhaar', 'fullName');
  const bankName = field(docs, 'os-bank', 'holderName');
  const ownAccount = field(docs, 'os-bank', 'isOwnAccount');
  const npciConfirmed = field(docs, 'os-bank', 'npciSeededConfirmed');
  const casteIssuer = field(docs, 'os-caste', 'issuingAuthority');
  const casteName = field(docs, 'os-caste', 'studentName');
  const incomeYear = field(docs, 'os-income', 'financialYear');
  const incomeName = field(docs, 'os-income', 'studentName');
  const resName = field(docs, 'os-residence', 'studentName');
  const portalReg = field(docs, 'os-admission', 'portalRegistered');
  const claimingHostel = field(docs, 'os-hostel', 'claimingHostel');

  switch (rule.id) {
    case 'os_aadhaar':
      return hasDoc(docs, 'os-aadhaar')
        ? { status: 'OK', reason: 'Aadhaar details provided.' }
        : { status: 'PROBLEM', reason: 'Aadhaar card is required.' };
    case 'os_bank_passbook_dbt': {
      if (ownAccount && ownAccount !== 'Yes') {
        return { status: 'PROBLEM', reason: 'Bank account must be in the student’s own name.' };
      }
      if (npciConfirmed === 'No') {
        return { status: 'PROBLEM', reason: 'Bank account must be Aadhaar/NPCI seeded and DBT-enabled.' };
      }
      if (npciConfirmed === 'Yes (Have Screenshot)' || hasDoc(docs, 'os-npci')) {
        return { status: 'OK', reason: 'Student-owned account and NPCI/DBT status confirmed.' };
      }
      return {
        status: 'NEEDS CONFIRMATION',
        reason: 'Passbook first page does not show DBT status. Upload NPCI status screenshot or confirm.',
      };
    }
    case 'os_caste_certificate': {
      if (!hasDoc(docs, 'os-caste')) return { status: 'PROBLEM', reason: 'Caste certificate is missing.' };
      if (casteIssuer && !/tahasildar|tehsildar/i.test(casteIssuer)) {
        return { status: 'PROBLEM', reason: `Issuer "${casteIssuer}" must be a Tahasildar.` };
      }
      return { status: 'OK', reason: 'Tahasildar caste certificate provided.' };
    }
    case 'os_income_certificate': {
      if (!hasDoc(docs, 'os-income')) return { status: 'PROBLEM', reason: 'Income certificate is missing.' };
      if (!incomeYear || !/2025|2026/.test(incomeYear)) {
        return { status: 'PROBLEM', reason: `Income certificate year "${incomeYear || 'unknown'}" is not from the latest financial year.` };
      }
      return { status: 'OK', reason: `Income certificate (${incomeYear}) is current.` };
    }
    case 'os_residence_certificate':
      return hasDoc(docs, 'os-residence')
        ? { status: 'OK', reason: 'Residence certificate provided.' }
        : { status: 'PROBLEM', reason: 'Residence certificate is missing.' };
    case 'os_previous_marksheet':
      return hasDoc(docs, 'os-marksheet')
        ? { status: 'OK', reason: 'Previous marksheet provided.' }
        : { status: 'PROBLEM', reason: 'Previous marksheet is missing.' };
    case 'os_admission_fee_receipt':
      return hasDoc(docs, 'os-admission')
        ? { status: 'OK', reason: 'Admission and fee receipt provided.' }
        : { status: 'PROBLEM', reason: 'Admission and fee receipt is missing.' };
    case 'os_institution_registered':
      if (portalReg === 'Yes') {
        return { status: 'OK', reason: 'Confirmed institution is registered on scholarship.odisha.gov.in.' };
      }
      return {
        status: 'NEEDS CONFIRMATION',
        reason: 'Confirm with your college that the institution is registered on scholarship.odisha.gov.in.',
      };
    case 'os_hostel_certificate':
      if (claimingHostel === 'Yes' && !field(docs, 'os-hostel', 'hostelName')) {
        return { status: 'PROBLEM', reason: 'Hostel certificate details needed when claiming hosteller benefits.' };
      }
      return { status: 'OK', reason: 'Hostel certificate only needed if claiming hosteller benefits.' };
    case 'os_name_consistent': {
      const names = [aadhaarName, bankName, casteName, incomeName, resName].filter(Boolean);
      if (names.length < 2) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Provide names from Aadhaar, bank, and certificates to compare.' };
      }
      const baseline = names[0];
      for (let i = 1; i < names.length; i++) {
        const cmp = compareFields({ fieldType: 'name', valueA: baseline, valueB: names[i] });
        if (cmp.status !== 'match') {
          return { status: 'PROBLEM', reason: cmp.reasons.join(' ') };
        }
      }
      return { status: 'OK', reason: 'Student name is consistent across Aadhaar, bank, and certificates.' };
    }
    case 'os_one_application_per_scheme':
      return {
        status: 'NEEDS CONFIRMATION',
        reason: 'Confirm you are submitting only one application per scheme.',
      };
    case 'os_file_limits':
      return {
        status: 'NEEDS CONFIRMATION',
        reason: 'File size and format limits vary by source; verify exact limits on scholarship.odisha.gov.in.',
      };
    default:
      return { status: 'NEEDS CONFIRMATION', reason: 'Please confirm this requirement.' };
  }
}

function evalLoanRule(rule, docs) {
  const studentName = field(docs, 'el-student-id', 'studentName');
  const studentDob = field(docs, 'el-student-id', 'dob');
  const markName = field(docs, 'el-marksheets', 'studentName');
  const markDob = field(docs, 'el-marksheets', 'dob');

  switch (rule.id) {
    case 'el_student_coapplicant_kyc':
      return hasDoc(docs, 'el-student-id') && hasDoc(docs, 'el-coapp-id')
        ? { status: 'OK', reason: 'Student and co-applicant Aadhaar/PAN details provided.' }
        : { status: 'PROBLEM', reason: 'Aadhaar and PAN of both student and co-applicant are required.' };
    case 'el_marksheets_10_12':
      return hasDoc(docs, 'el-marksheets')
        ? { status: 'OK', reason: 'Class 10 and 12 marksheet details provided.' }
        : { status: 'PROBLEM', reason: 'Class 10 and 12 marksheets are required.' };
    case 'el_admission_letter':
    case 'el_fee_structure':
      return hasDoc(docs, 'el-admission')
        ? { status: 'OK', reason: 'Admission letter and fee structure details provided.' }
        : { status: 'PROBLEM', reason: 'Admission letter and fee structure are required.' };
    case 'el_entrance_exam':
      return hasDoc(docs, 'el-entrance')
        ? { status: 'OK', reason: 'Entrance exam details provided.' }
        : { status: 'NEEDS CONFIRMATION', reason: 'Include entrance exam scorecard if your admission required an entrance test.' };
    case 'el_coapplicant_income_bank':
      return hasDoc(docs, 'el-income')
        ? { status: 'OK', reason: 'Co-applicant income proof and bank statements provided.' }
        : { status: 'PROBLEM', reason: 'Co-applicant income proof and bank statements are required.' };
    case 'el_name_dob_consistent': {
      if (!studentName || !markName) {
        return { status: 'NEEDS CONFIRMATION', reason: 'Provide student name and DOB on ID and marksheets to compare.' };
      }
      const nameCmp = compareFields({ fieldType: 'name', valueA: studentName, valueB: markName });
      if (nameCmp.status !== 'match') {
        return { status: 'PROBLEM', reason: nameCmp.reasons.join(' ') };
      }
      if (studentDob && markDob) {
        const dobCmp = compareFields({ fieldType: 'date', valueA: studentDob, valueB: markDob });
        if (dobCmp.status !== 'match') {
          return { status: 'PROBLEM', reason: dobCmp.reasons.join(' ') };
        }
      }
      return { status: 'OK', reason: 'Student name and date of birth match across documents.' };
    }
    case 'el_collateral_and_institution_limit':
      // Always returns NEEDS CONFIRMATION per rule specification
      return {
        status: 'NEEDS CONFIRMATION',
        reason:
          'Sources conflict on collateral-free limits (Rs 7.5 lakh vs Rs 10 lakh) and eligible-institution status. Confirm directly with your bank and the PM-Vidyalaxmi portal.',
      };
    default:
      return { status: 'NEEDS CONFIRMATION', reason: 'Please confirm this requirement.' };
  }
}

export function checkRules(input) {
  const parsed = CheckRulesInputSchema.parse(input);
  const pack = loadRulePack(parsed.section);

  const evaluator =
    parsed.section === 'pf'
      ? evalPfRule
      : parsed.section === 'odisha-scholarship'
      ? evalOdishaRule
      : evalLoanRule;

  const results = pack.rules.map((rule) => {
    const outcome = evaluator(rule, parsed.documents);
    return {
      ruleId: rule.id,
      description: rule.description,
      severity: rule.severity,
      status: outcome.status,
      reason: outcome.reason,
      fixSteps: rule.fixSteps,
      sourceUrl: rule.sourceUrl,
      lastVerified: rule.lastVerified,
      confidence: rule.confidence,
    };
  });

  const summary = {
    ok: results.filter((r) => r.status === 'OK').length,
    problem: results.filter((r) => r.status === 'PROBLEM').length,
    needsConfirmation: results.filter((r) => r.status === 'NEEDS CONFIRMATION').length,
  };

  return CheckRulesOutputSchema.parse({
    section: pack.section,
    title: pack.title,
    summary,
    results,
  });
}
