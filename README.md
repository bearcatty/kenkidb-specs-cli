# kenkidb-specs-cli

Zero-dependency Node.js CLI and MIT JSON dataset for mini-excavator and plate compactor / rammer / hand-guided roller specifications: operating weight, transport dimensions, rubber track sizes, bucket pin diameter, and Japanese 350 kg kei-truck or 2t/3t/4t dump truck payload fit checks.

Covers 134 mini-excavators (Kubota, Yanmar, Komatsu, Hitachi, Kobelco, CAT, Takeuchi, Bobcat, Volvo, JCB, Wacker Neuson) and 61 compactors/rammers/rollers (Mikasa, Meiwa, Sakai, Taikyoku, Wacker Neuson).

Interactive web lookup and full charts: https://kenkidb.com/

## Requirements

- Node.js 18 or newer
- No external npm dependencies

## CLI Usage

```bash
# Look up a mini-excavator or plate compactor
node bin/kenki.mjs spec U-30-6
node bin/kenki.mjs spec MVC-F30H

# Check 350 kg kei-truck and 2t/3t/4t dump loading fit (with optional ramp/gear weight)
node bin/kenki.mjs fit MVC-F30H 25
node bin/kenki.mjs fit HV80ST --json

# List compactors that fit under the 350 kg kei-truck limit
node bin/kenki.mjs list compactors --max-kg 350
```

## JavaScript API

```js
import { findMachine, checkTruckLoading } from './src/index.mjs';

const plate = findMachine('MVC-F30H');
console.log(checkTruckLoading(plate.weightKg, 20));
```

## Running Tests

```bash
npm test
```

## License

MIT (see `LICENSE`).
