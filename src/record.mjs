import fs from 'node:fs';
import path from 'node:path';

export const HARNESS_FOLDER = 'harness';
export const RECORD_FILE = `${HARNESS_FOLDER}/install.json`;
const TEMPORARY_FOLDER = `${HARNESS_FOLDER}/tmp`;

/** The install record, or null when nothing is installed. */
export function readRecord(config) {
  const file = path.join(config, RECORD_FILE);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
}

/** A file is ours while its bytes are the ones we wrote, or were about to write when interrupted. */
export function isOurs(entry, found) {
  return found.kind === 'file' && [entry?.installed, entry?.pending].includes(found.hash);
}

export function writeRecord(config, record) {
  replaceFile(config, RECORD_FILE, `${JSON.stringify(record, null, 2)}\n`);
}

/** Writes beside the target and renames, so a file is either the old one or the new one. */
export function replaceFile(config, target, content) {
  const temporary = path.join(config, temporaryFile(target));
  const final = path.join(config, target);
  fs.mkdirSync(path.dirname(temporary), { recursive: true });
  fs.mkdirSync(path.dirname(final), { recursive: true });
  fs.writeFileSync(temporary, content);
  fs.renameSync(temporary, final);
}

/** Where a file is written before it is renamed into place. */
export const temporaryFile = (target) => `${TEMPORARY_FOLDER}/${path.posix.basename(target)}`;

export function removeTemporaryFolder(config) {
  fs.rmSync(path.join(config, TEMPORARY_FOLDER), { recursive: true, force: true });
}
