// node tools/werk-klicks.mjs <out.json>  writes the clicks, cuts and accents of ?cut=werk for werk-ton.py
import fs from 'node:fs'; import { open } from '../shot.mjs';
const { pg, close } = await open(180, '&cut=werk'); fs.writeFileSync(process.argv[2], JSON.stringify(await pg.evaluate(() => window.WERK))); await close();
