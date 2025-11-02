import { readJSON } from './_utils.js';
import { ADMIN_TOKEN, KEYS_FILE } from './_config.js';

function auth(req) {
  const h = req.headers['authorization'] || '';
  if (!h.startsWith('Bearer ')) return false;
  const token = h.slice(7).trim();
  return token === ADMIN_TOKEN;
}

export default function handler(req, res) {
  if (!auth(req)) return res.status(401).json({ error: 'Unauthorized' });
  const keys = readJSON(KEYS_FILE);
  res.json(keys);
}
