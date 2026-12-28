import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import { run, snapshot, temporaryClone, temporaryFolder, write } from './helpers.mjs';

/** Runs a command that must stop: exit code 1, a readable message, and nothing changed. */
function assertStops(clone, home, args, environment) {
  const before = snapshot(home);
  const result = run(clone, home, args, environment);
  assert.equal(result.code, 1, result.stdout + result.stderr);
  assert.doesNotMatch(result.stderr, /^\s+at /m, 'no stack trace');
  assert.deepEqual(snapshot(home), before);
  return result.stderr;
}

test('a file that the harness did not install stops the run, and every conflict is listed', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/skills/ruta/SKILL.md', 'My own skill');
  // The same bytes as ours, but nothing says that the harness wrote them.
  const notices = fs.readFileSync(path.join(clone, 'content/skills/ruta/NOTICES.md'), 'utf8');
  write(home, '.claude/skills/ruta/NOTICES.md', notices);

  const message = assertStops(clone, home, ['install']);

  assert.ok(message.includes('skills/ruta/SKILL.md'), message);
  assert.ok(message.includes('skills/ruta/NOTICES.md'), message);
});

test('a command with the same name is a conflict, because the skill would replace it', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/commands/ruta.md', 'My own command');

  assert.match(assertStops(clone, home, ['install']), /commands\/ruta\.md/);
});

for (const place of ['.claude', '.claude/skills', '.claude/skills/ruta', '.claude/harness', '.claude/harness/tmp']) {
  test(`a file where a folder is needed is a conflict: ${place}`, (t) => {
    const clone = temporaryClone(t);
    const home = temporaryFolder(t, 'home');
    write(home, place, 'My own file');

    const shown = place.replace(/^\.claude\/?/, '') || '.claude';
    assert.ok(assertStops(clone, home, ['install']).includes(shown));
  });
}

test('a folder where a file is needed is a conflict, also when the file was ours', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/skills/ruta/SKILL.md/notes.md', 'Mine');
  assert.match(assertStops(clone, home, ['install']), /skills\/ruta\/SKILL\.md/);

  const other = temporaryFolder(t, 'home');
  run(clone, other, ['install']);
  fs.rmSync(path.join(other, '.claude/skills/ruta/SKILL.md'));
  write(other, '.claude/skills/ruta/SKILL.md/notes.md', 'Mine');
  assert.match(assertStops(clone, other, ['install']), /skills\/ruta\/SKILL\.md/);
});
