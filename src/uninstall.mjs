import { foldersLeftEmpty, look, removeFiles, removeFolders } from './files.mjs';
import {
  foldersWithoutRecord,
  HARNESS_FOLDER,
  isOurs,
  leftoverFiles,
  readRecord,
  RECORD_FILE,
  removeTemporaryFolder,
  TEMPORARY_FOLDER,
  writeRecord,
} from './record.mjs';

/**
 * Decides everything by reading only. `steps` is what the person sees, in a preview and in a real
 * run: `[action, path]` pairs. Without a record, it still finds what an interrupted run left.
 */
export function planUninstall(config) {
  const record = readRecord(config);
  const leftovers = leftoverFiles(config, record);
  const removals = [];
  const steps = [];
  for (const target of Object.keys(record?.files ?? {}).sort()) {
    const found = look(config, target);
    if (!found) continue;
    const ours = isOurs(config, record, target, found);
    if (ours) removals.push(target);
    steps.push([ours ? 'remove' : 'keep', target]);
  }
  if (record) steps.push(['remove', RECORD_FILE]);

  const directories = record?.directories ?? foldersWithoutRecord(config);
  const emptied = foldersLeftEmpty(
    config,
    [...directories, TEMPORARY_FOLDER],
    [...removals, ...leftovers, RECORD_FILE],
  );
  steps.push(...leftovers.map((target) => ['remove', target]));
  steps.push(...emptied.map((folder) => ['remove', `${folder}/`]));
  return { record, steps, leftovers, removals, emptied };
}

export function applyUninstall(config, { record, leftovers, removals, emptied }) {
  removeFiles(config, leftovers);
  if (record) writeRecord(config, { ...record, state: 'uninstalling' });
  removeFiles(config, removals);
  // The record goes after the files and the folders that it lists, so an interrupted run can be
  // repeated. Its own folder goes last, and `foldersWithoutRecord` recognizes it.
  const last = [HARNESS_FOLDER, '.'];
  const inner = emptied.filter((folder) => ![TEMPORARY_FOLDER, ...last].includes(folder));
  removeFolders(config, inner);
  removeTemporaryFolder(config);
  if (record) removeFiles(config, [RECORD_FILE]);
  removeFolders(config, emptied.filter((folder) => last.includes(folder)));
}
