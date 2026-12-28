import { isDeepStrictEqual } from 'node:util';

import { findConflicts } from './conflicts.mjs';
import { contentToInstall, harnessVersion, hash } from './content.mjs';
import { foldersAbove, foldersLeftEmpty, look, removeFile, removeFolders } from './files.mjs';
import { isOurs, readRecord, RECORD_FILE, removeTemporaryFolder, replaceFile, writeRecord } from './record.mjs';

/**
 * Decides everything by reading only. `steps` is what the person sees, in a preview and in a real
 * run: `[action, path]` pairs.
 */
export function planInstall(config) {
  const previous = readRecord(config);
  const recorded = previous?.files ?? {};
  const content = new Map(contentToInstall().map(({ target, bytes }) => [target, bytes]));
  const conflicts = findConflicts(config, previous, [...content.keys()]);

  const steps = [];
  const writes = [];
  const removals = [];
  const during = {}; // The files in the record while the run is not complete.
  const after = {}; // The files in the record when it is.

  for (const target of [...new Set([...Object.keys(recorded), ...content.keys()])].sort()) {
    const entry = Object.hasOwn(recorded, target) ? recorded[target] : null;
    const bytes = content.get(target);
    const next = bytes && hash(bytes);
    const found = look(config, target);

    if (!found) {
      if (!next) continue; // Neither on disk nor in this version: nothing to remember.
      steps.push(['create', target]);
      writes.push({ target, bytes });
      during[target] = { pending: next };
      after[target] = { installed: next };
    } else if (next && found.hash === next) {
      during[target] = after[target] = { installed: next };
    } else if (!isOurs(entry, found)) {
      steps.push(['keep', target]);
      during[target] = after[target] = { installed: entry?.installed ?? entry?.pending };
    } else if (next) {
      steps.push(['update', target]);
      writes.push({ target, bytes });
      // The hash on disk, not the recorded one: an interrupted run may have written `pending`.
      during[target] = { installed: found.hash, pending: next };
      after[target] = { installed: next };
    } else {
      steps.push(['remove', target]);
      removals.push(target);
      during[target] = { installed: found.hash };
    }
  }

  const needed = new Set([RECORD_FILE, ...Object.keys(after)].flatMap(foldersAbove));
  const created = [...needed].filter((folder) => !look(config, folder)).sort();
  const known = (previous?.directories ?? []).filter((folder) => look(config, folder));
  const directories = [...new Set([...known, ...created])].sort();
  const emptied = foldersLeftEmpty(
    config,
    directories.filter((folder) => !needed.has(folder)),
    removals,
  );
  steps.push(...created.map((folder) => ['create', `${folder}/`]));
  steps.push(...emptied.map((folder) => ['remove', `${folder}/`]));

  const record = {
    schema: 1,
    version: harnessVersion(),
    profile: 'eco',
    tools: ['claude'],
    state: 'complete',
    files: after,
    directories: directories.filter((folder) => !emptied.includes(folder)),
  };
  if (!previous) steps.push(['create', RECORD_FILE]);
  else if (!isDeepStrictEqual(previous, record)) steps.push(['update', RECORD_FILE]);

  return {
    conflicts,
    steps,
    writes,
    removals,
    emptied,
    record,
    installing: { ...record, state: 'installing', files: during, directories },
  };
}

export function applyInstall(config, plan) {
  if (plan.steps.every(([action]) => action === 'keep')) return;
  // The record goes first: if the run is interrupted, it already says which files are ours.
  writeRecord(config, plan.installing);
  for (const { target, bytes } of plan.writes) replaceFile(config, target, bytes);
  for (const target of plan.removals) removeFile(config, target);
  removeFolders(config, plan.emptied);
  writeRecord(config, plan.record);
  removeTemporaryFolder(config);
}
