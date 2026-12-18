export function buildDraftLetterText(sectionId, checks = []) {
  const issues = checks
    .filter((c) => c.status !== 'ok')
    .map((c) => c.title)
    .slice(0, 2)
    .join('; ');

  if (sectionId === 'odisha-scholarship') {
    return {
      title: 'Draft Letter to College Nodal Officer',
      body: `To,\nThe Scholarship Nodal Officer,\n[Your College Name]\n\nSubject: Confirmation of Institution Registration for Odisha Post-Matric Scholarship\n\nRespected Sir/Madam,\n\nI am applying for the Odisha Post-Matric Scholarship (scholarship.odisha.gov.in). Could you kindly confirm our institution registration and review (${issues || 'student verification'}) for the current academic year?\n\nThank you,\n[Student Name]`,
    };
  }

  if (sectionId === 'education-loan') {
    return {
      title: 'Draft Letter to Bank Branch Manager',
      body: `To,\nThe Branch Manager,\n[Bank Name & Branch]\n\nSubject: Education Loan & PM-Vidyalaxmi Eligibility Confirmation\n\nDear Sir/Madam,\n\nI am applying for an education loan and would like to confirm the applicable collateral-free limit and institution status (${issues || 'document alignment'}) under the PM-Vidyalaxmi / bank scheme.\n\nSincerely,\n[Student Name]`,
    };
  }

  return {
    title: 'Draft Joint Declaration Request to Previous Employer HR',
    body: `To,\nThe HR / Payroll Team,\n[Previous Employer Name]\n\nSubject: Request for EPFO Joint Declaration (Profile Correction)\n\nDear Team,\n\nBefore filing my PF withdrawal claim under my UAN, I noticed a profile discrepancy (${issues || 'name or exit date update'}). Could you kindly assist with a Joint Declaration on the EPFO employer portal?\n\nThank you,\n[Applicant Name]`,
  };
}
