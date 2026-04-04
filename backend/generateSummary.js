/**
 * generateSummary(message)
 *
 * Why this feature is useful for NGOs:
 * - Front-line teams get long, emotional, or unstructured messages. Reading every word for every
 *   inbox item does not scale when volume spikes (outreach drives, crises, camp days).
 * - A short, consistent briefing lets coordinators prioritize and route work without losing the
 *   original message (still stored in full).
 *
 * How it helps faster response:
 * - Urgency cues (e.g. "emergency", "urgent", "help") surface in the summary line so the right
 *   person can act first. Everyone else still gets a scannable gist instead of a wall of text.
 */

const MAX_GIST_CHARS = 175;

function shortenAtWord(text, maxLen) {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  const head = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${head.trim()}…`;
}

/**
 * Returns a 1–2 line summary: shortens long text and flags urgency when keywords appear.
 * @param {string} message - Raw user message from the form
 * @returns {string}
 */
function generateSummary(message) {
  const raw = String(message ?? '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!raw) {
    return 'No message text — contact the submitter to learn what they need.';
  }

  const urgencyHits = [];
  if (/\burgent\b/i.test(raw)) urgencyHits.push('urgent');
  if (/\bemergency\b/i.test(raw)) urgencyHits.push('emergency');
  if (/\bhelp\b/i.test(raw)) urgencyHits.push('help');

  const needsPriority = urgencyHits.length > 0;
  const gist = shortenAtWord(raw, MAX_GIST_CHARS);

  const line1 = needsPriority
    ? `⚠ PRIORITY — User mentioned: ${urgencyHits.join(', ')}. ${gist}`
    : gist;

  const lines = [line1];
  if (raw.length > MAX_GIST_CHARS) {
    lines.push(`(Full message on file — ${raw.length} characters for complete context.)`);
  }

  return lines.join('\n');
}

module.exports = { generateSummary };
