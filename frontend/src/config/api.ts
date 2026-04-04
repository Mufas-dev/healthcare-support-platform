/**
 * Backend base URL (no trailing slash).
 * Local: run `npm run dev` in /backend (default port 4000).
 * Production: set VITE_API_BASE in Vercel to your hosted API, e.g. https://xxx.onrender.com
 */
const raw = import.meta.env.VITE_API_BASE?.trim() || 'http://localhost:4000';

export const API_BASE = raw.replace(/\/+$/, '');
