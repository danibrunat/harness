import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { clone } from './places.mjs';

export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

export function harnessVersion() {
  return JSON.parse(fs.readFileSync(path.join(clone, 'package.json'), 'utf8')).version;
}

/** What this version installs: path relative to the configuration folder, with `/`, and bytes. */
export function contentToInstall() {
  const root = path.join(clone, 'content');
  return fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const full = path.join(entry.parentPath, entry.name);
      const target = path.relative(root, full).split(path.sep).join('/');
      return { target, bytes: fs.readFileSync(full) };
    })
    .sort((a, b) => (a.target < b.target ? -1 : 1));
}
