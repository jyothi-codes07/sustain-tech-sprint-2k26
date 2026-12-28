/**
 * Deterministic EcoSignal triage & duplicate detection helper.
 * Always advisory only — never auto-assigns staff, auto-closes reports, or changes status.
 */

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

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);
}

export function findPossibleDuplicate(draft, existingIssues = []) {
  const draftTokens = new Set(tokenize(`${draft.title || ''} ${draft.description || ''}`));
  const draftBuilding = (draft.building || '').toLowerCase();
  const draftCategory = draft.category || draft.selectedCategory;

  let best = null;
  let bestScore = 0;

  for (const issue of existingIssues) {
    if (issue.status === 'Resolved' || issue.status === 'Duplicate Confirmed') continue;
    if (draft.id && issue.id === draft.id) continue;

    const sameBuilding = draftBuilding && issue.building.toLowerCase() === draftBuilding;
    const sameCategory = draftCategory && issue.category === draftCategory;
    if (!sameBuilding || !sameCategory) continue;

    const issueTokens = tokenize(`${issue.title} ${issue.description}`);
    const overlap = issueTokens.filter((w) => draftTokens.has(w)).length;
    const score = 2 + overlap; // Base 2 for same building + category

    if (score > bestScore) {
      bestScore = score;
      best = {
        issue,
        reason:
          overlap > 0
            ? `Same building (${issue.building}), category (${issue.category}), and ${overlap} matching keyword(s)`
            : `Same building (${issue.building}) and category (${issue.category})`,
      };
    }
  }

  return best;
}

export function analyzeReportDraft({ title = '', description = '', building = '', selectedCategory = '' }, existingIssues = []) {
  const text = `${title} ${description}`.toLowerCase();

  let matched = CATEGORY_RULES.find((rule) =>
    rule.keywords.some((word) => text.includes(word))
  );

  if (!matched && selectedCategory) {
    matched = CATEGORY_RULES.find((rule) => rule.category === selectedCategory);
  }

  if (!matched) {
    matched = CATEGORY_RULES[0];
  }

  const urgentWords = ['flood', 'burst', 'hazard', 'urgent', 'spark', 'shock', 'full capacity', 'continuous'];
  const suggestedPriority = urgentWords.some((w) => text.includes(w))
    ? 'High'
    : matched.defaultPriority;

  const duplicateMatch = findPossibleDuplicate(
    { title, description, building, category: selectedCategory || matched.category },
    existingIssues
  );

  return {
    category: matched.category,
    categoryDisplay: matched.display,
    priority: suggestedPriority,
    priorityReason:
      suggestedPriority === 'High' && matched.defaultPriority !== 'High'
        ? 'Elevated hazard keywords detected'
        : matched.reason,
    recommendedAction: matched.defaultAction,
    duplicate: duplicateMatch?.issue || null,
    duplicateReason: duplicateMatch?.reason || '',
  };
}
