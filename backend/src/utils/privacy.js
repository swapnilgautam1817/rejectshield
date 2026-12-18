export function maskAadhaarString(raw) {
  const str = String(raw || '');
  if (!str.trim()) return '';
  if (/^XXXX-XXXX-\d{4}$/.test(str)) return str;
  const digits = str.replace(/\D/g, '');
  if (digits.length === 12) {
    return `XXXX-XXXX-${digits.slice(-4)}`;
  }
  if (digits.length > 4) {
    return `XXXX-XXXX-${digits.slice(-4)}`;
  }
  return str;
}

/**
 * Recursively masks Aadhaar values and strips any raw file blobs/buffers before persistence.
 */
export function sanitizeMaskedPayload(input) {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeMaskedPayload(item));
  }
  if (typeof input === 'object') {
    const out = {};
    for (const [key, val] of Object.entries(input)) {
      if (['file', 'buffer', 'base64', 'imageBase64', 'previewUrl', 'dataUrl'].includes(key)) {
        continue;
      }
      if (/aadhaar/i.test(key) && typeof val === 'string') {
        out[key] = maskAadhaarString(val);
      } else {
        out[key] = sanitizeMaskedPayload(val);
      }
    }
    return out;
  }
  if (typeof input === 'string') {
    // Mask any standalone 12-digit Aadhaar-like sequence
    return input.replace(/\b(\d{4})[\s-]?(\d{4})[\s-]?(\d{4})\b/g, 'XXXX-XXXX-$3');
  }
  return input;
}
