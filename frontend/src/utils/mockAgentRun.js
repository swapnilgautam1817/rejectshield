import { getSectionById } from '../data/mockSections';
import { maskAadhaarToLast4 } from './mockExtract';

const MERGED_IFSC_PREFIXES = ['ORBC', 'SYNB', 'UTBI', 'ALLA', 'CORP', 'ANDB', 'VIJB', 'DENB'];

const TEXT = {
  en: {
    pfGoal: 'Check my PF withdrawal documents against EPFO KYC and exit rules.',
    pfPlan: [
      'Read documents and mask Aadhaar to the last 4 digits',
      'Compare name and date of birth across Aadhaar, bank, and UAN',
      'Check bank IFSC, Date of Exit, and active employer rules',
      'Build an ordered fix plan and optional Joint Declaration draft',
    ],
    osGoal: 'Check my Odisha Post-Matric Scholarship documents against portal rules.',
    osPlan: [
      'Read and mask Aadhaar and bank passbook details',
      'Compare student name across Aadhaar, bank, and certificates',
      'Check Tahasildar caste, latest income year, and DBT/portal confirmations',
      'Prepare an ordered fix plan and optional college letter',
    ],
    elGoal: 'Check my Education Loan documents for KYC match and bank readiness.',
    elPlan: [
      'Read and mask student and co-applicant KYC details',
      'Compare student name and date of birth against marksheets',
      'Check admission, fee structure, and collateral-free limit rules',
      'Prepare a confirmation checklist and optional bank query letter',
    ],
    retryTitle: 'Read Aadhaar photo (attempt 1)',
    retryObs: 'Photo unclear, retrying with enhanced contrast...',
    retrySuccessTitle: 'Read Aadhaar photo (retry)',
    retrySuccessObs: (name, last4) => `Recovered on retry. Read "${name}" and masked Aadhaar to ${last4}.`,
    compareTitle: 'Compare names across documents',
    rulesTitle: (label) => `Check ${label} rules`,
    fixStepsTitle: 'Build ordered fix plan',
    matchReason: 'Names match exactly.',
    partialReason: (a, b) => `Middle name or initial differs ("${a}" vs "${b}").`,
    mismatchReason: (a, b) => `Names do not match ("${a}" vs "${b}").`,
    missingReason: 'One of the names is missing.',
    ifscMerged: (ifsc, prefix) =>
      `IFSC "${ifsc}" belongs to a merged bank branch (${prefix}). Update to your current bank IFSC.`,
    ifscFormat: (ifsc) => `IFSC "${ifsc}" does not match the 11-character bank IFSC format.`,
    ifscOk: (ifsc) => `IFSC "${ifsc}" looks valid in format.`,
    ifscMissing: 'Bank IFSC code is missing.',
    stepsReady: (n) => `Prepared ${n} step-by-step action(s).`,
  },
  hi: {
    pfGoal: 'EPFO KYC और निकास नियमों के अनुसार मेरे PF निकासी दस्तावेज़ जांचें।',
    pfPlan: [
      'दस्तावेज़ पढ़ें और आधार को अंतिम 4 अंकों तक मास्क करें',
      'आधार, बैंक और UAN में नाम व जन्मतिथि की तुलना करें',
      'बैंक IFSC, निकास तिथि और सक्रिय नियोक्ता नियम जांचें',
      'क्रमबद्ध सुधार योजना और वैकल्पिक Joint Declaration मसौदा बनाएं',
    ],
    osGoal: 'पोर्टल नियमों के अनुसार मेरे ओडिशा पोस्ट-मैट्रिक छात्रवृत्ति दस्तावेज़ जांचें।',
    osPlan: [
      'आधार और बैंक पासबुक पढ़कर आधार मास्क करें',
      'आधार, बैंक और प्रमाणपत्रों में छात्र के नाम का मिलान करें',
      'तहसीलदार जाति, नवीनतम आय वर्ष और DBT/पोर्टल पुष्टि जांचें',
      'सुधार योजना और वैकल्पिक कॉलेज पत्र तैयार करें',
    ],
    elGoal: 'KYC मिलान और बैंक तैयारी के लिए मेरे शिक्षा ऋण दस्तावेज़ जांचें।',
    elPlan: [
      'छात्र और सह-आवेदक के KYC विवरण पढ़ें और मास्क करें',
      'अंकपत्रों से छात्र के नाम और जन्मतिथि का मिलान करें',
      'प्रवेश, शुल्क संरचना और बिना गारंटी सीमा नियम जांचें',
      'बैंक पुष्टि सूची और वैकल्पिक बैंक पत्र तैयार करें',
    ],
    retryTitle: 'आधार फ़ोटो पढ़ना (प्रयास 1)',
    retryObs: 'फ़ोटो धुंधली है, साफ़ करके फिर प्रयास कर रहे हैं...',
    retrySuccessTitle: 'आधार फ़ोटो पढ़ना (पुनः प्रयास)',
    retrySuccessObs: (name, last4) => `पुनः प्रयास सफल। "${name}" पढ़ा और आधार ${last4} पर मास्क किया।`,
    compareTitle: 'दस्तावेज़ों में नामों का मिलान करें',
    rulesTitle: (label) => `${label} नियमों की जांच करें`,
    fixStepsTitle: 'क्रमबद्ध सुधार योजना बनाएं',
    matchReason: 'नाम बिल्कुल मेल खाते हैं।',
    partialReason: (a, b) => `मध्य नाम या अक्षर अलग है ("${a}" बनाम "${b}")।`,
    mismatchReason: (a, b) => `नाम मेल नहीं खाते ("${a}" बनाम "${b}")।`,
    missingReason: 'एक नाम अधूरा है।',
    ifscMerged: (ifsc, prefix) =>
      `IFSC "${ifsc}" पुराने विलय हुए बैंक (${prefix}) का है। नया बैंक IFSC अपडेट करें।`,
    ifscFormat: (ifsc) => `IFSC "${ifsc}" सही 11-अक्षर प्रारूप में नहीं है।`,
    ifscOk: (ifsc) => `IFSC "${ifsc}" सही प्रारूप में है।`,
    ifscMissing: 'बैंक IFSC कोड नहीं दिया गया है।',
    stepsReady: (n) => `${n} सरल सुधार कदम तैयार किए गए।`,
  },
  or: {
    pfGoal: 'EPFO KYC ଏବଂ ଚାକିରି ଛାଡ଼ିବା ନିୟମ ଅନୁଯାୟୀ ମୋ PF କାଗଜପତ୍ର ଯାଞ୍ଚ କରନ୍ତୁ।',
    pfPlan: [
      'କାଗଜପତ୍ର ପଢ଼ନ୍ତୁ ଏବଂ ଆଧାରକୁ ଶେଷ ୪ ଅଙ୍କରେ ମାସ୍କ କରନ୍ତୁ',
      'ଆଧାର, ବ୍ୟାଙ୍କ ଓ UAN ରେ ନାମ ଏବଂ ଜନ୍ମ ତାରିଖ ମିଳାନ୍ତୁ',
      'ବ୍ୟାଙ୍କ IFSC, ଛାଡ଼ିବା ତାରିଖ ଏବଂ ନିୟମ ଯାଞ୍ଚ କରନ୍ତୁ',
      'ସମାଧାନ ଯୋଜନା ଓ ବୈକଳ୍ପିକ Joint Declaration ଚିଠି ତିଆରି କରନ୍ତୁ',
    ],
    osGoal: 'ପୋର୍ଟାଲ୍ ନିୟମ ଅନୁଯାୟୀ ମୋ ଓଡ଼ିଶା ଛାତ୍ରବୃତ୍ତି କାଗଜପତ୍ର ଯାଞ୍ଚ କରନ୍ତୁ।',
    osPlan: [
      'ଆଧାର ଓ ବ୍ୟାଙ୍କ ପାସବୁକ୍ ପଢ଼ି ଆଧାର ମାସ୍କ କରନ୍ତୁ',
      'ଆଧାର, ବ୍ୟାଙ୍କ ଓ ସାର୍ଟିଫିକେଟ୍ ରେ ଛାତ୍ରଙ୍କ ନାମ ମିଳାନ୍ତୁ',
      'ତହସିଲଦାର ଜାତି, ନୂତନ ଆୟ ବର୍ଷ ଓ DBT/ପୋର୍ଟାଲ୍ ସ୍ଥିତି ଯାଞ୍ଚ କରନ୍ତୁ',
      'ସମାଧାନ ଯୋଜନା ଓ ବୈକଳ୍ପିକ କଲେଜ ଚିଠି ପ୍ରସ୍ତୁତ କରନ୍ତୁ',
    ],
    elGoal: 'KYC ମେଳ ଓ ବ୍ୟାଙ୍କ ପ୍ରସ୍ତୁତି ପାଇଁ ମୋ ଶିକ୍ଷା ଋଣ କାଗଜପତ୍ର ଯାଞ୍ଚ କରନ୍ତୁ।',
    elPlan: [
      'ଛାତ୍ର ଓ ସହ-ଆବେଦନକାରୀଙ୍କ KYC ପଢ଼ି ମାସ୍କ କରନ୍ତୁ',
      'ମାର୍କସିଟ୍ ସହିତ ଛାତ୍ରଙ୍କ ନାମ ଓ ଜନ୍ମ ତାରିଖ ମିଳାନ୍ତୁ',
      'ଆଡମିଶନ, ଫି ଗଠନ ଓ ଋଣ ସୀମା ନିୟମ ଯାଞ୍ଚ କରନ୍ତୁ',
      'ବ୍ୟାଙ୍କ ନିଶ୍ଚିତକରଣ ତାଲିକା ଓ ବୈକଳ୍ପିକ ଚିଠି ପ୍ରସ୍ତୁତ କରନ୍ତୁ',
    ],
    retryTitle: 'ଆଧାର ଫଟୋ ପଢ଼ା (ପ୍ରଥମ ଚେଷ୍ଟା)',
    retryObs: 'ଫଟୋ ଅସ୍ପଷ୍ଟ ଅଛି, ସ୍ପଷ୍ଟ କରି ପୁଣି ଚେଷ୍ଟା କରୁଛୁ...',
    retrySuccessTitle: 'ଆଧାର ଫଟୋ ପଢ଼ା (ପୁଣି ଚେଷ୍ଟା)',
    retrySuccessObs: (name, last4) => `ପୁଣି ଚେଷ୍ଟାରେ ସଫଳ। "${name}" ପଢ଼ି ଆଧାର ${last4} ମାସ୍କ ହେଲା।`,
    compareTitle: 'କାଗଜପତ୍ରରେ ନାମ ମିଳାନ୍ତୁ',
    rulesTitle: (label) => `${label} ନିୟମ ଯାଞ୍ଚ କରନ୍ତୁ`,
    fixStepsTitle: 'କ୍ରମାନୁସାରେ ସମାଧାନ ଯୋଜନା ତିଆରି କରନ୍ତୁ',
    matchReason: 'ନାମ ସମ୍ପୂର୍ଣ୍ଣ ମେଳ ଖାଉଛି।',
    partialReason: (a, b) => `ମଝି ନାମ ବା ଅକ୍ଷର ଅଲଗା ଅଛି ("${a}" ବନାମ "${b}")।`,
    mismatchReason: (a, b) => `ନାମ ମେଳ ଖାଉନାହିଁ ("${a}" ବନାମ "${b}")।`,
    missingReason: 'ଗୋଟିଏ ନାମ ଦିଆଯାଇନାହିଁ।',
    ifscMerged: (ifsc, prefix) =>
      `IFSC "${ifsc}" ପୁରୁଣା ମିଶ୍ରିତ ବ୍ୟାଙ୍କ (${prefix}) ର ଅଟେ। ନୂଆ IFSC ଅପଡେଟ୍ କରନ୍ତୁ।`,
    ifscFormat: (ifsc) => `IFSC "${ifsc}" ସଠିକ୍ ୧୧-ଅକ୍ଷର ଫର୍ମାଟ୍ ରେ ନାହିଁ।`,
    ifscOk: (ifsc) => `IFSC "${ifsc}" ଠିକ୍ ଫର୍ମାଟ୍ ରେ ଅଛି।`,
    ifscMissing: 'ବ୍ୟାଙ୍କ IFSC କୋଡ୍ ଦିଆଯାଇନାହିଁ।',
    stepsReady: (n) => `${n}ଟି ସହଜ ସମାଧାନ ପଦକ୍ଷେପ ପ୍ରସ୍ତୁତ ହେଲା।`,
  },
};

