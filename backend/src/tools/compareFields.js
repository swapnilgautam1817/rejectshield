import { z } from 'zod';

export const CompareFieldsInputSchema = z.object({
  fieldType: z.enum(['name', 'date', 'ifsc', 'generic']).default('generic'),
  valueA: z.string().default(''),
  valueB: z.string().default(''),
  labelA: z.string().optional(),
  labelB: z.string().optional(),
});

export const CompareFieldsOutputSchema = z.object({
  status: z.enum(['match', 'partial', 'mismatch']),
  reasons: z.array(z.string()),
});

function cleanSpaces(str) {
  return String(str || '')
    .trim()
    .replace(/[.,]+/g, ' ')
    .replace(/\s+/g, ' ');
}

function phoneticIndian(token) {
  return token
    .toLowerCase()
    .replace(/oo/g, 'u')
    .replace(/ee/g, 'i')
    .replace(/aa/g, 'a')
    .replace(/ou/g, 'au')
    .replace(/ow/g, 'au')
    .replace(/ph/g, 'f')
    .replace(/v/g, 'w')
    .replace(/y/g, 'i');
}

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function tokenSimilar(t1, t2) {
  if (t1 === t2) return { kind: 'exact' };
  if (t1.length === 1 && t2.startsWith(t1)) return { kind: 'initial' };
  if (t2.length === 1 && t1.startsWith(t2)) return { kind: 'initial' };
  if (phoneticIndian(t1) === phoneticIndian(t2)) return { kind: 'spelling' };
  if (Math.min(t1.length, t2.length) >= 4 && levenshtein(t1, t2) <= 2) {
    return { kind: 'spelling' };
  }
  return { kind: 'different' };
}

function compareNames(a, b) {
  const cleanA = cleanSpaces(a).toLowerCase();
  const cleanB = cleanSpaces(b).toLowerCase();

  if (!cleanA || !cleanB) {
    return { status: 'mismatch', reasons: ['One or both name values are missing.'] };
  }

  if (cleanA === cleanB) {
    return { status: 'match', reasons: ['Names match (case and spacing normalized).'] };
  }

  const tokensA = cleanA.split(' ');
  const tokensB = cleanB.split(' ');

  // Check same words in different order
  if (
    tokensA.length === tokensB.length &&
    [...tokensA].sort().join(' ') === [...tokensB].sort().join(' ')
  ) {
    return {
      status: 'partial',
      reasons: [`Name order differs ("${a}" vs "${b}"), though all words match.`],
    };
  }

  // Pair up shorter tokens against longer tokens for initials/spelling variations
  const [shorter, longer] =
    tokensA.length <= tokensB.length ? [tokensA, tokensB] : [tokensB, tokensA];

  const used = new Set();
  const kinds = [];

  for (const sTok of shorter) {
    let matchedIdx = -1;
    let matchedKind = 'different';

    for (let i = 0; i < longer.length; i++) {
      if (used.has(i)) continue;
      const cmp = tokenSimilar(sTok, longer[i]);
      if (cmp.kind === 'exact') {
        matchedIdx = i;
        matchedKind = 'exact';
        break;
      }
      if (cmp.kind !== 'different' && matchedIdx === -1) {
        matchedIdx = i;
        matchedKind = cmp.kind;
      }
    }

    if (matchedIdx === -1) {
      return {
        status: 'mismatch',
        reasons: [`Names do not match ("${a}" vs "${b}").`],
      };
    }
    used.add(matchedIdx);
    kinds.push(matchedKind);
  }

  const reasons = [];
  if (kinds.includes('initial')) {
    reasons.push(`Initials used in one version ("${a}" vs "${b}").`);
  }
  if (kinds.includes('spelling')) {
    reasons.push(`Minor spelling variation detected ("${a}" vs "${b}").`);
  }
  if (shorter.length !== longer.length) {
    reasons.push(`Middle or extra name differs ("${a}" vs "${b}").`);
  }
  if (reasons.length === 0) {
    reasons.push(`Partial name match ("${a}" vs "${b}").`);
  }

  return { status: 'partial', reasons };
}

function parseDateParts(raw) {
  const str = String(raw || '').trim();
  // YYYY-MM-DD
  let m = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (m) {
    return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  }
  // DD/MM/YYYY or DD-MM-YYYY
  m = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (m) {
    return { day: Number(m[1]), month: Number(m[2]), year: Number(m[3]) };
  }
  return null;
}

function compareDates(a, b) {
  const da = parseDateParts(a);
  const db = parseDateParts(b);

  if (!da || !db) {
    return {
      status: 'mismatch',
      reasons: [`Could not parse date(s) cleanly ("${a}" vs "${b}").`],
    };
  }

  if (da.year === db.year && da.month === db.month && da.day === db.day) {
    return { status: 'match', reasons: ['Dates of birth match.'] };
  }

  if (da.year === db.year && da.day === db.month && da.month === db.day) {
    return {
      status: 'partial',
      reasons: [`Day and month appear swapped ("${a}" vs "${b}").`],
    };
  }

  return {
    status: 'mismatch',
    reasons: [`Dates do not match ("${a}" vs "${b}").`],
  };
}

export function compareFields(input) {
  const parsed = CompareFieldsInputSchema.parse(input);
  let result;

  if (parsed.fieldType === 'name') {
    result = compareNames(parsed.valueA, parsed.valueB);
  } else if (parsed.fieldType === 'date') {
    result = compareDates(parsed.valueA, parsed.valueB);
  } else {
    const normA = cleanSpaces(parsed.valueA).toUpperCase();
    const normB = cleanSpaces(parsed.valueB).toUpperCase();
    if (!normA || !normB) {
      result = { status: 'mismatch', reasons: ['One or both values are missing.'] };
    } else if (normA === normB) {
      result = { status: 'match', reasons: ['Values match.'] };
    } else {
      result = {
        status: 'mismatch',
        reasons: [`Values do not match ("${parsed.valueA}" vs "${parsed.valueB}").`],
      };
    }
  }

  return CompareFieldsOutputSchema.parse(result);
}
