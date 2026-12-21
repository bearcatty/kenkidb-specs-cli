#!/usr/bin/env node
import { listExcavators, listCompactors, findMachine, checkTruckLoading } from '../src/index.mjs';

const args = process.argv.slice(2);
const asJson = args.includes('--json');

function getFlag(name) {
  const idx = args.indexOf(name);
  return idx >= 0 && idx + 1 < args.length ? args[idx + 1] : null;
}

const positional = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--json') continue;
  if (args[i].startsWith('--')) {
    i++;
    continue;
  }
  positional.push(args[i]);
}

const [cmd, a, b] = positional;

function usage() {
  console.log(`kenki - Mini-excavator, plate compactor, and 350 kg kei-truck / dump loading CLI

Usage:
  kenki spec <model> [--json]
  kenki fit <model_or_kg> [extra_gear_kg] [--json]
  kenki list <excavators|compactors> [--brand kubota] [--max-kg 350] [--json]`);
}

if (!cmd || cmd === '-h' || cmd === '--help') {
  usage();
  process.exit(0);
}

if (cmd === 'spec') {
  const m = findMachine(a);
  if (!m) {
    console.error(`Machine not found: ${a || ''}`);
    process.exit(1);
  }
  const load = checkTruckLoading(m.weightKg);
  if (asJson) {
    console.log(JSON.stringify({ ...m, truckLoading: load }, null, 2));
  } else if (m.kind === 'excavator') {
    console.log(`${m.brand.toUpperCase()} ${m.model} (Mini Excavator)`);
    console.log(`Weight     : ${m.weightKg} kg (${Math.round(m.weightKg * 2.20462)} lbs)`);
    console.log(`Transport  : ${m.lengthMm} x ${m.widthMm} x ${m.heightMm} mm (L x W x H)`);
    console.log(`Track Size : ${m.crawlerSize} mm`);
    console.log(`Bucket Pin : ${m.pinMm} mm (Arm width: ${m.armWidthMm} mm)`);
    console.log(`Truck Fit  : 2t=${load.dump2t.fits ? 'OK' : 'OVER'} | 3t=${load.dump3t.fits ? 'OK' : 'OVER'} | 4t=${load.dump4t.fits ? 'OK' : 'OVER'}`);
  } else {
    console.log(`${m.brand} ${m.model} (${m.type})`);
    console.log(`Weight     : ${m.weightKg} kg (Kei-truck 350 kg: ${load.keiTruck350kg.fits ? `OK, +${load.keiTruck350kg.marginKg} kg margin` : 'OVER'})`);
    console.log(`Plate      : ${m.plateLenMm} x ${m.plateWidMm} mm | Force: ${m.forceKn} kN`);
    console.log(`Engine     : ${m.engine} | Oil: ${m.engOilCc} cc | Plug: ${m.sparkPlug}`);
  }
  process.exit(0);
}

if (cmd === 'fit') {
  const extra = Number(b || 0);
  let kg = Number(a);
  let label = `${kg} kg`;
  if (!Number.isFinite(kg) || kg <= 0) {
    const m = findMachine(a);
    if (!m) {
      console.error(`Unknown model or weight: ${a || ''}`);
      process.exit(1);
    }
    kg = m.weightKg;
    label = `${m.brand} ${m.model} (${kg} kg)`;
  }
  const res = checkTruckLoading(kg, extra);
  if (asJson) {
    console.log(JSON.stringify({ input: label, extraGearKg: extra, ...res }, null, 2));
  } else {
    console.log(`Load       : ${label}${extra ? ` + ${extra} kg gear = ${res.totalKg} kg` : ''}`);
    console.log(`Kei 350kg  : ${res.keiTruck350kg.fits ? 'FITS' : 'OVER'} (${res.keiTruck350kg.marginKg >= 0 ? '+' : ''}${res.keiTruck350kg.marginKg} kg)`);
    console.log(`2t Dump    : ${res.dump2t.fits ? 'FITS' : 'OVER'} (${res.dump2t.marginKg >= 0 ? '+' : ''}${res.dump2t.marginKg} kg)`);
    console.log(`3t Dump    : ${res.dump3t.fits ? 'FITS' : 'OVER'} (${res.dump3t.marginKg >= 0 ? '+' : ''}${res.dump3t.marginKg} kg)`);
    console.log(`4t Dump    : ${res.dump4t.fits ? 'FITS' : 'OVER'} (${res.dump4t.marginKg >= 0 ? '+' : ''}${res.dump4t.marginKg} kg)`);
  }
  process.exit(0);
}

if (cmd === 'list') {
  const brand = getFlag('--brand');
  const maxKg = getFlag('--max-kg');
  const rows = a === 'compactors'
    ? listCompactors({ brand, maxWeightKg: maxKg })
    : listExcavators(brand).filter((m) => (maxKg != null ? m.weightKg <= Number(maxKg) : true));
  if (asJson) {
    console.log(JSON.stringify(rows, null, 2));
  } else {
    for (const r of rows) {
      console.log(`${String(r.brand).padEnd(14)} ${String(r.model).padEnd(16)} ${String(r.weightKg).padStart(5)} kg`);
    }
  }
  process.exit(0);
}

usage();
process.exit(1);
