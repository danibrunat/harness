import fs from 'node:fs';
import path from 'node:path';

export const HARNESS_FOLDER = 'harness';
export const RECORD_FILE = `${HARNESS_FOLDER}/install.json`;
const TEMPORARY_FOLDER = `${HARNESS_FOLDER}/tmp`;

const SCHEMA = 1;
const STATES = ['installing', 'complete'];

/** The record cannot be trusted, so nobody can tell which files are ours. */
export class DamagedRecord extends Error {
  constructor(file, reason, { newer = false } = {}) {
    super(reason);
    Object.assign(this, { file, newer });
  }
}

/** The install record, or null when nothing is installed. Throws DamagedRecord. */
export function readRecord(config) {
  const file = path.join(config, RECORD_FILE);
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null;
    if (error.code === 'EISDIR') throw new DamagedRecord(file, 'it is a folder');
    throw error;
  }

  let record;
  try {
    record = JSON.parse(text);
  } catch {
    throw new DamagedRecord(file, 'it is not valid JSON');
  }
  if (Number.isInteger(record?.schema) && record.schema > SCHEMA) {
    throw new DamagedRecord(file, `it uses schema ${record.schema}`, { newer: true });
  }
  const problem = findProblem(record);
  if (problem) throw new DamagedRecord(file, problem);
  return record;
}

function findProblem(record) {
  if (!isObject(record)) return 'it is not an object';
  if (record.schema !== SCHEMA) return '"schema" is not valid';
  if (typeof record.version !== 'string') return '"version" is not valid';
  if (typeof record.profile !== 'string') return '"profile" is not valid';
  if (!isListOfText(record.tools)) return '"tools" is not valid';
  if (!STATES.includes(record.state)) return '"state" is not valid';
  if (!isObject(record.files)) return '"files" is not valid';
  if (!isListOfText(record.directories)) return '"directories" is not valid';
  for (const [target, entry] of Object.entries(record.files)) {
    if (!staysInside(target)) return `${JSON.stringify(target)} is not a path inside the folder`;
    const hashes = isObject(entry) ? [entry.installed, entry.pending].filter((it) => it !== undefined) : [];
    if (hashes.length === 0 || !hashes.every((it) => /^[0-9a-f]{64}$/.test(it))) {
      return `${JSON.stringify(target)} has no valid hash`;
    }
  }
  const outside = record.directories.find((folder) => folder !== '.' && !staysInside(folder));
  return outside === undefined ? null : `${JSON.stringify(outside)} is not a path inside the folder`;
}

const isObject = (value) => typeof value === 'object' && value !== null && !Array.isArray(value);
const isListOfText = (value) => Array.isArray(value) && value.every((it) => typeof it === 'string');

/**
 * A relative path with `/` that cannot leave the folder on any system. Windows ignores dots and
 * spaces at the end of a name, and gives `\` and `:` a meaning, so all of them are refused.
 */
const staysInside = (target) =>
  target.split('/').every((name) => name !== '' && !/[\\:\0]|[. ]$/.test(name));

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
