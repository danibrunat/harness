import fs from 'node:fs';
import path from 'node:path';

import { hash } from './content.mjs';

// Paths in this module are relative to the configuration folder and use `/`. The folder itself is `.`

/**
 * What is at a path: null, `{ kind: 'file', hash }`, `{ kind: 'folder' }`, or `{ kind: 'other' }`.
 * A link is `other` even when it leads to a file or folder: the installer never creates one.
 */
export function look(config, target) {
  const full = path.join(config, target);
  const found = statOrNull(fs.lstatSync, full);
  if (!found) return null;
  if (found.isDirectory()) return { kind: 'folder' };
  return found.isFile() ? { kind: 'file', hash: hash(fs.readFileSync(full)) } : { kind: 'other' };
}

/** True for a folder and for a link to one: a person may keep their configuration elsewhere. */
export function leadsToFolder(config, target) {
  return statOrNull(fs.statSync, path.join(config, target))?.isDirectory() ?? false;
}

function statOrNull(stat, full) {
  try {
    return stat(full);
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    throw error;
  }
}

/** The folders above a path, from the nearest to `.` */
export function foldersAbove(target) {
  const folders = [];
  let folder = target;
  do {
    folder = path.posix.dirname(folder);
    folders.push(folder);
  } while (folder !== '.');
  return folders;
}
