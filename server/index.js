const express = require('express');
const cors = require('cors');
const path = require('path');
const companies = require('./companies.json');
const { searchCompanies } = require('./search');

const app = express();
app.use(cors());
app.use(express.json());

// GET /api/companies?q=bluepek&state=Delhi&status=Active
app.get('/api/companies', (req, res) => {
  const { q = '', state = '', status = '' } = req.query;
  const results = searchCompanies(companies, q, { state, status });
  res.json({ count: results.length, results });
});

// Filter options for the dropdowns
app.get('/api/filters', (req, res) => {
  res.json({
    states: [...new Set(companies.map(c => c.state))].sort(),
    statuses: [...new Set(companies.map(c => c.status))].sort(),
  });
});

app.use(express.static(path.join(__dirname, '..', 'client')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`FileSure search running on http://localhost:${PORT}`));
