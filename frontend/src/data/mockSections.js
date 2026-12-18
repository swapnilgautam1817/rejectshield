export const LANGUAGES = [
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी' },
  { code: 'or', label: 'Odia', nativeLabel: 'ଓଡ଼ିଆ' },
];

export const SECTIONS = [
  {
    id: 'pf',
    slug: 'pf',
    badge: 'EPFO / UAN',
    titleKey: 'section_pf_title',
    plainLabelKey: 'heroOptionPfTitle',
    plainDescKey: 'heroOptionPfDesc',
    subtitleKey: 'section_pf_desc',
    estimatedTime: '2 min check',
    documents: [
      {
        id: 'pf-aadhaar',
        title: 'Aadhaar Card',
        required: true,
        shortHint: 'Photo of the front of your Aadhaar card.',
        ruleSummary: 'Your name and date of birth must match your UAN profile.',
        fields: [
          { key: 'fullName', label: 'Full Name on Aadhaar', placeholder: 'e.g. Rajesh Kumar Panda', type: 'text' },
          { key: 'dob', label: 'Date of Birth', placeholder: 'DD/MM/YYYY', type: 'text' },
          { key: 'aadhaarLast4', label: 'Last 4 Digits of Aadhaar', placeholder: 'e.g. 4821', type: 'text', masked: true },
          { key: 'otpMobileActive', label: 'Is your Aadhaar-linked phone active for OTP?', type: 'select', options: ['Yes', 'No', 'Not Sure'] },
        ],
        dummyIssue: {
          fullName: 'Rajesh K Panda',
          dob: '14/08/1995',
          aadhaarLast4: '4821',
          otpMobileActive: 'Yes',
          problemField: 'fullName',
          problemMessage: 'Initial "K" is different from "Kumar" on your UAN profile.',
          fixedValue: 'Rajesh Kumar Panda',
        },
        dummyClean: {
          fullName: 'Rajesh Kumar Panda',
          dob: '14/08/1995',
          aadhaarLast4: '4821',
          otpMobileActive: 'Yes',
        },
      },
      {
        id: 'pf-pan',
        title: 'PAN Card',
        required: true,
        shortHint: 'Photo of the front of your PAN card.',
        ruleSummary: 'PAN should be linked to your UAN so extra tax is not cut.',
        fields: [
          { key: 'fullName', label: 'Name on PAN', placeholder: 'e.g. Rajesh Kumar Panda', type: 'text' },
          { key: 'panNumber', label: 'PAN Number', placeholder: 'e.g. ABCDE1234F', type: 'text' },
        ],
        dummyClean: {
          fullName: 'Rajesh Kumar Panda',
          panNumber: 'ABCDE1234F',
        },
      },
      {
        id: 'pf-bank',
        title: 'Bank Passbook or Cheque',
        required: true,
        shortHint: 'Photo of the first page of your bank passbook or a cancelled cheque.',
        ruleSummary: 'Bank holder name must match UAN, and the IFSC code must be current.',
        fields: [
          { key: 'holderName', label: 'Account Holder Name', placeholder: 'e.g. Rajesh Kumar Panda', type: 'text' },
          { key: 'accountLast4', label: 'Last 4 Digits of Account', placeholder: 'e.g. 9012', type: 'text', masked: true },
          { key: 'ifsc', label: 'Bank IFSC Code', placeholder: 'e.g. SBIN0001234', type: 'text' },
        ],
        dummyIssue: {
          holderName: 'Rajesh Kumar Panda',
          accountLast4: '9012',
          ifsc: 'ORBC0100452',
          problemField: 'ifsc',
          problemMessage: 'This is an old merged bank IFSC (ORBC). Update to your new PNB IFSC.',
          fixedValue: 'PUNB0012340',
        },
        dummyClean: {
          holderName: 'Rajesh Kumar Panda',
          accountLast4: '9012',
          ifsc: 'SBIN0001234',
        },
      },
      {
        id: 'pf-uan',
        title: 'UAN Profile & Job Exit',
        required: true,
        shortHint: 'Screenshot of your UAN Member Profile and service history.',
        ruleSummary: 'UAN must be active, exit date updated, and no new employer paying into the same UAN.',
        fields: [
          { key: 'uanNumber', label: 'UAN Number', placeholder: 'e.g. 100998877665', type: 'text' },
          { key: 'uanName', label: 'Name in UAN Profile', placeholder: 'e.g. Rajesh Kumar Panda', type: 'text' },
          { key: 'dateOfExitUpdated', label: 'Is your Date of Exit updated?', type: 'select', options: ['Yes', 'No', 'Not Sure'] },
          { key: 'newEmployerContributing', label: 'Is a new employer paying into this UAN?', type: 'select', options: ['No', 'Yes', 'Not Sure'] },
        ],
        dummyClean: {
          uanNumber: '100998877665',
          uanName: 'Rajesh Kumar Panda',
          dateOfExitUpdated: 'Yes',
          newEmployerContributing: 'No',
        },
      },
    ],
  },
  {
    id: 'odisha-scholarship',
    slug: 'odisha-scholarship',
    badge: 'scholarship.odisha.gov.in',
    titleKey: 'section_odisha_title',
    plainLabelKey: 'heroOptionOdishaTitle',
    plainDescKey: 'heroOptionOdishaDesc',
    subtitleKey: 'section_odisha_desc',
    estimatedTime: '3 min check',
    documents: [
      {
        id: 'os-aadhaar',
        title: 'Aadhaar Card',
        required: true,
        shortHint: 'Photo of the front of your Aadhaar card.',
        ruleSummary: 'Your name must match your bank passbook and certificates.',
        fields: [
          { key: 'fullName', label: 'Student Name on Aadhaar', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'aadhaarLast4', label: 'Last 4 Digits of Aadhaar', placeholder: 'e.g. 7731', type: 'text', masked: true },
        ],
        dummyClean: {
          fullName: 'Subham Mohanty',
          aadhaarLast4: '7731',
        },
      },
      {
        id: 'os-bank',
        title: 'Bank Passbook (First Page)',
        required: true,
        shortHint: 'Photo of the first page of your own bank passbook.',
        ruleSummary: 'Account must be in your own name and Aadhaar/DBT enabled.',
        fields: [
          { key: 'holderName', label: 'Account Holder Name', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'isOwnAccount', label: 'Is this account in your own name?', type: 'select', options: ['Yes', 'No (Joint/Parent)'] },
          { key: 'npciSeededConfirmed', label: 'Is Aadhaar DBT / NPCI linking active?', type: 'select', options: ['Yes (Have Screenshot)', 'Not Confirmed Yet', 'No'] },
        ],
        dummyIssue: {
          holderName: 'Subham Mohanty',
          isOwnAccount: 'Yes',
          npciSeededConfirmed: 'Not Confirmed Yet',
          problemField: 'npciSeededConfirmed',
          problemMessage: 'Passbooks do not show DBT status. Please check NPCI status or upload a screenshot.',
          fixedValue: 'Yes (Have Screenshot)',
        },
        dummyClean: {
          holderName: 'Subham Mohanty',
          isOwnAccount: 'Yes',
          npciSeededConfirmed: 'Yes (Have Screenshot)',
        },
      },
      {
        id: 'os-npci',
        title: 'NPCI / DBT Status Screenshot',
        required: false,
        shortHint: 'Screenshot showing your bank account is Aadhaar-seeded for DBT.',
        ruleSummary: 'Helps confirm your account can receive scholarship money.',
        fields: [
          { key: 'bankMapped', label: 'Linked Bank Name', placeholder: 'e.g. State Bank of India', type: 'text' },
          { key: 'dbtStatus', label: 'DBT Status', type: 'select', options: ['Active / Enabled', 'Inactive', 'Unknown'] },
        ],
        dummyClean: {
          bankMapped: 'State Bank of India',
          dbtStatus: 'Active / Enabled',
        },
      },
      {
        id: 'os-caste',
        title: 'Caste Certificate',
        required: true,
        shortHint: 'Photo or PDF of your Tahasildar caste certificate.',
        ruleSummary: 'Must be issued by a Tahasildar with your matching name.',
        fields: [
          { key: 'studentName', label: 'Name on Certificate', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'issuingAuthority', label: 'Issued By', placeholder: 'e.g. Tahasildar, Cuttack', type: 'text' },
        ],
        dummyClean: {
          studentName: 'Subham Mohanty',
          issuingAuthority: 'Tahasildar, Cuttack',
        },
      },
      {
        id: 'os-income',
        title: 'Income Certificate',
        required: true,
        shortHint: 'Photo or PDF of your latest financial year income certificate.',
        ruleSummary: 'Must be from the latest financial year.',
        fields: [
          { key: 'studentName', label: 'Name on Certificate', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'financialYear', label: 'Financial Year', placeholder: 'e.g. 2025-26', type: 'text' },
        ],
        dummyIssue: {
          studentName: 'Subham Mohanty',
          financialYear: '2022-23',
          problemField: 'financialYear',
          problemMessage: 'This certificate looks old. Renew it for the latest financial year.',
          fixedValue: '2025-26',
        },
        dummyClean: {
          studentName: 'Subham Mohanty',
          financialYear: '2025-26',
        },
      },
      {
        id: 'os-residence',
        title: 'Residence Certificate',
        required: true,
        shortHint: 'Photo or PDF of your Odisha residence certificate.',
        ruleSummary: 'Valid Odisha residence certificate with matching student name.',
        fields: [
          { key: 'studentName', label: 'Name on Certificate', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'district', label: 'District', placeholder: 'e.g. Cuttack', type: 'text' },
        ],
        dummyClean: {
          studentName: 'Subham Mohanty',
          district: 'Cuttack',
        },
      },
      {
        id: 'os-marksheet',
        title: 'Previous Marksheet',
        required: true,
        shortHint: 'Photo or PDF of your last passed exam marksheet.',
        ruleSummary: 'Needed to check post-matric eligibility.',
        fields: [
          { key: 'studentName', label: 'Student Name', placeholder: 'e.g. Subham Mohanty', type: 'text' },
          { key: 'examName', label: 'Exam / Class', placeholder: 'e.g. Class 12 (+2 Science)', type: 'text' },
        ],
        dummyClean: {
          studentName: 'Subham Mohanty',
          examName: 'Class 12 (+2 Science)',
        },
      },
      {
        id: 'os-admission',
        title: 'Admission & Fee Receipt',
        required: true,
        shortHint: 'Photo or PDF of your college admission and fee receipt.',
        ruleSummary: 'Your college must also be registered on scholarship.odisha.gov.in.',
        fields: [
          { key: 'institutionName', label: 'College / School Name', placeholder: 'e.g. Ravenshaw University', type: 'text' },
          { key: 'portalRegistered', label: 'Is your college listed on the portal?', type: 'select', options: ['Yes', 'Need to Confirm'] },
        ],
        dummyClean: {
          institutionName: 'Ravenshaw University',
          portalRegistered: 'Yes',
        },
      },
      {
        id: 'os-hostel',
        title: 'Hostel Certificate (If Hosteller)',
        required: false,
        shortHint: 'Photo or PDF of your hostel certificate (only if staying in a hostel).',
        ruleSummary: 'Only needed if you are claiming hosteller support.',
        fields: [
          { key: 'claimingHostel', label: 'Are you claiming hostel allowance?', type: 'select', options: ['No', 'Yes'] },
          { key: 'hostelName', label: 'Hostel Name', placeholder: 'e.g. New Hostel Block B', type: 'text' },
        ],
        dummyClean: {
          claimingHostel: 'No',
          hostelName: '',
        },
      },
    ],
  },
  {
    id: 'education-loan',
    slug: 'education-loan',
    badge: 'PM-Vidyalaxmi / Bank',
    titleKey: 'section_loan_title',
    plainLabelKey: 'heroOptionLoanTitle',
    plainDescKey: 'heroOptionLoanDesc',
    subtitleKey: 'section_loan_desc',
    estimatedTime: '3 min check',
    documents: [
      {
        id: 'el-student-id',
        title: 'Student Aadhaar & PAN',
        required: true,
        shortHint: 'Photos of the student’s Aadhaar and PAN card.',
        ruleSummary: 'Name and date of birth must match across all student documents.',
        fields: [
          { key: 'studentName', label: 'Student Full Name', placeholder: 'e.g. Ananya Das', type: 'text' },
          { key: 'dob', label: 'Date of Birth', placeholder: 'DD/MM/YYYY', type: 'text' },
          { key: 'aadhaarLast4', label: 'Last 4 Digits of Aadhaar', placeholder: 'e.g. 3319', type: 'text', masked: true },
        ],
        dummyClean: {
          studentName: 'Ananya Das',
          dob: '21/04/2005',
          aadhaarLast4: '3319',
        },
      },
      {
        id: 'el-coapp-id',
        title: 'Co-Applicant Aadhaar & PAN',
        required: true,
        shortHint: 'Photos of your parent or co-applicant’s Aadhaar and PAN card.',
        ruleSummary: 'Both Aadhaar and PAN of the co-applicant are needed.',
        fields: [
          { key: 'coApplicantName', label: 'Co-Applicant Full Name', placeholder: 'e.g. Pradeep Kumar Das', type: 'text' },
          { key: 'aadhaarLast4', label: 'Last 4 Digits of Aadhaar', placeholder: 'e.g. 6102', type: 'text', masked: true },
        ],
        dummyClean: {
          coApplicantName: 'Pradeep Kumar Das',
          aadhaarLast4: '6102',
        },
      },
      {
        id: 'el-marksheets',
        title: 'Class 10 & 12 Marksheets',
        required: true,
        shortHint: 'Photos or PDFs of your Class 10 and Class 12 marksheets.',
        ruleSummary: 'Student name and date of birth must match your Aadhaar card.',
        fields: [
          { key: 'studentName', label: 'Name on Marksheets', placeholder: 'e.g. Ananya Das', type: 'text' },
          { key: 'dob', label: 'DOB on Class 10 Certificate', placeholder: 'DD/MM/YYYY', type: 'text' },
        ],
        dummyIssue: {
          studentName: 'Ananya P. Das',
          dob: '21/04/2005',
          problemField: 'studentName',
          problemMessage: 'Middle initial "P." is on the marksheet but missing on Aadhaar.',
          fixedValue: 'Ananya Das',
        },
        dummyClean: {
          studentName: 'Ananya Das',
          dob: '21/04/2005',
        },
      },
      {
        id: 'el-admission',
        title: 'Admission Letter & Fee Structure',
        required: true,
        shortHint: 'Photo or PDF of your college admission letter and fee sheet.',
        ruleSummary: 'Check collateral-free limit (₹7.5 lakh vs ₹10 lakh) with your bank and PM-Vidyalaxmi.',
        fields: [
          { key: 'institutionName', label: 'College / University Name', placeholder: 'e.g. NIT Rourkela', type: 'text' },
          { key: 'loanAmount', label: 'Loan Amount Needed (₹)', placeholder: 'e.g. 850000', type: 'text' },
        ],
        dummyClean: {
          institutionName: 'NIT Rourkela',
          loanAmount: '850000',
        },
      },
      {
        id: 'el-entrance',
        title: 'Entrance Exam Scorecard',
        required: false,
        shortHint: 'Photo or PDF of your JEE, NEET, or entrance exam scorecard (if needed).',
        ruleSummary: 'Include if admission was through an entrance exam.',
        fields: [
          { key: 'examName', label: 'Exam Name', placeholder: 'e.g. JEE Main 2026', type: 'text' },
          { key: 'scoreOrRank', label: 'Score or Rank', placeholder: 'e.g. 96.4 percentile', type: 'text' },
        ],
        dummyClean: {
          examName: 'JEE Main 2026',
          scoreOrRank: '96.4 percentile',
        },
      },
      {
        id: 'el-income',
        title: 'Co-Applicant Income & Bank Statements',
        required: true,
        shortHint: 'Photos or PDFs of parent income proof and last 6 months bank statement.',
        ruleSummary: 'Banks check co-applicant income and recent account statements.',
        fields: [
          { key: 'incomeType', label: 'Income Proof Type', type: 'select', options: ['ITR (Last 2-3 Years)', 'Salary Slips + Form 16', 'Income Certificate'] },
          { key: 'bankStatementMonths', label: 'Statement Period', placeholder: 'e.g. 6 months', type: 'text' },
        ],
        dummyClean: {
          incomeType: 'ITR (Last 2-3 Years)',
          bankStatementMonths: '6 months',
        },
      },
    ],
  },
];

