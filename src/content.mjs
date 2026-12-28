import fs from 'node:fs';
import path from 'node:path';

import { clone } from './places.mjs';

export function harnessVersion() {
  return JSON.parse(fs.readFileSync(path.join(clone, 'package.json'), 'utf8')).version;
}

/** What a system or an editor leaves in a clone, such as `.DS_Store`, `.a.md.swp`, or `a.md~`. */
const isJunk = (name) => name.startsWith('.') || name.endsWith('~');

/** What this version installs: path relative to the configuration folder, with `/`, and bytes. */
export function contentToInstall() {
  const root = path.join(clone, 'content');
  return fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)).split(path.sep))
    .filter((names) => !names.some(isJunk))
    .map((names) => ({ target: names.join('/'), bytes: fs.readFileSync(path.join(root, ...names)) }))
    .sort((a, b) => (a.target < b.target ? -1 : 1));
}
