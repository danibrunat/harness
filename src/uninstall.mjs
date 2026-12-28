import { foldersLeftEmpty, look, removeFile, removeFolders } from './files.mjs';
import { isOurs, readRecord, RECORD_FILE, removeTemporaryFolder } from './record.mjs';

/** Decides everything by reading only. Returns null when there is nothing to uninstall. */
export function planUninstall(config) {
  const record = readRecord(config);
  if (!record) return null;

  const steps = [];
  const removals = [];
  for (const target of Object.keys(record.files).sort()) {
    const found = look(config, target);
    if (!found) continue;
    if (isOurs(record.files[target], found)) removals.push(target);
    steps.push([removals.at(-1) === target ? 'remove' : 'keep', target]);
  }
  steps.push(['remove', RECORD_FILE]);
  const emptied = foldersLeftEmpty(config, record.directories, [...removals, RECORD_FILE]);
  steps.push(...emptied.map((folder) => ['remove', `${folder}/`]));
  return { steps, removals, emptied };
}

export function applyUninstall(config, plan) {
  for (const target of plan.removals) removeFile(config, target);
  // The record goes after the files, so an interrupted uninstall can be repeated.
  removeTemporaryFolder(config);
  removeFile(config, RECORD_FILE);
  removeFolders(config, plan.emptied);
}
