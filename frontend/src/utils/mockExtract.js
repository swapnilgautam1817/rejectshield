/**
 * Masks an Aadhaar number to the last 4 digits as soon as 4+ digits are present.
 * Never retains the first 8 digits.
 */
export function maskAadhaarToLast4(value) {
  const str = String(value || '');
  if (!str.trim()) return '';
  if (str.startsWith('XXXX-XXXX-') && str.length === 14) {
    return str;
  }
  const digits = str.replace(/\D/g, '');
  if (digits.length <= 4) {
    return digits;
  }
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

/**
 * Mock document field extractor.
 * Replace this function with the real POST /api/extract_document call in Phase 3.
 */
export async function mockExtract(sectionId, doc, file, { fast = false } = {}) {
  const delayMs = fast ? 250 : 1200;
  await new Promise((resolve) => setTimeout(resolve, delayMs));

  const fileName = String(file?.name || '').toLowerCase();
  if (fileName.includes('blur')) {
    return {
      ok: false,
      error:
        'This photo looks too blurry to read clearly. Please take a clearer photo or type the details instead.',
    };
  }

  // Use dummyIssue on key docs when file looks like an issue demo, or realistic defaults
  const useIssueSource = Boolean(doc.dummyIssue) && !fileName.includes('clean');
  const source = useIssueSource ? doc.dummyIssue : doc.dummyClean || {};

  const extractedFields = {};
  const lowConfidenceFields = {};

  doc.fields.forEach((field) => {
    const rawVal = source[field.key] ?? '';
    extractedFields[field.key] = field.masked ? maskAadhaarToLast4(rawVal) : rawVal;

    if (useIssueSource && doc.dummyIssue?.problemField === field.key) {
      lowConfidenceFields[field.key] =
        doc.dummyIssue.problemMessage || 'Please check this value against your document.';
    }
  });

  // Also flag select fields that remain uncertain
  if (extractedFields.npciSeededConfirmed === 'Not Confirmed Yet') {
    lowConfidenceFields.npciSeededConfirmed =
      'Passbook photos do not show DBT status. Please confirm NPCI linking.';
  }

  return {
    ok: true,
    sectionId,
    docId: doc.id,
    fields: extractedFields,
    lowConfidenceFields,
  };
}
