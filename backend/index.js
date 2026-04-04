const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { generateAISummary } = require('./generateAISummary');

const app = express();
const PORT = process.env.PORT || 4000;

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'requests.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function inferPriorityFromMessage(msg) {
  const m = String(msg || '');
  if (/\b(emergency|urgent)\b/i.test(m)) return 'HIGH';
  if (/\b(fever|pain)\b/i.test(m)) return 'MEDIUM';
  return 'LOW';
}

/** Backfill priority for older rows (before priority field existed). */
function normalizeRequest(r) {
  if (r.priority === 'HIGH' || r.priority === 'MEDIUM' || r.priority === 'LOW') {
    return r;
  }
  if (r.summaryUrgent) {
    return { ...r, priority: 'HIGH' };
  }
  return { ...r, priority: inferPriorityFromMessage(r.message) };
}

function sortRequestsForDashboard(rows) {
  const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  return rows.slice().sort((a, b) => {
    const pa = order[a.priority] ?? 2;
    const pb = order[b.priority] ?? 2;
    if (pa !== pb) return pa - pb;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

function readRequests() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify([]));
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    let parsed = JSON.parse(raw);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      const now = Date.now();
      const m1 =
        'I have had a low-grade fever and body ache since yesterday evening and would like to know what to monitor at home.';
      const m2 =
        'I can volunteer 4–5 hours a week for phone check-ins with elderly patients in the city.';
      const m3 =
        'We are a small local group willing to help with medicine pick-ups and basic logistics for patients.';
      const s1 = generateAISummary(m1);
      const s2 = generateAISummary(m2);
      const s3 = generateAISummary(m3);
      parsed = [
        {
          id: 'sample-' + (now - 3 * 60 * 60 * 1000),
          name: 'Ananya (demo)',
          email: 'ananya.demo@example.org',
          phone: '+91 98765 00001',
          role: 'patient',
          message: m1,
          summary: s1.summary,
          priority: s1.priority,
          createdAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'sample-' + (now - 2 * 60 * 60 * 1000),
          name: 'Rohan (demo)',
          email: 'rohan.volunteer@example.org',
          phone: '+91 98765 00002',
          role: 'volunteer',
          message: m2,
          summary: s2.summary,
          priority: s2.priority,
          createdAt: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: 'sample-' + (now - 60 * 60 * 1000),
          name: 'Community group (demo)',
          email: 'community.demo@example.org',
          phone: '',
          role: 'volunteer',
          message: m3,
          summary: s3.summary,
          priority: s3.priority,
          createdAt: new Date(now - 60 * 60 * 1000).toISOString(),
        },
      ];
      writeRequests(parsed);
    }

    const normalized = parsed.map(normalizeRequest);
    return sortRequestsForDashboard(normalized);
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
  const sorted = sortRequestsForDashboard(filtered);
  res.json(sorted);
});

app.post('/api/requests', (req, res) => {
  const { name, email, phone, role, message } = req.body || {};

  if (!name || !email || !role || !message) {
    return res.status(400).json({ error: 'Name, email, role and message are required.' });
  }

  const createdAt = new Date().toISOString();
  const { summary, priority } = generateAISummary(message);
  const entry = {
    id: Date.now().toString(),
    name,
    email,
    phone: phone || '',
    role,
    message,
    summary,
    priority,
    createdAt,
  };

  const all = readRequests();
  all.unshift(entry);
  writeRequests(sortRequestsForDashboard(all));

  res.status(201).json({ entry, summary, priority });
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
