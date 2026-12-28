import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
    const source = path.join(REPOSITORY, entry);
    fs.cpSync(source, path.join(clone, entry), { recursive: true });
  }
  return clone;
}

/**
 * Runs the real command. `os.homedir()` reads USERPROFILE on Windows and HOME elsewhere, so both
 * point to the temporary home. CLAUDE_CONFIG_DIR would win over them, so it is removed.
 */
export function run(clone, home, args, extraEnvironment = {}) {
  const environment = Object.fromEntries(
    Object.entries(process.env).filter(
      ([name]) => !['HOME', 'USERPROFILE', 'CLAUDE_CONFIG_DIR'].includes(name.toUpperCase()),
    ),
  );
  const result = spawnSync(process.execPath, [path.join(clone, 'harness.mjs'), ...args], {
    cwd: home,
    encoding: 'utf8',
    env: { ...environment, HOME: home, USERPROFILE: home, ...extraEnvironment },
  });
  if (result.error) throw result.error;
  return { code: result.status, stdout: result.stdout, stderr: result.stderr };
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
