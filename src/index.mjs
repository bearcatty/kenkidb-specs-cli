import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../data/kenki-specs.json');

const dataset = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

export function listExcavators(brand) {
  if (!brand) return dataset.excavators;
  const q = norm(brand);
  return dataset.excavators.filter((m) => norm(m.brand) === q);
}

export function listCompactors(filters = {}) {
  return dataset.compactors.filter((c) => {
    if (filters.brand && norm(c.brand) !== norm(filters.brand)) return false;
    if (filters.type && norm(c.type) !== norm(filters.type)) return false;
    if (filters.maxWeightKg != null && c.weightKg > Number(filters.maxWeightKg)) return false;
    return true;
  });
}

export function findMachine(query) {
  const q = norm(query);
  if (!q) return null;
  const ex =
    dataset.excavators.find((m) => norm(`${m.brand}${m.model}`) === q || norm(m.slug) === q || norm(m.model) === q) ||
    dataset.excavators.find((m) => norm(`${m.brand} ${m.model} ${m.slug}`).includes(q));
  if (ex) return { kind: 'excavator', ...ex };

  const cp =
    dataset.compactors.find((c) => norm(`${c.brand}${c.model}`) === q || norm(c.slug) === q || norm(c.model) === q) ||
    dataset.compactors.find((c) => norm(`${c.brand} ${c.model} ${c.slug}`).includes(q));
  if (cp) return { kind: 'compactor', ...cp };
  return null;
}

export function checkTruckLoading(weightKg, extraGearKg = 0) {
  const totalKg = Number(weightKg) + Number(extraGearKg || 0);
  if (!Number.isFinite(totalKg) || totalKg <= 0) {
    throw new RangeError('weightKg must be a positive number');
  }
  const keiMax = 350;
  const dump2tMax = 2000;
  const dump3tMax = 3000;
  const dump4tMax = 4000;
  return {
    totalKg,
    keiTruck350kg: { fits: totalKg <= keiMax, marginKg: keiMax - totalKg },
    dump2t: { fits: totalKg <= dump2tMax, marginKg: dump2tMax - totalKg },
    dump3t: { fits: totalKg <= dump3tMax, marginKg: dump3tMax - totalKg },
    dump4t: { fits: totalKg <= dump4tMax, marginKg: dump4tMax - totalKg },
  };
}
