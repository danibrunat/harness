import fs from 'node:fs';
import path from 'node:path';

import { readRecord, RECORD_FILE, removeTemporaryFolder } from './record.mjs';

/** Removes what the record lists and nothing else. Returns the record, or null without one. */
export function uninstall(config) {
  const record = readRecord(config);
  if (!record) return null;

  for (const target of Object.keys(record.files)) fs.rmSync(path.join(config, target), { force: true });
  // The record goes after the files, so an interrupted uninstall can be repeated.
  removeTemporaryFolder(config);
  fs.rmSync(path.join(config, RECORD_FILE), { force: true });

  // A folder sorts before what is inside it, so the reverse order empties the inner ones first.
  for (const directory of record.directories.toSorted().reverse()) {
    removeIfEmpty(path.join(config, directory));
  }
  return record;
}

function removeIfEmpty(folder) {
  if (fs.existsSync(folder) && fs.readdirSync(folder).length === 0) fs.rmdirSync(folder);
}
