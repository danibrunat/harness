import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { run, snapshot, temporaryClone, temporaryFolder, write } from './helpers.mjs';

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const versionOf = (clone) =>
  JSON.parse(fs.readFileSync(path.join(clone, 'package.json'), 'utf8')).version;
const shownVersion = (output) => /^version: +(\S+)$/m.exec(output)?.[1];

test('status on a new home says that nothing is installed, and writes nothing', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');

  const result = run(clone, home, ['status']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /not installed/i);
  assert.ok(result.stdout.includes(path.join(home, '.claude')), result.stdout);
  assert.deepEqual(snapshot(home), {});
});

test('installing puts the command where Claude Code reads it, and keeps a record', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');

  const result = run(clone, home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  const source = snapshot(path.join(clone, 'content/skills/ruta'));
  assert.ok(source['SKILL.md'], 'the clone has the command');
  const config = path.join(home, '.claude');
  assert.deepEqual(snapshot(path.join(config, 'skills/ruta')), source);

  const installed = snapshot(config);
  const record = JSON.parse(installed['harness/install.json']);
  assert.equal(record.schema, 1);
  assert.equal(record.version, versionOf(clone));
  assert.equal(record.profile, 'eco');
  assert.deepEqual(record.tools, ['claude']);
  assert.equal(record.state, 'complete');
  const files = Object.keys(source).filter((name) => source[name] !== '<folder>');
  assert.deepEqual(
    record.files,
    Object.fromEntries(
      files.map((name) => [`skills/ruta/${name}`, { installed: sha256(source[name]) }]),
    ),
  );
  assert.deepEqual(record.directories, ['.', 'harness', 'skills', 'skills/ruta']);
  assert.deepEqual(
    Object.keys(installed).filter((name) => name.startsWith('harness')),
    ['harness', 'harness/install.json'],
    'no temporary files are left',
  );
});

test('files that a system or an editor leaves in the clone are not installed', (t) => {
  const clone = temporaryClone(t);
  const clean = temporaryFolder(t, 'home');
  run(clone, clean, ['install']);
  const junk = ['.DS_Store', '.idea/a.xml', 'skills/ruta/SKILL.md~', 'skills/ruta/.SKILL.md.swp'];
  for (const name of junk) {
    write(clone, `content/${name}`, 'Not part of the harness');
  }
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/.DS_Store', 'Mine');

  const result = run(clone, home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  const { '.claude/.DS_Store': mine, ...rest } = snapshot(home);
  assert.equal(mine, 'Mine');
  assert.deepEqual(Object.keys(rest), Object.keys(snapshot(clean)));
});

test('status shows the version, the tools, and the profile', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const before = snapshot(home);

  const result = run(clone, home, ['status']);

  assert.equal(result.code, 0, result.stderr);
  assert.equal(shownVersion(result.stdout), versionOf(clone));
  assert.match(result.stdout, /tools: +claude/i);
  assert.match(result.stdout, /profile: +eco/i);
  assert.deepEqual(snapshot(home), before);
});

test('uninstalling a new home leaves it empty', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), {});
});

test('uninstalling restores a folder that already had files', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/settings.json', '{"model":"sonnet"}');
  write(home, '.claude/CLAUDE.md', 'My own rules');
  write(home, '.claude/skills/mine/SKILL.md', 'My own skill');
  const before = snapshot(home);
  run(clone, home, ['install']);
  const installed = snapshot(home);
  for (const [name, content] of Object.entries(before)) assert.equal(installed[name], content);

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), before);
});

test('uninstalling keeps a file that the harness did not install', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  write(home, '.claude/skills/ruta/my-notes.md', 'Mine');

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), {
    '.claude': '<folder>',
    '.claude/skills': '<folder>',
    '.claude/skills/ruta': '<folder>',
    '.claude/skills/ruta/my-notes.md': 'Mine',
  });
});

test('uninstalling when nothing is installed says so, and writes nothing', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /not installed/i);
  assert.deepEqual(snapshot(home), {});
});

test('installing twice leaves the same result, and uninstalling still restores the folder', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const once = snapshot(home);

  const result = run(clone, home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), once);
  run(clone, home, ['uninstall']);
  assert.deepEqual(snapshot(home), {});
});

test('installed files are copies that do not depend on the clone', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const installed = snapshot(home);
  assert.ok(!Object.values(installed).includes('<link>'), 'no symbolic links');
  for (const [name, content] of Object.entries(installed)) {
    assert.ok(!content.includes(path.basename(clone)), `${name} does not name the clone`);
  }

  fs.rmSync(clone, { recursive: true });

  assert.deepEqual(snapshot(home), installed);
  const result = run(temporaryClone(t), home, ['uninstall']);
  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), {});
});

test('a different configuration folder is respected', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  const other = temporaryFolder(t, 'other account');
  const environment = { CLAUDE_CONFIG_DIR: other };

  const installed = run(clone, home, ['install'], environment);

  assert.equal(installed.code, 0, installed.stderr);
  assert.ok(snapshot(other)['skills/ruta/SKILL.md']);
  assert.deepEqual(snapshot(home), {});
  const status = run(clone, home, ['status'], environment);
  assert.equal(shownVersion(status.stdout), versionOf(clone));
  run(clone, home, ['uninstall'], environment);
  assert.deepEqual(snapshot(other), {});
});

for (const args of [[], ['instal'], ['install', '--unknown'], ['status', 'extra']]) {
  test(`wrong usage writes nothing: [${args.join(' ')}]`, (t) => {
    const clone = temporaryClone(t);
    const home = temporaryFolder(t, 'home');

    const result = run(clone, home, args);

    assert.equal(result.code, 2);
    assert.match(result.stderr, /install \| uninstall \| status/);
    assert.deepEqual(snapshot(home), {});
  });
}
