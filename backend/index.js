const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { generateSummary } = require('./generateSummary');

const app = express();
const PORT = process.env.PORT || 4000;

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'requests.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readRequests() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    let parsed = JSON.parse(raw);

    // Seed a few demo entries if the store is empty so the dashboard
    // looks populated the first time the app is opened.
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const now = Date.now();
      const m1 =
        'I have had a low-grade fever and body ache since yesterday evening and would like to know what to monitor at home.';
      const m2 =
        'I can volunteer 4–5 hours a week for phone check-ins with elderly patients in the city.';
      const m3 =
        'We are a small local group willing to help with medicine pick-ups and basic logistics for patients.';
      parsed = [
        {
          id: 'sample-' + (now - 3 * 60 * 60 * 1000),
          name: 'Ananya (demo)',
          email: 'ananya.demo@example.org',
          phone: '+91 98765 00001',
          role: 'patient',
          message: m1,
          summary: generateSummary(m1),
          createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'sample-' + (now - 2 * 60 * 60 * 1000),
          name: 'Rohan (demo)',
          email: 'rohan.volunteer@example.org',
          phone: '+91 98765 00002',
          role: 'volunteer',
          message: m2,
          summary: generateSummary(m2),
          createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'sample-' + (now - 60 * 60 * 1000),
          name: 'Community group (demo)',
          email: 'community.demo@example.org',
          phone: '',
          role: 'volunteer',
          message: m3,
          summary: generateSummary(m3),
          createdAt: new Date(now - 60 * 60 * 1000).toISOString(),
        },
      ];
      writeRequests(parsed);
    }

    // Always return newest entries first.
    return parsed
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (e) {
    console.error('Failed to read requests file:', e);
    return [];
  }
}

function writeRequests(requests) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(requests, null, 2));
}

/** Comma-separated list, e.g. https://app.vercel.app,http://localhost:5173 — if unset, all origins allowed. */
function parseAllowedOrigins() {
  const raw = process.env.ALLOWED_ORIGINS;
  if (!raw || typeof raw !== 'string') return null;
  const list = raw.split(',').map((s) => s.trim()).filter(Boolean);
  return list.length ? list : null;
}

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (!allowedOrigins) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      callback(null, false);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  }),
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/requests', (req, res) => {
  const role = req.query.role;
  const all = readRequests();
  const filtered = role ? all.filter((r) => r.role === role) : all;
  res.json(filtered);
});

app.post('/api/requests', (req, res) => {
  const { name, email, phone, role, message } = req.body || {};

  if (!name || !email || !role || !message) {
    return res.status(400).json({ error: 'Name, email, role and message are required.' });
  }

  const all = readRequests();
  const summary = generateSummary(message);
  const entry = {
    id: Date.now().toString(),
    name,
    email,
    phone: phone || '',
    role,
    message,
    summary,
    createdAt: new Date().toISOString(),
  };

  all.unshift(entry);
  writeRequests(all);

  res.status(201).json({ entry, summary });
});

app.listen(PORT, () => {
  console.log(`Mini Healthcare backend listening on http://localhost:${PORT}`);
  console.log(`  GET  /api/health   GET|POST /api/requests`);
  if (allowedOrigins?.length) {
    console.log(`  CORS allowlist (${allowedOrigins.length}): ${allowedOrigins.join(', ')}`);
  } else {
    console.log('  CORS: all browser origins allowed (set ALLOWED_ORIGINS to restrict)');
  }
});

