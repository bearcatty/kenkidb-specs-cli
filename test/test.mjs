import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listExcavators, listCompactors, findMachine, checkTruckLoading } from '../src/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BIN = path.resolve(__dirname, '../bin/kenki.mjs');

test('dataset contains 134 excavators and 61 compactors with positive weights', () => {
  const ex = listExcavators();
  const cp = listCompactors();
  assert.equal(ex.length, 134);
  assert.equal(cp.length, 61);
  for (const m of ex) assert.ok(m.weightKg > 0 && m.pinMm > 0 && m.crawlerSize);
  for (const c of cp) assert.ok(c.weightKg > 0 && c.model);
});

test('kei-truck 350 kg and dump truck loading math is exact', () => {
  const mvc = findMachine('MVC-F30H');
  assert.ok(mvc && mvc.kind === 'compactor');
  const fitKei = checkTruckLoading(mvc.weightKg, 20);
  assert.equal(fitKei.keiTruck350kg.fits, true);
  assert.equal(fitKei.keiTruck350kg.marginKg, 350 - (mvc.weightKg + 20));

  const roller = findMachine('HV80ST');
  assert.ok(roller && roller.weightKg === 740);
  const fitRoller = checkTruckLoading(roller.weightKg);
  assert.equal(fitRoller.keiTruck350kg.fits, false);
  assert.equal(fitRoller.dump2t.fits, true);
});

test('CLI spec and fit commands emit valid JSON', () => {
  const out = JSON.parse(execFileSync(process.execPath, [BIN, 'spec', 'U-30-6', '--json'], { encoding: 'utf8' }));
  assert.equal(out.kind, 'excavator');
  assert.equal(out.model, 'U-30-6');
  assert.equal(out.truckLoading.dump4t.fits, true);
});
