import { readJSON, writeJSON } from './_utils.js';
import { ADMIN_TOKEN, KEYS_FILE } from './_config.js';

function auth(req) {
  const h = req.headers['authorization'] || '';
  if (!h.startsWith('Bearer ')) return false;
  const token = h.slice(7).trim();
  return token === ADMIN_TOKEN;
}

export default function handler(req, res) {
  if (!auth(req)) return res.status(401).json({ error: 'Unauthorized' });
  if (req.method !== 'DELETE') return res.status(405).json({ error: 'Use DELETE' });
  const key = req.query.key || req.url.split('?key=')[1] || '';
  if (!key) return res.status(400).json({ error: 'Missing key param' });
  const keys = readJSON(KEYS_FILE);
  const idx = keys.findIndex(k => k.key === key);
  if (idx === -1) return res.status(404).json({ error: 'Key not found' });
  keys.splice(idx, 1);
  writeJSON(KEYS_FILE, keys);
  res.json({ ok: true });
}