function normalizeName(name) {
  return String(name || '')
    .trim()
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

function compareNames(a, b, copy) {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return { status: 'missing', reason: copy.missingReason };
  if (na === nb) return { status: 'match', reason: copy.matchReason };

  const partsA = na.split(' ');
  const partsB = nb.split(' ');
  if (partsA[0] === partsB[0] && partsA[partsA.length - 1] === partsB[partsB.length - 1]) {
    return { status: 'partial', reason: copy.partialReason(a, b) };
  }
  return { status: 'mismatch', reason: copy.mismatchReason(a, b) };
}

function checkIfsc(ifsc, copy) {
  const clean = String(ifsc || '').trim().toUpperCase();
  if (!clean) return { status: 'missing', reason: copy.ifscMissing };
  const prefix = clean.slice(0, 4);
  if (MERGED_IFSC_PREFIXES.includes(prefix)) {
    return { status: 'problem', reason: copy.ifscMerged(clean, prefix) };
  }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(clean)) {
    return { status: 'problem', reason: copy.ifscFormat(clean) };
  }
  return { status: 'ok', reason: copy.ifscOk(clean) };
}

export function buildAgentScenario(sectionId = 'pf', rawDocStates = {}, language = 'en') {
  const section = getSectionById(sectionId) || getSectionById('pf');
  const docStates = rawDocStates || {};
  const copy = TEXT[language] || TEXT.en;

  const getField = (docId, key, fallback = '') => {
    const val = docStates[docId]?.fields?.[key];
    return val !== undefined && String(val).trim() !== '' ? String(val).trim() : fallback;
  };

  if (section.id === 'odisha-scholarship') {
    const aadhaarName = getField('os-aadhaar', 'fullName', 'Subham Mohanty');
    const aadhaarLast4 = maskAadhaarToLast4(getField('os-aadhaar', 'aadhaarLast4', '7731'));
    const bankName = getField('os-bank', 'holderName', aadhaarName);
    const ownAccount = getField('os-bank', 'isOwnAccount', 'Yes');
    const npciStatus = getField('os-bank', 'npciSeededConfirmed', 'Not Confirmed Yet');
    const casteAuth = getField('os-caste', 'issuingAuthority', 'Tahasildar, Cuttack');
    const incomeYear = getField('os-income', 'financialYear', '2022-23');
    const portalReg = getField('os-admission', 'portalRegistered', 'Need to Confirm');

    const nameCmp = compareNames(aadhaarName, bankName, copy);
    const isLatestIncome = /2025|2026/.test(incomeYear);
    const isTahasildar = /tahasildar|tehsildar/i.test(casteAuth);

    const checks = [
      {
        id: 'os-name-check',
        status: nameCmp.status === 'match' ? 'ok' : 'problem',
        title: 'Name Match Across Aadhaar & Bank',
        detail:
          nameCmp.status === 'match'
            ? `Name "${aadhaarName}" matches your bank passbook (${aadhaarLast4}).`
            : `${nameCmp.reason} Keep the exact same spelling on Aadhaar, bank, and certificates.`,
      },
      {
        id: 'os-bank-own',
        status: ownAccount === 'Yes' ? 'ok' : 'problem',
        title: 'Bank Account in Student’s Own Name',
        detail:
          ownAccount === 'Yes'
            ? 'Bank account is in the student’s own name.'
            : 'Scholarship accounts must be in the student’s own name, not a parent’s account.',
      },
      {
        id: 'os-npci-dbt',
        status: npciStatus === 'Yes (Have Screenshot)' ? 'ok' : 'confirm',
        title: 'Aadhaar / NPCI Seeding & DBT Status',
        detail:
          npciStatus === 'Yes (Have Screenshot)'
            ? 'Confirmed Aadhaar/NPCI DBT seeding is active.'
            : 'DBT/NPCI seeding cannot be read from a passbook photo. Check NPCI status and confirm.',
      },
      {
        id: 'os-caste-income',
        status: isTahasildar && isLatestIncome ? 'ok' : 'problem',
        title: 'Tahasildar Caste & Latest Income Certificate',
        detail:
          isTahasildar && isLatestIncome
            ? `Caste issued by "${casteAuth}" and income year "${incomeYear}" look current.`
            : !isLatestIncome
            ? `Income certificate year "${incomeYear}" appears older than the latest financial year.`
            : `Caste certificate issuer "${casteAuth}" should clearly show Tahasildar.`,
      },
      {
        id: 'os-portal-reg',
        status: portalReg === 'Yes' ? 'ok' : 'confirm',
        title: 'Institution Registered on Odisha Scholarship Portal',
        detail:
          portalReg === 'Yes'
            ? 'Confirmed institution is registered on scholarship.odisha.gov.in.'
            : 'Please confirm with your college office that your institution is registered on scholarship.odisha.gov.in.',
      },
    ];

    const fixPlan = [];
    if (nameCmp.status !== 'match') {
      fixPlan.push('Correct the spelling mismatch between your Aadhaar and bank passbook first.');
    }
    if (!isLatestIncome) {
      fixPlan.push('Obtain a fresh income certificate for the current financial year before applying.');
    }
    if (npciStatus !== 'Yes (Have Screenshot)') {
      fixPlan.push('Verify Aadhaar DBT/NPCI seeding at your bank or NPCI portal and save a screenshot.');
    }
    if (portalReg !== 'Yes') {
      fixPlan.push('Confirm with your college nodal officer that your institution is listed on scholarship.odisha.gov.in.');
    }
    if (fixPlan.length === 0) {
      fixPlan.push('Keep clear scans ready and submit one application per scheme.');
    }

    const traceSteps = [
      {
        id: 'step-1',
        tool: 'extract_document',
        finalStatus: 'failed',
        title: copy.retryTitle,
        inputSummary: `Aadhaar Card (${aadhaarLast4})`,
        observation: copy.retryObs,
        docTitle: 'Aadhaar Card',
        previewUrl: docStates['os-aadhaar']?.previewUrl || '',
        docFields: [
          { key: 'fullName', label: 'Student Name', value: aadhaarName },
          { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
        ],
        highlightFieldKey: 'fullName',
        highlightStatus: 'problem',
      },
      {
        id: 'step-1b',
        tool: 'extract_document',
        finalStatus: 'done',
        title: copy.retrySuccessTitle,
        inputSummary: `Aadhaar Card (${aadhaarLast4})`,
        observation: copy.retrySuccessObs(aadhaarName, aadhaarLast4),
        docTitle: 'Aadhaar Card',
        previewUrl: docStates['os-aadhaar']?.previewUrl || '',
        docFields: [
          { key: 'fullName', label: 'Student Name', value: aadhaarName },
          { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
        ],
        highlightFieldKey: 'fullName',
        highlightStatus: 'ok',
      },
      {
        id: 'step-2',
        tool: 'compare_fields',
        finalStatus: 'done',
        title: copy.compareTitle,
        inputSummary: `"${aadhaarName}" vs "${bankName}"`,
        observation: nameCmp.reason,
        docTitle: 'Bank Passbook (First Page)',
        previewUrl: docStates['os-bank']?.previewUrl || '',
        docFields: [
          { key: 'holderName', label: 'Account Holder Name', value: bankName },
          { key: 'isOwnAccount', label: 'Own Account', value: ownAccount },
          { key: 'npciSeededConfirmed', label: 'DBT / NPCI', value: npciStatus },
        ],
        highlightFieldKey: 'holderName',
        highlightStatus: nameCmp.status === 'match' ? 'ok' : 'problem',
      },
      {
        id: 'step-3',
        tool: 'check_rules',
        finalStatus: 'done',
        title: copy.rulesTitle('Odisha Scholarship'),
        inputSummary: `Income FY ${incomeYear}, Caste (${casteAuth})`,
        observation: isLatestIncome
          ? 'Income year looks current; DBT & portal checks flagged.'
          : `Flagged income year "${incomeYear}" and NPCI DBT confirmation.`,
        docTitle: 'Income Certificate',
        previewUrl: docStates['os-income']?.previewUrl || '',
        docFields: [
          { key: 'studentName', label: 'Student Name', value: aadhaarName },
          { key: 'financialYear', label: 'Financial Year', value: incomeYear },
        ],
        highlightFieldKey: 'financialYear',
        highlightStatus: isLatestIncome ? 'ok' : 'problem',
      },
      {
        id: 'step-4',
        tool: 'get_fix_steps',
        finalStatus: 'done',
        title: copy.fixStepsTitle,
        inputSummary: `${checks.filter((c) => c.status !== 'ok').length} item(s) to resolve`,
        observation: copy.stepsReady(fixPlan.length),
        docTitle: 'Admission & Fee Receipt',
        previewUrl: docStates['os-admission']?.previewUrl || '',
        docFields: [
          { key: 'portalRegistered', label: 'Portal Registered', value: portalReg },
        ],
        highlightFieldKey: 'portalRegistered',
        highlightStatus: portalReg === 'Yes' ? 'ok' : 'confirm',
      },
    ];

    return {
      goal: copy.osGoal,
      plan: copy.osPlan,
      traceSteps,
      report: {
        id: `check-${Date.now()}`,
        sectionId: section.id,
        sectionTitleKey: section.titleKey,
        createdAt: new Date().toISOString(),
        checks,
        fixPlan,
        draftLetterTitle: 'Draft Letter to College Nodal Officer',
        draftLetterBody: `To,\nThe Scholarship Nodal Officer,\n[Your College Name]\n\nSubject: Confirmation of Institution Registration for Odisha Post-Matric Scholarship\n\nRespected Sir/Madam,\n\nI am applying for the Odisha Post-Matric Scholarship (scholarship.odisha.gov.in). Could you kindly confirm that our institution and my course fee details are active on the portal for this academic year?\n\nThank you,\n${aadhaarName}`,
        auditLog: [
          { time: 'Step 1', action: 'Plan created (5 steps including retry recovery, max 12)', risk: 'low', status: 'done' },
          { time: 'Step 2', action: 'extract_document retried unclear photo & masked Aadhaar', risk: 'low', status: 'done' },
          { time: 'Step 3', action: 'compare_fields & check_rules completed', risk: 'low', status: 'done' },
          { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
        ],
      },
    };
  }

  if (section.id === 'education-loan') {
    const studentName = getField('el-student-id', 'studentName', 'Ananya Das');
    const aadhaarLast4 = maskAadhaarToLast4(getField('el-student-id', 'aadhaarLast4', '3319'));
    const marksheetName = getField('el-marksheets', 'studentName', 'Ananya P. Das');
    const dob = getField('el-marksheets', 'dob', '21/04/2005');
    const institution = getField('el-admission', 'institutionName', 'NIT Rourkela');
    const loanAmount = getField('el-admission', 'loanAmount', '850000');

    const nameCmp = compareNames(studentName, marksheetName, copy);

    const checks = [
      {
        id: 'el-kyc',
        status: 'ok',
        title: 'Student & Co-Applicant KYC Present',
        detail: `Student Aadhaar (${aadhaarLast4}) and co-applicant KYC details are included.`,
      },
      {
        id: 'el-name',
        status: nameCmp.status === 'match' ? 'ok' : 'problem',
        title: 'Student Name Match (Aadhaar vs Marksheets)',
        detail:
          nameCmp.status === 'match'
            ? `Name "${studentName}" matches across Aadhaar and Class 10/12 marksheets.`
            : `${nameCmp.reason} Banks often ask for clarification or a name affidavit.`,
      },
      {
        id: 'el-limit',
        status: 'confirm',
        title: 'Confirm Collateral-Free Limit & Institution Status',
        detail: `Requested amount ₹${loanAmount} for ${institution}. Sources differ between ₹7.5 lakh and ₹10 lakh collateral-free limits—confirm directly with your bank and the PM-Vidyalaxmi portal.`,
      },
    ];

    const fixPlan = [];
    if (nameCmp.status !== 'match') {
      fixPlan.push(`Clarify the name difference ("${studentName}" vs "${marksheetName}") with your bank branch before submitting.`);
    }
    fixPlan.push('Confirm the collateral-free loan limit (₹7.5 lakh vs ₹10 lakh) and institution eligibility directly on PM-Vidyalaxmi and with your bank.');

    const traceSteps = [
      {
        id: 'step-1',
        tool: 'extract_document',
        finalStatus: 'failed',
        title: copy.retryTitle,
        inputSummary: `Student Aadhaar (${aadhaarLast4})`,
        observation: copy.retryObs,
        docTitle: 'Student Aadhaar & PAN',
        previewUrl: docStates['el-student-id']?.previewUrl || '',
        docFields: [
          { key: 'studentName', label: 'Student Name', value: studentName },
          { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
        ],
        highlightFieldKey: 'studentName',
        highlightStatus: 'problem',
      },
      {
        id: 'step-1b',
        tool: 'extract_document',
        finalStatus: 'done',
        title: copy.retrySuccessTitle,
        inputSummary: `Student Aadhaar (${aadhaarLast4})`,
        observation: copy.retrySuccessObs(studentName, aadhaarLast4),
        docTitle: 'Student Aadhaar & PAN',
        previewUrl: docStates['el-student-id']?.previewUrl || '',
        docFields: [
          { key: 'studentName', label: 'Student Name', value: studentName },
          { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
        ],
        highlightFieldKey: 'studentName',
        highlightStatus: 'ok',
      },
      {
        id: 'step-2',
        tool: 'compare_fields',
        finalStatus: 'done',
        title: copy.compareTitle,
        inputSummary: `"${studentName}" vs "${marksheetName}"`,
        observation: nameCmp.reason,
        docTitle: 'Class 10 & 12 Marksheets',
        previewUrl: docStates['el-marksheets']?.previewUrl || '',
        docFields: [
          { key: 'studentName', label: 'Name on Marksheets', value: marksheetName },
          { key: 'dob', label: 'Date of Birth', value: dob },
        ],
        highlightFieldKey: 'studentName',
        highlightStatus: nameCmp.status === 'match' ? 'ok' : 'problem',
      },
      {
        id: 'step-3',
        tool: 'check_rules',
        finalStatus: 'done',
        title: copy.rulesTitle('Education Loan'),
        inputSummary: `${institution}, ₹${loanAmount}`,
        observation: 'Collateral-free limit sources conflict (₹7.5L vs ₹10L); marked Needs Confirmation.',
        docTitle: 'Admission Letter & Fee Structure',
        previewUrl: docStates['el-admission']?.previewUrl || '',
        docFields: [
          { key: 'institutionName', label: 'Institution', value: institution },
          { key: 'loanAmount', label: 'Loan Amount', value: `₹${loanAmount}` },
        ],
        highlightFieldKey: 'loanAmount',
        highlightStatus: 'confirm',
      },
      {
        id: 'step-4',
        tool: 'get_fix_steps',
        finalStatus: 'done',
        title: copy.fixStepsTitle,
        inputSummary: `${checks.filter((c) => c.status !== 'ok').length} item(s) to review`,
        observation: copy.stepsReady(fixPlan.length),
        docTitle: 'Admission Letter & Fee Structure',
        previewUrl: docStates['el-admission']?.previewUrl || '',
        docFields: [
          { key: 'institutionName', label: 'Institution', value: institution },
          { key: 'loanAmount', label: 'Loan Amount', value: `₹${loanAmount}` },
        ],
        highlightFieldKey: 'institutionName',
        highlightStatus: 'confirm',
      },
    ];

    return {
      goal: copy.elGoal,
      plan: copy.elPlan,
      traceSteps,
      report: {
        id: `check-${Date.now()}`,
        sectionId: section.id,
        sectionTitleKey: section.titleKey,
        createdAt: new Date().toISOString(),
        checks,
        fixPlan,
        draftLetterTitle: 'Draft Letter to Bank Branch Manager',
        draftLetterBody: `To,\nThe Branch Manager,\n[Bank Name & Branch]\n\nSubject: Education Loan Document & PM-Vidyalaxmi Eligibility Confirmation\n\nDear Sir/Madam,\n\nI have received admission to ${institution} and wish to apply for an education loan of ₹${loanAmount}. Please confirm our institution’s eligibility and the applicable collateral-free limit under PM-Vidyalaxmi.\n\nSincerely,\n${studentName}`,
        auditLog: [
          { time: 'Step 1', action: 'Plan created (5 steps including retry recovery, max 12)', risk: 'low', status: 'done' },
          { time: 'Step 2', action: 'extract_document retried unclear photo & masked Aadhaar', risk: 'low', status: 'done' },
          { time: 'Step 3', action: 'check_rules marked collateral-free limit as Needs Confirmation', risk: 'low', status: 'done' },
          { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
        ],
      },
    };
  }

  // Default: PF Claim Check
  const aadhaarName = getField('pf-aadhaar', 'fullName', 'Rajesh K Panda');
  const aadhaarDob = getField('pf-aadhaar', 'dob', '14/08/1995');
  const aadhaarLast4 = maskAadhaarToLast4(getField('pf-aadhaar', 'aadhaarLast4', '4821'));
  const uanName = getField('pf-uan', 'uanName', 'Rajesh Kumar Panda');
  const bankHolder = getField('pf-bank', 'holderName', 'Rajesh Kumar Panda');
  const ifsc = getField('pf-bank', 'ifsc', 'ORBC0100452');
  const exitUpdated = getField('pf-uan', 'dateOfExitUpdated', 'Yes');
  const newEmployer = getField('pf-uan', 'newEmployerContributing', 'No');
  const otpActive = getField('pf-aadhaar', 'otpMobileActive', 'Yes');

  const nameCmp = compareNames(aadhaarName, uanName, copy);
  const bankNameCmp = compareNames(bankHolder, uanName, copy);
  const ifscCheck = checkIfsc(ifsc, copy);

  const checks = [
    {
      id: 'pf-name-match',
      status: nameCmp.status === 'match' ? 'ok' : 'problem',
      title: 'Name Match: Aadhaar vs UAN Profile',
      detail:
        nameCmp.status === 'match'
          ? `Aadhaar name "${aadhaarName}" (${aadhaarLast4}) matches UAN profile "${uanName}".`
          : `${nameCmp.reason} Mismatched initials often delay EPFO claims.`,
    },
    {
      id: 'pf-bank-ifsc',
      status: ifscCheck.status === 'ok' && bankNameCmp.status === 'match' ? 'ok' : 'problem',
      title: 'Bank Holder Name & Current IFSC',
      detail:
        ifscCheck.status === 'ok' && bankNameCmp.status === 'match'
          ? `Account holder "${bankHolder}" matches UAN and IFSC "${ifsc}" is current.`
          : `${ifscCheck.status !== 'ok' ? ifscCheck.reason : bankNameCmp.reason}`,
    },
    {
      id: 'pf-exit-uan',
      status:
        exitUpdated === 'Yes' && newEmployer === 'No'
          ? 'ok'
          : exitUpdated === 'Not Sure'
          ? 'confirm'
          : 'problem',
      title: 'Date of Exit & Single Active Employer Check',
      detail:
        exitUpdated === 'Yes' && newEmployer === 'No'
          ? 'Date of Exit is updated and no new employer is contributing to the same UAN.'
          : 'Make sure your previous employer updated your Date of Exit and a new employer is not contributing to the same UAN.',
    },
    {
      id: 'pf-otp-mobile',
      status: otpActive === 'Yes' ? 'ok' : 'confirm',
      title: 'Aadhaar-Linked Mobile for OTP',
      detail:
        otpActive === 'Yes'
          ? 'Aadhaar-linked mobile number is active for EPFO e-Sign / OTP.'
          : 'Confirm your Aadhaar-linked mobile number works for OTP before submitting online.',
    },
  ];

  const fixPlan = [];
  if (ifscCheck.status !== 'ok') {
    fixPlan.push(
      `Update your bank KYC on the EPFO member portal with your current IFSC (replacing "${ifsc}"). Bank account seeding no longer needs employer approval.`
    );
  }
  if (nameCmp.status !== 'match') {
    fixPlan.push(
      `Align your name spelling between Aadhaar ("${aadhaarName}") and UAN ("${uanName}") via EPFO Joint Declaration if needed.`
    );
  }
  if (exitUpdated !== 'Yes') {
    fixPlan.push('Mark or request your previous employer to update your Date of Exit in EPFO.');
  }
  if (fixPlan.length === 0) {
    fixPlan.push('Everything looks consistent. Double-check KYC shows "Verified" on EPFO before submitting with Aadhaar OTP.');
  }

  const traceSteps = [
    {
      id: 'step-1',
      tool: 'extract_document',
      finalStatus: 'failed',
      title: copy.retryTitle,
      inputSummary: `Aadhaar Card (${aadhaarLast4})`,
      observation: copy.retryObs,
      docTitle: 'Aadhaar Card',
      previewUrl: docStates['pf-aadhaar']?.previewUrl || '',
      docFields: [
        { key: 'fullName', label: 'Full Name on Aadhaar', value: aadhaarName },
        { key: 'dob', label: 'Date of Birth', value: aadhaarDob },
        { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
      ],
      highlightFieldKey: 'fullName',
      highlightStatus: 'problem',
    },
    {
      id: 'step-1b',
      tool: 'extract_document',
      finalStatus: 'done',
      title: copy.retrySuccessTitle,
      inputSummary: `Aadhaar Card (${aadhaarLast4})`,
      observation: copy.retrySuccessObs(aadhaarName, aadhaarLast4),
      docTitle: 'Aadhaar Card',
      previewUrl: docStates['pf-aadhaar']?.previewUrl || '',
      docFields: [
        { key: 'fullName', label: 'Full Name on Aadhaar', value: aadhaarName },
        { key: 'dob', label: 'Date of Birth', value: aadhaarDob },
        { key: 'aadhaarLast4', label: 'Aadhaar', value: aadhaarLast4 },
      ],
      highlightFieldKey: 'fullName',
      highlightStatus: 'ok',
    },
    {
      id: 'step-2',
      tool: 'compare_fields',
      finalStatus: 'done',
      title: copy.compareTitle,
      inputSummary: `"${aadhaarName}" vs "${uanName}"`,
      observation: nameCmp.reason,
      docTitle: 'UAN Profile & Job Exit',
      previewUrl: docStates['pf-uan']?.previewUrl || '',
      docFields: [
        { key: 'uanName', label: 'Name in UAN Profile', value: uanName },
        { key: 'dateOfExitUpdated', label: 'Date of Exit Updated', value: exitUpdated },
        { key: 'newEmployerContributing', label: 'New Employer Paying', value: newEmployer },
      ],
      highlightFieldKey: 'uanName',
      highlightStatus: nameCmp.status === 'match' ? 'ok' : 'problem',
    },
    {
      id: 'step-3',
      tool: 'check_rules',
      finalStatus: 'done',
      title: copy.rulesTitle('EPFO PF'),
      inputSummary: `IFSC "${ifsc}", Exit updated: ${exitUpdated}`,
      observation: ifscCheck.reason,
      docTitle: 'Bank Passbook or Cheque',
      previewUrl: docStates['pf-bank']?.previewUrl || '',
      docFields: [
        { key: 'holderName', label: 'Account Holder Name', value: bankHolder },
        { key: 'ifsc', label: 'Bank IFSC Code', value: ifsc },
      ],
      highlightFieldKey: 'ifsc',
      highlightStatus: ifscCheck.status === 'ok' ? 'ok' : 'problem',
    },
    {
      id: 'step-4',
      tool: 'get_fix_steps',
      finalStatus: 'done',
      title: copy.fixStepsTitle,
      inputSummary: `${checks.filter((c) => c.status !== 'ok').length} issue(s) found`,
      observation: copy.stepsReady(fixPlan.length),
      docTitle: 'PF Fix Plan Summary',
      previewUrl: '',
      docFields: [
        { key: 'fixCount', label: 'Action Steps', value: `${fixPlan.length} step(s)` },
        { key: 'otpMobileActive', label: 'Aadhaar OTP Active', value: otpActive },
      ],
      highlightFieldKey: 'fixCount',
      highlightStatus: checks.some((c) => c.status === 'problem') ? 'problem' : 'ok',
    },
  ];

  return {
    goal: copy.pfGoal,
    plan: copy.pfPlan,
    traceSteps,
    report: {
      id: `check-${Date.now()}`,
      sectionId: section.id,
      sectionTitleKey: section.titleKey,
      createdAt: new Date().toISOString(),
      checks,
      fixPlan,
      draftLetterTitle: 'Draft Joint Declaration Request to Previous Employer HR',
      draftLetterBody: `To,\nThe HR / Payroll Team,\n[Previous Employer Name]\n\nSubject: Request for EPFO Joint Declaration (Name Correction)\n\nDear Team,\n\nBefore filing my PF withdrawal claim under my UAN, I noticed my Aadhaar name ("${aadhaarName}") differs from my UAN profile ("${uanName}").\n\nCould you kindly assist with a Joint Declaration on the EPFO employer portal for this name correction?\n\nThank you,\n${uanName}`,
      auditLog: [
        { time: 'Step 1', action: 'Plan created (5 steps including retry recovery, max 12)', risk: 'low', status: 'done' },
        { time: 'Step 2', action: 'extract_document retried unclear photo & masked Aadhaar', risk: 'low', status: 'done' },
        { time: 'Step 3', action: 'compare_fields & check_rules evaluated EPFO rules', risk: 'low', status: 'done' },
        { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
      ],
    },
  };
}
