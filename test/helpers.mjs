import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { text } from 'node:stream/consumers';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPOSITORY = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRODUCT = ['harness.mjs', 'package.json', 'src', 'content'];

/** A temporary folder, removed after the test. Its name has a space on purpose. */
export function temporaryFolder(t, name) {
  const created = fs.mkdtempSync(path.join(os.tmpdir(), `harness ${name} `));
  const folder = fs.realpathSync(created);
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

/** A copy of what a developer clones. Tests change this copy to simulate other versions. */
export function temporaryClone(t) {
  const clone = temporaryFolder(t, 'clone');
  for (const entry of PRODUCT) {
    copy(path.join(REPOSITORY, entry), path.join(clone, entry));
  }
  return clone;
}

/** Copies a file or a folder. With Node 22 on Windows, `fs.cpSync` fails in non-ASCII paths. */
export function copy(source, target) {
  if (!fs.statSync(source).isDirectory()) return fs.copyFileSync(source, target);
  fs.mkdirSync(target, { recursive: true });
  for (const name of fs.readdirSync(source)) copy(path.join(source, name), path.join(target, name));
}

/**
 * Runs the real command. `os.homedir()` reads USERPROFILE on Windows and HOME elsewhere, so both
 * point to the temporary home. CLAUDE_CONFIG_DIR would win over them, so it is removed.
 */
export function run(clone, home, args, extraEnvironment) {
  const result = spawnSync(...commandLine(clone, home, args, extraEnvironment));
  if (result.error) throw result.error;
  return { code: result.status, stdout: result.stdout, stderr: result.stderr };
}

/** The same as `run`, for tests that start many processes and do not wait for each one. */
export async function runAsync(clone, home, args, extraEnvironment) {
  const child = spawn(...commandLine(clone, home, args, extraEnvironment));
  const [stdout, stderr, [code]] = await Promise.all([
    text(child.stdout),
    text(child.stderr),
    once(child, 'close'),
  ]);
  return { code, stdout, stderr };
}

function commandLine(clone, home, args, extraEnvironment = {}) {
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !['HOME', 'USERPROFILE', 'CLAUDE_CONFIG_DIR'].includes(name.toUpperCase()),
    ),
  );
  const options = {
    cwd: home,
    encoding: 'utf8',
    env: { ...environment, HOME: home, USERPROFILE: home, ...extraEnvironment },
  };
  return [process.execPath, [path.join(clone, 'harness.mjs'), ...args], options];
}

/** Everything inside a folder: relative path to content, or to `<folder>` or `<link>`. */
export function snapshot(root) {
  const entries = {};
  const visit = (folder) => {
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, entry.name);
      const relative = path.relative(root, full).split(path.sep).join('/');
      if (entry.isSymbolicLink()) entries[relative] = '<link>';
      else if (entry.isDirectory()) {
        entries[relative] = '<folder>';
        visit(full);
      } else entries[relative] = fs.readFileSync(full, 'utf8');
    }
  };
  visit(root);
  return entries;
}

/** Writes a file and the folders above it. */
export function write(root, relative, content) {
  const full = path.join(root, relative);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

/** The exit code of a run that `runInterrupted` stopped. */
export const INTERRUPTED = 99;

/**
 * Runs the real command and ends the process at its nth change on disk, as a crash would do: a file
 * is left half written, and only the outer ones of several folders exist. The product knows nothing
 * about it: Node loads the code that counts the changes before the command.
 */
export function runInterrupted(t, clone, home, args, step) {
  const file = path.join(temporaryFolder(t, 'interrupt'), 'interrupt.mjs');
  fs.writeFileSync(
    file,
    `import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
import path from 'node:path';

const { mkdirSync, writeFileSync } = fs;
let left = ${step};
for (const name of ['mkdirSync', 'renameSync', 'rmSync', 'rmdirSync', 'unlinkSync', 'writeFileSync']) {
  const real = fs[name];
  fs[name] = (target, ...rest) => {
    left -= 1;
    if (left > 0) return real(target, ...rest);
    if (name === 'writeFileSync') writeFileSync(target, String(rest[0]).slice(0, 20));
    if (name === 'mkdirSync') mkdirSync(path.dirname(target), { recursive: true });
    process.exit(${INTERRUPTED});
  };
}
syncBuiltinESMExports();
`,
  );
  return runAsync(clone, home, args, { NODE_OPTIONS: `--import=${pathToFileURL(file)}` });
}
