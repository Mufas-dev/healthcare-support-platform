/**
 * generateAISummary(message)
 *
 * Simulates an AI triage system: keyword analysis + priority bands so NGO coordinators can
 * sort the queue quickly (who needs a clinician callback vs routine volunteer routing).
 * Swap this module for a real LLM later without changing the REST contract.
 */

const MAX_CLIP = 100;

function shortenAtWord(text, maxLen) {
  if (text.length <= maxLen) return text;
  const slice = text.slice(0, maxLen);
  const lastSpace = slice.lastIndexOf(' ');
  const head = lastSpace > 40 ? slice.slice(0, lastSpace) : slice;
  return `${head.trim()}…`;
}

/**
 * @param {string} message - Raw user message from the intake form
 * @returns {{ summary: string, priority: 'HIGH' | 'MEDIUM' | 'LOW' }}
 */
function generateAISummary(message) {
  const raw = String(message ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  const lower = raw.toLowerCase();

  if (!raw) {
    return { summary: 'No message provided.', priority: 'LOW' };
  }

  const has = (word) => new RegExp(`\\b${word}\\b`).test(lower);

  let priority = 'LOW';
  if (has('emergency') || has('urgent')) {
    priority = 'HIGH';
  } else if (has('fever') || has('pain')) {
    priority = 'MEDIUM';
  }

  let summary;
  if (has('emergency') || has('urgent')) {
    summary = '🚨 Urgent case detected. User requires immediate medical attention.';
  } else if (has('fever') || has('pain')) {
    summary = 'Patient reports health symptoms and may need medical guidance.';
  } else if (has('anxiety')) {
    summary = 'User is experiencing anxiety and may need emotional support.';
  } else if (has('volunteer')) {
    summary = 'Volunteer is offering help and support.';
  } else if (has('help')) {
    summary = 'User is requesting assistance — coordinator should review and route.';
  } else {
    summary = 'General support request submitted.';
  }

  if (raw.length > 120) {
    summary += `\n${shortenAtWord(raw, MAX_CLIP)} (full message on file.)`;
  }

  return { summary, priority };
}

module.exports = { generateAISummary };