export function getSectionById(sectionId) {
  return SECTIONS.find((s) => s.id === sectionId || s.slug === sectionId) || null;
}

export function buildSampleReport(sectionId = 'pf') {
  const section = getSectionById(sectionId) || SECTIONS[0];
  const docStates = {};
  section.documents.forEach((doc) => {
    const source = doc.dummyIssue || doc.dummyClean || {};
    const fields = {};
    doc.fields.forEach((f) => {
      fields[f.key] = source[f.key] ?? '';
    });
    docStates[doc.id] = {
      fileName: `${doc.id}-sample.jpg`,
      fields,
      status: doc.dummyIssue ? 'problem' : 'ok',
      problemField: doc.dummyIssue?.problemField || null,
      problemMessage: doc.dummyIssue?.problemMessage || '',
      fixedValue: doc.dummyIssue?.fixedValue || '',
    };
  });

  if (section.id === 'odisha-scholarship') {
    return {
      id: `sample-${section.slug}`,
      sectionId: section.id,
      sectionTitleKey: section.titleKey,
      isSample: true,
      createdAt: new Date().toISOString(),
      docStates,
      checks: [
        {
          id: 'os-name',
          status: 'ok',
          title: 'Aadhaar & Certificates Name Match',
          detail: 'Student name "Subham Mohanty" matches across Aadhaar, caste, and residence certificates.',
        },
        {
          id: 'os-income',
          status: 'problem',
          title: 'Income Certificate Year Needs Update',
          detail: 'Your income certificate shows 2022-23. Post-matric rules require the latest financial year.',
        },
        {
          id: 'os-npci',
          status: 'confirm',
          title: 'Confirm Aadhaar DBT / NPCI Bank Linking',
          detail: 'A passbook photo cannot prove DBT status. Please confirm on the NPCI portal or upload a screenshot.',
        },
      ],
      fixPlan: [
        'Apply for a fresh income certificate for the current financial year before submitting.',
        'Check Aadhaar DBT seeding status at your bank or NPCI portal and confirm.',
        'Confirm with your college office that the institution is registered on scholarship.odisha.gov.in.',
      ],
      draftLetterTitle: 'Draft Letter to College Nodal Officer',
      draftLetterBody:
        'To,\nThe Scholarship Nodal Officer,\n[Your College Name]\n\nSubject: Confirmation of Institution Registration for Odisha Post-Matric Scholarship\n\nRespected Sir/Madam,\n\nI am applying for the Odisha Post-Matric Scholarship (scholarship.odisha.gov.in). Could you kindly confirm that our institution and course fee details are active on the portal for this year?\n\nThank you,\nSubham Mohanty',
      auditLog: [
        { time: 'Step 1', action: 'Plan created (4 automated steps, max 12)', risk: 'low', status: 'done' },
        { time: 'Step 2', action: 'Aadhaar masked to last 4 digits', risk: 'low', status: 'done' },
        { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
      ],
    };
  }

  if (section.id === 'education-loan') {
    return {
      id: `sample-${section.slug}`,
      sectionId: section.id,
      sectionTitleKey: section.titleKey,
      isSample: true,
      createdAt: new Date().toISOString(),
      docStates,
      checks: [
        {
          id: 'el-kyc',
          status: 'ok',
          title: 'Student & Co-Applicant KYC Ready',
          detail: 'Aadhaar (masked to last 4 digits) and PAN details are present for student and co-applicant.',
        },
        {
          id: 'el-name',
          status: 'problem',
          title: 'Middle Initial Mismatch on Marksheet',
          detail: 'Marksheet shows "Ananya P. Das" while Aadhaar shows "Ananya Das". Banks often ask for a correction or affidavit.',
        },
        {
          id: 'el-limit',
          status: 'confirm',
          title: 'Confirm Collateral-Free Limit & Institution Status',
          detail: 'Sources differ between ₹7.5 lakh and ₹10 lakh collateral-free limits. Confirm directly with your bank and the PM-Vidyalaxmi portal.',
        },
      ],
      fixPlan: [
        'Ask your school/board or bank if a name affidavit is needed for "Ananya P. Das" vs "Ananya Das".',
        'Confirm the exact collateral-free limit and institution eligibility on PM-Vidyalaxmi and with your bank branch.',
      ],
      draftLetterTitle: 'Draft Letter to Bank Branch Manager',
      draftLetterBody:
        'To,\nThe Branch Manager,\n[Bank Name & Branch]\n\nSubject: Education Loan Document & PM-Vidyalaxmi Eligibility Confirmation\n\nDear Sir/Madam,\n\nI have received admission to NIT Rourkela and wish to apply for an education loan. Could you confirm our institution eligibility and collateral-free limit under PM-Vidyalaxmi?\n\nSincerely,\nAnanya Das',
      auditLog: [
        { time: 'Step 1', action: 'Plan created (4 automated steps, max 12)', risk: 'low', status: 'done' },
        { time: 'Step 2', action: 'Aadhaar masked to last 4 digits', risk: 'low', status: 'done' },
        { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
      ],
    };
  }

  return {
    id: `sample-${section.slug}`,
    sectionId: section.id,
    sectionTitleKey: section.titleKey,
    isSample: true,
    createdAt: new Date().toISOString(),
    docStates,
    checks: [
      {
        id: 'pf-uan',
        status: 'ok',
        title: 'UAN Active & Exit Date Updated',
        detail: 'UAN is active, exit date is marked, and no new employer is contributing to the same UAN.',
      },
      {
        id: 'pf-name',
        status: 'problem',
        title: 'Name Mismatch: Aadhaar vs UAN',
        detail: 'Aadhaar shows "Rajesh K Panda" while UAN shows "Rajesh Kumar Panda".',
      },
      {
        id: 'pf-ifsc',
        status: 'problem',
        title: 'Old Merged Bank IFSC Code',
        detail: 'Bank cheque shows old IFSC "ORBC0100452". Update to the current PNB IFSC before claiming.',
      },
    ],
    fixPlan: [
      'Update your bank KYC on the EPFO member portal with your current PNB IFSC (bank seeding no longer needs employer approval).',
      'Align your name spelling between Aadhaar and UAN (or submit a Joint Declaration if needed).',
      'Once both show verified on EPFO, file your PF withdrawal with Aadhaar OTP.',
    ],
    draftLetterTitle: 'Draft Joint Declaration Request to Previous Employer HR',
    draftLetterBody:
      'To,\nThe HR / Payroll Team,\n[Previous Employer Name]\n\nSubject: Request for EPFO Joint Declaration (Name Correction)\n\nDear Team,\n\nBefore filing my PF withdrawal claim, I noticed my Aadhaar name ("Rajesh K Panda") differs slightly from my UAN profile ("Rajesh Kumar Panda").\n\nCould you kindly assist with a Joint Declaration on the EPFO employer portal for this name correction?\n\nThank you,\nRajesh Kumar Panda',
    auditLog: [
      { time: 'Step 1', action: 'Plan created (4 automated steps, max 12)', risk: 'low', status: 'done' },
      { time: 'Step 2', action: 'Aadhaar masked to last 4 digits', risk: 'low', status: 'done' },
      { time: 'Pending', action: 'draft_letter & save_report waiting for user approval', risk: 'medium', status: 'pending' },
    ],
  };
}
