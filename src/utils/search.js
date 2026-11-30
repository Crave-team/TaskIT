/**
 * Tiny typo-tolerant text matcher used by the global search box.
 * Scores 0 (no match) up to 100 (exact). `fuzzy` is true when the match only
 * works because we forgave a typo, so the UI can say "Did you mean…?".
 */
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

function editDistance(a, b) {
  // Optimal string alignment: counts a swapped pair of letters ("taks") as one typo.
  if (a === b) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

export function scoreText(query, text) {
  const q = norm(query);
  const t = norm(text);
  if (!q || !t) return { score: 0, fuzzy: false };
  if (t === q) return { score: 100, fuzzy: false };
  if (t.startsWith(q)) return { score: 90, fuzzy: false };
  const words = t.split(/[^a-z0-9]+/).filter(Boolean);
  if (words.some((w) => w.startsWith(q))) return { score: 80, fuzzy: false };
  if (t.includes(q)) return { score: 65, fuzzy: false };

  if (q.length >= 3) {
    const allowed = q.length <= 4 ? 1 : 2;
    let best = Infinity;
    for (const w of words) {
      best = Math.min(best, editDistance(q, w), editDistance(q, w.slice(0, q.length)));
    }
    if (best <= allowed) return { score: 50 - best * 10, fuzzy: true };
  }
  return { score: 0, fuzzy: false };
}

/** Best score of a query against several fields (e.g. title, tags). */
export function scoreFields(query, fields) {
  return fields.reduce(
    (best, f) => {
      const r = scoreText(query, f);
      return r.score > best.score ? r : best;
    },
    { score: 0, fuzzy: false }
  );
}

/**
 * Multi-word search across several fields: every word of the query has to match SOME field
 * (so "alpha reports" finds the Reports tab of the team named Alpha). The result is as strong
 * as the weakest word. A one-word query behaves exactly like `scoreFields`.
 */
export function scoreTokens(query, fields) {
  const words = norm(query).split(/\s+/).filter(Boolean);
  if (words.length <= 1) return scoreFields(query, fields);
  let score = 100;
  let fuzzy = false;
  for (const w of words) {
    const r = scoreFields(w, fields);
    if (!r.score) return { score: 0, fuzzy: false };
    score = Math.min(score, r.score);
    fuzzy = fuzzy || r.fuzzy;
  }
  return { score, fuzzy };
}
