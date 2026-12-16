// Chỉ xuất tên công cụ; không xuất đường dẫn hoặc nội dung implementation.
// node scripts/audit-reference-libraries.mjs /absolute/path/to/folder
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { isAbsolute } from 'node:path';
const base = process.argv[2];
if (!base || !isAbsolute(base)) throw new Error('Cần đường dẫn tuyệt đối.');
const paths = execFileSync('rg', ['--files', '--hidden', '-g', 'package.json', '-g', '!node_modules', '-g', '!.git', '-g', '!dist', '-g', '!cdk.out', '-g', '!.serverless', base], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
const names = new Set();
for (const path of paths) {
  const manifest = JSON.parse(readFileSync(path, 'utf8'));
  for (const kind of ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies']) {
    for (const name of Object.keys(manifest[kind] ?? {})) names.add(name);
  }
}
console.log(JSON.stringify([...names].sort(), null, 2));
