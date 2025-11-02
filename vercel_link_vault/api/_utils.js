import fs from 'fs';
import path from 'path';

export function readJSON(file) {
  try {
    const p = path.join(process.cwd(), file);
    if (!fs.existsSync(p)) return [];
    const raw = fs.readFileSync(p, 'utf8');
    return JSON.parse(raw || '[]');
  } catch (e) {
    console.error('readJSON error', e);
    return [];
  }
}

export function writeJSON(file, data) {
  try {
    const p = path.join(process.cwd(), file);
    fs.writeFileSync(p, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('writeJSON error', e);
  }
}
