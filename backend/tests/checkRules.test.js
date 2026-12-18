import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRules } from '../src/tools/checkRules.js';
import { getFixSteps } from '../src/tools/getFixSteps.js';

test('PF checkRules catches initial mismatch and old merged bank IFSC', () => {
  const out = checkRules({
    section: 'pf',
    documents: {
      'pf-aadhaar': {
        fields: { fullName: 'Rajesh K Panda', dob: '14/08/1995', otpMobileActive: 'Yes' },
      },
      'pf-pan': { fields: { fullName: 'Rajesh Kumar Panda', panNumber: 'ABCDE1234F' } },
      'pf-bank': { fields: { holderName: 'Rajesh Kumar Panda', ifsc: 'ORBC0100452' } },
      'pf-uan': {
        fields: {
          uanNumber: '100998877665',
          uanName: 'Rajesh Kumar Panda',
          dob: '14/08/1995',
          uanActive: 'Yes',
          aadhaarSeeded: 'Yes',
          panSeeded: 'Yes',
          bankSeeded: 'Yes',
          dateOfExitUpdated: 'Yes',
          newEmployerContributing: 'No',
        },
      },
    },
  });

  const nameRule = out.results.find((r) => r.ruleId === 'pf_name_dob_match');
  const ifscRule = out.results.find((r) => r.ruleId === 'pf_bank_ifsc_current');
  assert.equal(nameRule.status, 'PROBLEM');
  assert.equal(ifscRule.status, 'PROBLEM');

  const fixes = getFixSteps({
    section: 'pf',
    failedRuleIds: ['pf_name_dob_match', 'pf_bank_ifsc_current'],
  });
  assert.equal(fixes.orderedSteps.length, 2);
});

test('Odisha scholarship flags old income year and asks confirmation on DBT and portal', () => {
  const out = checkRules({
    section: 'odisha-scholarship',
    documents: {
      'os-aadhaar': { fields: { fullName: 'Subham Mohanty' } },
      'os-bank': {
        fields: {
          holderName: 'Subham Mohanty',
          isOwnAccount: 'Yes',
          npciSeededConfirmed: 'Not Confirmed Yet',
        },
      },
      'os-caste': { fields: { studentName: 'Subham Mohanty', issuingAuthority: 'Tahasildar, Cuttack' } },
      'os-income': { fields: { studentName: 'Subham Mohanty', financialYear: '2022-23' } },
      'os-residence': { fields: { studentName: 'Subham Mohanty', district: 'Cuttack' } },
      'os-marksheet': { fields: { studentName: 'Subham Mohanty' } },
      'os-admission': { fields: { institutionName: 'Ravenshaw University', portalRegistered: 'Need to Confirm' } },
    },
  });

  assert.equal(out.results.find((r) => r.ruleId === 'os_income_certificate').status, 'PROBLEM');
  assert.equal(out.results.find((r) => r.ruleId === 'os_bank_passbook_dbt').status, 'NEEDS CONFIRMATION');
  assert.equal(out.results.find((r) => r.ruleId === 'os_institution_registered').status, 'NEEDS CONFIRMATION');
  assert.equal(out.results.find((r) => r.ruleId === 'os_file_limits').status, 'NEEDS CONFIRMATION');
});

test('Education loan ALWAYS returns NEEDS CONFIRMATION for collateral limit and institution eligibility', () => {
  const out = checkRules({
    section: 'education-loan',
    documents: {
      'el-student-id': { fields: { studentName: 'Ananya Das', dob: '21/04/2005' } },
      'el-coapp-id': { fields: { coApplicantName: 'Pradeep Kumar Das' } },
      'el-marksheets': { fields: { studentName: 'Ananya Das', dob: '21/04/2005' } },
      'el-admission': { fields: { institutionName: 'NIT Rourkela', loanAmount: '850000' } },
      'el-income': { fields: { incomeType: 'ITR' } },
    },
  });

  const limitRule = out.results.find((r) => r.ruleId === 'el_collateral_and_institution_limit');
  assert.equal(limitRule.status, 'NEEDS CONFIRMATION');
  assert.ok(limitRule.reason.includes('7.5 lakh'));
  assert.ok(limitRule.reason.includes('PM-Vidyalaxmi'));
});
