import fs from 'node:fs';
import path from 'node:path';

import { findConflicts } from './conflicts.mjs';
import { contentToInstall, harnessVersion, hash } from './content.mjs';
import { readRecord, RECORD_FILE, removeTemporaryFolder, replaceFile, writeRecord } from './record.mjs';

export function install(config) {
  // Plan by reading only. Entries of an earlier version stay in the record, so that uninstalling
  // still knows about their files.
  const previous = readRecord(config);
  const content = contentToInstall();
  const conflicts = findConflicts(config, previous, content.map(({ target }) => target));
  if (conflicts.size > 0) return { conflicts };
  const record = {
    schema: 1,
    version: harnessVersion(),
    profile: 'eco',
    tools: ['claude'],
    state: 'installing',
    files: { ...previous?.files },
    directories: previous?.directories ?? [],
  };
  for (const { target, bytes } of content) {
    record.files[target] = { ...record.files[target], pending: hash(bytes) };
  }
  const targets = [RECORD_FILE, ...content.map(({ target }) => target)];
  record.directories = [
    ...new Set([...record.directories, ...missingDirectories(config, targets)]),
  ].sort();

  // The record goes first: if the run is interrupted, it already says which files are ours.
  writeRecord(config, record);
  for (const { target, bytes } of content) replaceFile(config, target, bytes);

  for (const { target, bytes } of content) record.files[target] = { installed: hash(bytes) };
  record.state = 'complete';
  writeRecord(config, record);
  removeTemporaryFolder(config);
  return { record, conflicts };
}

/** The folders that installing will create. `.` is the configuration folder itself. */
function missingDirectories(config, targets) {
  const directories = new Set();
  for (const target of targets) {
    let directory = target;
    do {
      directory = path.posix.dirname(directory);
      directories.add(directory);
    } while (directory !== '.');
  }
  return [...directories].filter((directory) => !fs.existsSync(path.join(config, directory)));
}
