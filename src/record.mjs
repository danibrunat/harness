import fs from 'node:fs';
import path from 'node:path';

import { foldersAbove, foldersLeftEmpty, look, removeFolders } from './files.mjs';

export const HARNESS_FOLDER = 'harness';
export const RECORD_FILE = `${HARNESS_FOLDER}/install.json`;
export const TEMPORARY_FOLDER = `${HARNESS_FOLDER}/tmp`;

export const SCHEMA = 1;
const STATES = ['installing', 'uninstalling', 'complete'];

/** The record cannot be trusted, so nobody can tell which files are ours. */
export class DamagedRecord extends Error {
  constructor(file, reason) {
    super(reason);
    this.file = file;
  }
}

/** A newer version wrote the record. It is not damaged, but this version cannot read it. */
export class NewerRecord extends Error {
  constructor(file, schema) {
    super(`it uses schema ${schema}`);
    this.file = file;
  }
}

/** The install record, or null when nothing is installed. Throws DamagedRecord or NewerRecord. */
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
    throw new NewerRecord(file, record.schema);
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
    const hashes = [entry?.installed, entry?.pending].filter((it) => it !== undefined);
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

/**
 * A file is ours while its bytes are the ones we wrote, or were about to write when interrupted, and
 * it is still in the folder where we put it.
 */
export function isOurs(config, record, target, found) {
  const entry = Object.hasOwn(record?.files ?? {}, target) ? record.files[target] : null;
  return (
    found.kind === 'file' &&
    [entry?.installed, entry?.pending].includes(found.hash) &&
    !foldersAbove(target).some((folder) => becameLink(config, record, folder))
  );
}

/**
 * True when the person replaced a folder of a command with a link, for example to their own copy.
 * Shared folders do not count: a person may move all their skills, ours included, and link to them.
 */
export function becameLink(config, record, folder) {
  const shared = !folder.includes('/');
  const created = record?.directories.includes(folder) ?? false;
  return !shared && created && look(config, folder)?.kind === 'other';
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

/**
 * What an interrupted run left in the temporary folder. Only names that we use count, so a file of
 * the person is not one. Without a record, only the record itself can be there: it is written first.
 */
export function leftoverFiles(config, record) {
  const temporary = [RECORD_FILE, ...Object.keys(record?.files ?? {})].map(temporaryFile);
  return [...new Set(temporary)].filter((target) => look(config, target)?.kind === 'file').sort();
}

/**
 * The folders that we created and that no record lists: a first installation was interrupted before
 * it wrote the record, or a removal after it deleted it. The harness folder is ours when it has
 * nothing but our temporary files, and the configuration folder when it has nothing else.
 */
export function foldersWithoutRecord(config) {
  if (look(config, HARNESS_FOLDER)?.kind !== 'folder') return [];
  return foldersLeftEmpty(
    config,
    [HARNESS_FOLDER, TEMPORARY_FOLDER, '.'],
    leftoverFiles(config, null),
  ).filter((folder) => folder !== TEMPORARY_FOLDER);
}

/** Removes the temporary folder, unless the person put something in it. */
export function removeTemporaryFolder(config) {
  removeFolders(config, foldersLeftEmpty(config, [TEMPORARY_FOLDER], []));
}
