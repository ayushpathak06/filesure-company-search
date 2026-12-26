// Fuzzy search: finds a company by name, old name or CIN,
// even when the user types it with a spelling mistake.

const norm = s => (s || '').toLowerCase().replace(/[^a-z0-9]/g, '');

// How many letter changes between two words (Levenshtein distance)
function editDistance(a, b) {
  const m = a.length, n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return d[m][n];
}

function scoreCompany(company, query) {
  const nq = norm(query);
  if (!nq) return 100;
  let best = 0;
  const fields = [company.name, company.old_name, company.company_number, company.state, company.status, String(company.incorporated).slice(0,4), String(company.paid_up_capital_inr)].filter(Boolean);

  fields.forEach((field, fi) => { const weight = fi === 0 ? 1 : fi === 1 ? 0.94 : 1;
    const nf = norm(field);
    const words = field.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const isNumber = /^\d+$/.test(field);

    if (nf === nq) best = Math.max(best, 100 * weight);            // exact match
    else if (nf.startsWith(nq)) best = Math.max(best, 92 * weight); // starts with
    else if (nf.includes(nq)) best = Math.max(best, 82 * weight);   // contains

    // Word-by-word match, allowing small spelling mistakes
    const queryWords = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    if (queryWords.length && !isNumber) {
      let hits = 0;
      for (const t of queryWords) {
        if (words.includes(t)) hits += 1;
        else if (t.length >= 3 && words.some(w => w.startsWith(t))) hits += 0.85;
        else if (words.some(w => Math.abs(w.length - t.length) <= 1 && editDistance(w, t) === 1)) hits += 0.7;
        else if (t.length > 5 && words.some(w => editDistance(w, t) === 2)) hits += 0.5;
      }
      best = Math.max(best, (hits / queryWords.length) * 78 * weight);
    }
  });
  return best;
}

function searchCompanies(companies, query, { state = '', status = '' } = {}) {
  const q = String(query).trim().slice(0, 120);
  return companies
    .map(company => ({ company, score: scoreCompany(company, q) }))
    .filter(x => x.score >= 40)
    .filter(x => !state || x.company.state === state)
    .filter(x => !status || x.company.status === status)
    .sort((a, b) => b.score - a.score || a.company.name.localeCompare(b.company.name))
    .map(x => x.company);
}

module.exports = { searchCompanies, scoreCompany };
