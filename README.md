# FileSure — Company Search

A company search page over 600 companies. People rarely type a company's
name the way it is registered, so this search finds the right company anyway:
by current name, old name or company number (CIN), even with a spelling mistake.

## Stack
- **Frontend:** HTML, CSS, JavaScript (design matched to filesure.in)
- **Backend:** Node.js + Express API
- **Data:** `companies.csv` (600 companies), served as JSON

## What it does
- Fuzzy search — a misspelt name still finds the right company
- Old names are searchable and shown on the card
- Filters for state and status
- Clear empty state that says what to try next
- All 600 companies listed A to Z at the bottom
- Works on phone and laptop

## Run it
```bash
npm install
npm start
# open http://localhost:5000
```

## API
- `GET /api/companies?q=bluepek&state=Delhi&status=Active`
- `GET /api/filters`

## How the search works
Each company is scored against the query: exact match first, then
starts-with, then contains, then word-by-word matching that allows
1–2 letter spelling mistakes (Levenshtein distance). Results are
ranked by score, so the closest company comes first.

## Folders
- `client/` — the search page
- `server/` — Express API and search logic
- `ai-chats/` — full AI conversations used to build this
