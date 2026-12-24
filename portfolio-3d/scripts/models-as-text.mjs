import { readFileSync, writeFileSync, rmSync } from 'node:fs';
const dir = process.argv[2] + '/models/';
for (const n of ['room', 'boxes', 'name_wall', 'name_floor', 'studio', 'shirt', 'can']) { writeFileSync(dir + n + '.json', JSON.stringify({ data: readFileSync(dir + n + '.glb').toString('base64') })); rmSync(dir + n + '.glb'); }
