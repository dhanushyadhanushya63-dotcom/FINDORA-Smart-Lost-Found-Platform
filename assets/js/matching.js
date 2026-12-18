/**
 * FINDORA – Frontend Smart Matching Helper
 * Demonstrates Step 03: "MATCH – System suggests possible matches"
 * (Mirrors matching rules planned for the Spring Boot service layer)
 */

const STOP_WORDS = new Set([
  'the', 'and', 'with', 'near', 'from', 'lost', 'found', 'item', 'card',
  'for', 'was', 'inside', 'have', 'this', 'that', 'after', 'around'
]);

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 3 && !STOP_WORDS.has(w));
}

export function scoreItemPair(a, b) {
  if (!a || !b || a.id === b.id) return { score: 0, reasons: [] };
  if (a.type === b.type) return { score: 0, reasons: [] };
  if (a.status === 'Returned' || b.status === 'Returned') return { score: 0, reasons: [] };

  const sameCategory = a.category === b.category;
  const compatibleElectronics =
    (a.category === 'Phone' && b.category === 'Electronics') ||
    (a.category === 'Electronics' && b.category === 'Phone');

  if (!sameCategory && !compatibleElectronics) {
    return { score: 0, reasons: [] };
  }

  let score = 0;
  const reasons = [];

  if (sameCategory) {
    score += 45;
    reasons.push(`Same category (${a.category})`);
  } else {
    score += 25;
    reasons.push('Related electronics category');
  }

  if (a.venueType === b.venueType) {
    score += 20;
    reasons.push(`Same space (${a.venueType})`);
  }

  const tokensA = new Set(tokenize(`${a.title} ${a.description} ${a.location}`));
  const tokensB = new Set(tokenize(`${b.title} ${b.description} ${b.location}`));
  const shared = [...tokensA].filter(t => tokensB.has(t));

  if (shared.length > 0) {
    const keywordPoints = Math.min(30, shared.length * 10);
    score += keywordPoints;
    reasons.push(`Keywords: ${shared.slice(0, 3).join(', ')}`);
  }

  const dateA = new Date(a.dateOccurred).getTime();
  const dateB = new Date(b.dateOccurred).getTime();
  if (!Number.isNaN(dateA) && !Number.isNaN(dateB)) {
    const diffDays = Math.abs(dateA - dateB) / (1000 * 60 * 60 * 24);
    if (diffDays <= 2) {
      score += 10;
      reasons.push('Occurred within 48 hrs');
    }
  }

  return { score: Math.min(99, score), reasons };
}

export function findMatchesForItem(targetItem, allItems, threshold = 50) {
  return allItems
    .map(candidate => {
      const { score, reasons } = scoreItemPair(targetItem, candidate);
      return { item: candidate, score, reasons };
    })
    .filter(m => m.score >= threshold)
    .sort((x, y) => y.score - x.score);
}

export function findAllSuggestedPairs(allItems, threshold = 55) {
  const lostItems = allItems.filter(i => i.type === 'LOST' && i.status !== 'Returned');
  const foundItems = allItems.filter(i => i.type === 'FOUND' && i.status !== 'Returned');
  const pairs = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const { score, reasons } = scoreItemPair(lost, found);
      if (score >= threshold) {
        pairs.push({ lost, found, score, reasons });
      }
    }
  }

  return pairs.sort((a, b) => b.score - a.score);
}


// Scoring breakdown: Category (45) + Venue (20) + Keywords (up to 30) + Date <= 48h (10)
