import { readJSON, writeJSON } from './_utils.js';
import { LINK, KEYS_FILE, LOGS_FILE, GEO_PROVIDER } from './_config.js';

async function geoLookup(ip) {
  try {
    const res = await fetch(`${GEO_PROVIDER}/${ip}/json/`);
    if (!res.ok) return null;
    const j = await res.json();
    return {
      city: j.city || null,
      region: j.region || null,
      country: j.country_name || null,
      lat: j.latitude || null,
      lon: j.longitude || null
    };
  } catch (e) {
    console.error('geoLookup failed', e);
    return null;
  }
}

export default async function handler(req, res) {
  const key = (req.query.key || '').trim();
  if (!key) return res.status(400).json({ error: 'Missing key' });

  const keys = readJSON(KEYS_FILE);
  const idx = keys.findIndex(k => k.key === key);
  if (idx === -1) return res.status(401).json({ error: 'Invalid key' });

  const found = keys[idx];

  // activate on first use
  if (!found.activatedAt) {
    found.activatedAt = Date.now();
    found.expiresAt = found.activatedAt + 24 * 60 * 60 * 1000; // 24h
    writeJSON(KEYS_FILE, keys);
  }

  if (Date.now() > found.expiresAt) return res.status(403).json({ error: 'Key expired' });

  // log access
  const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  const geo = await geoLookup(ip.replace('::ffff:', '')) || {};
  const logs = readJSON(LOGS_FILE);
  logs.push({
    key,
    time: new Date().toISOString(),
    ip,
    city: geo.city || null,
    region: geo.region || null,
    country: geo.country || null,
    lat: geo.lat || null,
    lon: geo.lon || null
  });
  writeJSON(LOGS_FILE, logs);

  // if oneTime remove key
  if (found.oneTime) {
    keys.splice(idx, 1);
    writeJSON(KEYS_FILE, keys);
  }

  res.json({
    link: LINK,
    activatedAt: new Date(found.activatedAt).toISOString(),
    expiresAt: new Date(found.expiresAt).toISOString(),
    oneTime: !!found.oneTime
  });
}
