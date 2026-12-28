import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

// Paths in this module are relative to the configuration folder and use `/`. The folder itself is `.`

export const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');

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

/**
 * Which of these folders have nothing in them once `removed` is gone, the inner ones first. A link
 * is never one of them.
 */
export function foldersLeftEmpty(config, folders, removed) {
  const gone = new Set(removed);
  const emptied = [];
  // A folder sorts before what is inside it, so the reverse order reaches the inner ones first.
  for (const folder of folders.toSorted().reverse()) {
    if (look(config, folder)?.kind !== 'folder') continue;
    const names = fs.readdirSync(path.join(config, folder));
    if (!names.every((name) => gone.has(path.posix.join(folder, name)))) continue;
    gone.add(folder);
    emptied.push(folder);
  }
  return emptied;
}

export function removeFiles(config, targets) {
  for (const target of targets) fs.unlinkSync(path.join(config, target));
}

/** Folders in the order of `foldersLeftEmpty`. They are empty by now. */
export function removeFolders(config, folders) {
  for (const folder of folders) fs.rmdirSync(path.join(config, folder));
}
