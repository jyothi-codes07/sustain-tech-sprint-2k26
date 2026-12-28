import { env } from '../config/env.js';

const CATEGORY_RULES = [
  {
    category: 'Water',
    display: 'Water Wastage',
    keywords: ['water', 'leak', 'drip', 'tap', 'fountain', 'pipe', 'tank', 'flush', 'shower', 'puddle'],
    defaultAction: 'Assign to Plumbing & Utilities for valve seal inspection.',
    defaultPriority: 'Medium',
    reason: 'Potential water loss or slip hazard',
  },
  {
    category: 'Electricity',
    display: 'Electricity Wastage',
    keywords: ['light', 'fan', 'hvac', 'ac', 'cooling', 'projector', 'power', 'electric', 'standby', 'sensor', 'hood'],
    defaultAction: 'Assign to HVAC & Electrical to inspect schedule or sensor.',
    defaultPriority: 'High',
    reason: 'Continuous unoccupied energy draw',
  },
  {
    category: 'Waste',
    display: 'Waste Management',
    keywords: ['bin', 'trash', 'waste', 'compost', 'recycle', 'recycling', 'overflow', 'segregation', 'garbage', 'bottle'],
    defaultAction: 'Assign to Waste & Segregation Crew for pickup and signage check.',
    defaultPriority: 'Medium',
    reason: 'Overflow or segregation contamination risk',
  },
  {
    category: 'GreenCare',
    display: 'GreenCare',
    keywords: ['plant', 'tree', 'garden', 'fern', 'soil', 'mulch', 'irrigation', 'grass', 'leaf', 'dry', 'pollinator'],
    defaultAction: 'Assign to GreenCare & Grounds for moisture and health check.',
    defaultPriority: 'Low',
    reason: 'Routine landscape preservation',
  },
];

const VALID_CATEGORIES = new Set(CATEGORY_RULES.map((r) => r.category));
const VALID_PRIORITIES = new Set(['Low', 'Medium', 'High', 'Urgent']);
const DISPLAY_BY_CATEGORY = Object.fromEntries(CATEGORY_RULES.map((r) => [r.category, r.display]));
const ADVISORY_NOTE = 'Advisory suggestion — Administrator decides.';

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
}

function cleanText(value, maxLen = 220) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

/**
 * Deterministic keyword fallback used whenever Gemini is unconfigured,
 * unavailable, times out, or returns invalid JSON.
 */
export function buildEcoSuggestion({ title, description, category }) {
  const text = `${title || ''} ${description || ''}`.toLowerCase();
  const matched =
    CATEGORY_RULES.find((r) => r.keywords.some((k) => text.includes(k))) ||
    CATEGORY_RULES.find((r) => r.category === category) ||
    CATEGORY_RULES[0];

  const urgentWords = ['flood', 'burst', 'hazard', 'urgent', 'spark', 'shock', 'full capacity', 'continuous'];
  const priority = urgentWords.some((w) => text.includes(w)) ? 'High' : matched.defaultPriority;
  const shortSummary = cleanText(title || description, 140) || `${matched.display} issue reported.`;

  return {
    category: matched.category,
    categoryDisplay: matched.display,
    priority,
    summary: shortSummary,
    reason:
      priority === 'High' && matched.defaultPriority !== 'High'
        ? 'Elevated hazard keywords detected'
        : matched.reason,
    recommendedAction: matched.defaultAction,
    source: 'fallback',
    note: ADVISORY_NOTE,
  };
}

/**
 * Strictly parse & validate Gemini JSON output.
 * Returns null on any invalid/incomplete response so caller falls back safely.
 */
export function parseAndValidateGeminiSuggestion(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) return null;

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

  const category = cleanText(parsed.category, 32);
  const priority = cleanText(parsed.priority, 16);
  const summary = cleanText(parsed.summary, 180);
  const recommendedAction = cleanText(parsed.recommendedAction, 220);
  const reason = cleanText(parsed.reason, 160);

  if (!VALID_CATEGORIES.has(category)) return null;
  if (!VALID_PRIORITIES.has(priority)) return null;
  if (!summary || !recommendedAction) return null;

  return {
    category,
    categoryDisplay: DISPLAY_BY_CATEGORY[category],
    priority,
    summary,
    reason: reason || 'Suggested by EcoSignal AI triage',
    recommendedAction,
    source: 'gemini',
    note: ADVISORY_NOTE,
  };
}

/**
 * Advisory-only Gemini triage with automatic deterministic fallback.
 * Never sends personal user information (no names, emails, user IDs, or tokens).
 * Never throws — report submission must never be blocked by AI availability.
 */
export async function generateEcoSuggestion(
  { title, description, category, building, area },
  options = {}
) {
  const fallback = buildEcoSuggestion({ title, description, category });
  const apiKey = options.apiKey !== undefined ? options.apiKey : env.GEMINI_API_KEY;
  const model = options.model || env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const timeoutMs = options.timeoutMs ?? 6000;
  const fetchImpl = options.fetchImpl || fetch;

  if (!apiKey) {
    return fallback;
  }

  // Strictly non-PII campus maintenance payload
  const sanitizedPayload = {
    reportedCategory: cleanText(category, 32),
    building: cleanText(building, 80),
    area: cleanText(area, 80),
    title: cleanText(title, 140),
    description: cleanText(description, 500),
  };

  const prompt = [
    'You are EcoSignal, an advisory triage assistant for a university campus sustainability team.',
    'Analyze the following environmental issue report and respond ONLY with a valid JSON object matching this exact schema:',
    '{"category":"Water|Electricity|Waste|GreenCare","priority":"Low|Medium|High|Urgent","summary":"one concise sentence","reason":"brief priority justification","recommendedAction":"concrete first maintenance step"}',
    'Do not include markdown, extra keys, or explanations.',
    `Report data: ${JSON.stringify(sanitizedPayload)}`,
  ].join('\n');

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.2,
          maxOutputTokens: 256,
        },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      console.warn(`EcoSignal Gemini fallback triggered (HTTP ${response.status})`);
      return fallback;
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const validated = parseAndValidateGeminiSuggestion(rawText);

    if (!validated) {
      console.warn('EcoSignal Gemini fallback triggered (invalid response schema)');
      return fallback;
    }

    return validated;
  } catch (err) {
    console.warn(`EcoSignal Gemini fallback triggered (${err?.name || 'network_error'})`);
    return fallback;
  }
}

export function findPossibleDuplicate(draft, openIssues) {
  const draftTokens = new Set(tokenize(`${draft.title} ${draft.description}`));
  const targetBuilding = String(draft.building || '').toLowerCase();

  let best = null;
  let bestScore = 0;

  for (const issue of openIssues) {
    if (issue.status === 'Resolved' || issue.status === 'Duplicate Confirmed') continue;
    if (issue.building.toLowerCase() !== targetBuilding) continue;
    if (issue.category !== draft.category) continue;

    const issueTokens = tokenize(`${issue.title} ${issue.description}`);
    const overlap = issueTokens.filter((t) => draftTokens.has(t)).length;
    const score = 2 + overlap;

    if (score > bestScore) {
      bestScore = score;
      best = {
        trackingId: issue.trackingId,
        reason:
          overlap > 0
            ? `Same building (${issue.building}), category (${issue.category}), and ${overlap} matching keyword(s)`
            : `Same building (${issue.building}) and category (${issue.category})`,
      };
    }
  }

  return best;
}
