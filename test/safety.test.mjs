import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

import {
  copy,
  INTERRUPTED,
  run,
  runAsync,
  runInterrupted,
  snapshot,
  temporaryClone,
  temporaryFolder,
  write,
} from './helpers.mjs';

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

for (const place of [
  '.claude',
  '.claude/skills',
  '.claude/skills/ruta',
  '.claude/harness',
]) {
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

test('a configuration folder inside a folder that does not exist stops the run', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, 'file', 'Mine');

  // `file` exists, but it is not a folder.
  for (const parent of ['accounts', 'accounts/more', 'file'].map((name) => path.join(home, name))) {
    const environment = { CLAUDE_CONFIG_DIR: path.join(parent, 'work') };
    const message = assertStops(clone, home, ['install'], environment);
    assert.equal(assertStops(clone, home, ['install', '--dry-run'], environment), message);
    assert.ok(message.includes(`no folder at ${parent},`), message);
    assert.match(message, /Create.*CLAUDE_CONFIG_DIR/);

    for (const command of ['status', 'uninstall']) {
      const result = run(clone, home, [command], environment);
      assert.equal(result.code, 0, result.stderr);
      assert.match(result.stdout, /not installed/);
    }
  }
});

const RUTA = '.claude/skills/ruta';

/** A version of the clone whose command has only `SKILL.md` and `files`, whatever the real one has. */
function release(t, version, files) {
  const clone = temporaryClone(t);
  const manifest = path.join(clone, 'package.json');
  const parsed = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  fs.writeFileSync(manifest, JSON.stringify({ ...parsed, version }));
  fs.rmSync(path.join(clone, 'content'), { recursive: true });
  for (const [name, content] of Object.entries({ 'SKILL.md': 'the command', ...files })) {
    write(clone, `content/skills/ruta/${name}`, content);
  }
  return clone;
}

test('updating keeps and reports an edited file, and updates the rest', (t) => {
  const home = temporaryFolder(t, 'home');
  run(release(t, '1.0.0', { 'SKILL.md': 'one', 'step.md': 'one' }), home, ['install']);
  write(home, `${RUTA}/SKILL.md`, 'my edit');

  for (const version of ['2.0.0', '3.0.0']) {
    const next = release(t, version, { 'SKILL.md': version, 'step.md': version });
    const result = run(next, home, ['install']);

    assert.equal(result.code, 0, result.stderr);
    assert.match(result.stdout, /keep +skills\/ruta\/SKILL\.md/);
    assert.equal(snapshot(home)[`${RUTA}/SKILL.md`], 'my edit');
    assert.equal(snapshot(home)[`${RUTA}/step.md`], version);
    assert.ok(run(next, home, ['status']).stdout.includes(version));
  }
});

test('updating removes files and folders that the new version no longer has', (t) => {
  const home = temporaryFolder(t, 'home');
  run(release(t, '1.0.0', { 'old.md': 'old', 'parts/old.md': 'old' }), home, ['install']);
  const next = release(t, '2.0.0', {});

  const result = run(next, home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /remove +skills\/ruta\/old\.md/);
  const fresh = temporaryFolder(t, 'home');
  run(next, fresh, ['install']);
  assert.deepEqual(snapshot(home), snapshot(fresh), 'the same as a new installation');
});

test('updating keeps an edited file that the new version no longer has', (t) => {
  const home = temporaryFolder(t, 'home');
  run(release(t, '1.0.0', { 'parts/old.md': 'old' }), home, ['install']);
  write(home, `${RUTA}/parts/old.md`, 'my edit');

  for (const version of ['2.0.0', '3.0.0']) {
    const result = run(release(t, version, {}), home, ['install']);

    assert.equal(result.code, 0, result.stderr);
    assert.match(result.stdout, /keep +skills\/ruta\/parts\/old\.md/);
    assert.equal(snapshot(home)[`${RUTA}/parts/old.md`], 'my edit');
  }
});

test('updating from a version with the small route removes it, and an edited file stays', (t) => {
  // The last version that offered the small route: this content, plus its step file.
  const before = temporaryClone(t);
  write(before, 'content/skills/ruta/small.md', '# Small route\n\nThe route that the pilot measured.\n');
  const home = temporaryFolder(t, 'home');
  run(before, home, ['install']);
  write(home, `${RUTA}/memory.md`, 'my edit');

  const result = run(temporaryClone(t), home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /remove +skills\/ruta\/small\.md/);
  assert.match(result.stdout, /keep +skills\/ruta\/memory\.md/);
  const fresh = temporaryFolder(t, 'home');
  run(temporaryClone(t), fresh, ['install']);
  const expected = snapshot(fresh);
  expected[`${RUTA}/memory.md`] = 'my edit';
  assert.deepEqual(snapshot(home), expected, 'the same as a new installation, plus the edit');
});

test('installing again writes a file that the person deleted', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const installed = snapshot(home);
  fs.rmSync(path.join(home, RUTA), { recursive: true });

  const result = run(clone, home, ['install']);

  assert.equal(result.code, 0, result.stderr);
  assert.deepEqual(snapshot(home), installed);
});

test('uninstalling keeps and reports an edited file, which then belongs to the person', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  write(home, `${RUTA}/SKILL.md`, 'my edit');
  const kept = {
    '.claude': '<folder>',
    '.claude/skills': '<folder>',
    [RUTA]: '<folder>',
    [`${RUTA}/SKILL.md`]: 'my edit',
  };

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /keep +skills\/ruta\/SKILL\.md/);
  assert.match(result.stdout, /yours/);
  assert.deepEqual(snapshot(home), kept);
  assert.match(assertStops(clone, home, ['install']), /skills\/ruta\/SKILL\.md/);
});

test('uninstalling keeps a folder that took the place of an installed file', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  fs.rmSync(path.join(home, RUTA, 'SKILL.md'));
  write(home, `${RUTA}/SKILL.md/notes.md`, 'Mine');

  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /keep +skills\/ruta\/SKILL\.md/);
  assert.equal(snapshot(home)[`${RUTA}/SKILL.md/notes.md`], 'Mine');
});

/** The `action path` lines of an output. */
const stepsIn = (output) =>
  output.split('\n').filter((line) => /^ {2}(create|update|remove|keep) /.test(line));

/** The changes between two snapshots, in the same form as the output. */
function changes(before, after) {
  const lines = [];
  const shown = (name, content) => {
    const relative = path.posix.relative('.claude', name) || '.';
    return content === '<folder>' ? `${relative}/` : relative;
  };
  for (const name of new Set([...Object.keys(before), ...Object.keys(after)])) {
    if (!(name in before)) lines.push(`  create  ${shown(name, after[name])}`);
    else if (!(name in after)) lines.push(`  remove  ${shown(name, before[name])}`);
    else if (before[name] !== after[name]) lines.push(`  update  ${shown(name, after[name])}`);
  }
  return lines.sort();
}

/** Runs the preview and then the command, and checks that one lists exactly what the other does. */
async function previewThenRun(clone, home, command) {
  const before = snapshot(home);
  const preview = await runAsync(clone, home, [command, '--dry-run']);
  assert.equal(preview.code, 0, preview.stderr);
  assert.match(preview.stdout, /nothing was changed/i);
  assert.deepEqual(snapshot(home), before, 'the preview writes nothing');

  const real = await runAsync(clone, home, [command]);
  assert.equal(real.code, 0, real.stderr);
  assert.deepEqual(stepsIn(real.stdout), stepsIn(preview.stdout));
  const listed = stepsIn(preview.stdout).filter((line) => !line.startsWith('  keep'));
  assert.deepEqual(listed.sort(), changes(before, snapshot(home)));
  return stepsIn(preview.stdout);
}

test('a preview lists every change that the real run makes, and writes nothing', async (t) => {
  const home = temporaryFolder(t, 'home');
  const one = release(t, '1.0.0', { 'edited.md': 'one', 'parts/old.md': 'one', 'step.md': 'one' });
  const two = release(t, '2.0.0', { 'edited.md': 'two', 'step.md': 'two', 'new/new.md': 'two' });
  assert.ok((await previewThenRun(one, home, 'install')).includes('  create  skills/ruta/SKILL.md'));
  write(home, `${RUTA}/edited.md`, 'my edit');
  assert.ok((await previewThenRun(two, home, 'install')).includes('  keep    skills/ruta/edited.md'));
  assert.deepEqual(await previewThenRun(two, home, 'install'), ['  keep    skills/ruta/edited.md']);
  assert.ok((await previewThenRun(two, home, 'uninstall')).includes('  keep    skills/ruta/edited.md'));
});

test('a preview reports conflicts with the failure code of the real run', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, `${RUTA}/SKILL.md`, 'My own skill');

  const preview = assertStops(clone, home, ['install', '--dry-run']);

  assert.equal(preview, assertStops(clone, home, ['install']));
});

test('a preview of uninstalling when nothing is installed says so', (t) => {
  const result = run(temporaryClone(t), temporaryFolder(t, 'home'), ['uninstall', '--dry-run']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /not installed/);
});

test('status has no preview', (t) => {
  assert.equal(run(temporaryClone(t), temporaryFolder(t, 'home'), ['status', '--dry-run']).code, 2);
});

const RECORD = '.claude/harness/install.json';

const damage = {
  'not JSON': () => '{ "schema": 1, "files": {',
  'an empty file': () => '',
  'not an object': () => '[]',
  'no files': (record) => ({ ...record, files: undefined }),
  'a list of files': (record) => ({ ...record, files: ['skills/ruta/SKILL.md'] }),
  'a file without a hash': (record) => ({ ...record, files: { 'skills/ruta/SKILL.md': {} } }),
  'a hash that is not one': (record) => ({
    ...record,
    files: { 'skills/ruta/SKILL.md': { installed: 'abc' } },
  }),
  'no directories': (record) => ({ ...record, directories: null }),
  'an unknown state': (record) => ({ ...record, state: 'done' }),
  'no version': (record) => ({ ...record, version: undefined }),
  'no tools': (record) => ({ ...record, tools: 'claude' }),
  'no profile': (record) => ({ ...record, profile: 1 }),
  'no schema': (record) => ({ ...record, schema: undefined }),
};
for (const outside of [
  '../mine.md',
  'skills/../../mine.md',
  '/mine.md',
  'C:/mine.md',
  'C:mine.md',
  '..\\mine.md',
  '',
  '.. /mine.md',
  'a\0b',
]) {
  damage[`a file at ${JSON.stringify(outside)}`] = (record) => ({
    ...record,
    files: { ...record.files, [outside]: Object.values(record.files)[0] },
  });
  damage[`a folder at ${JSON.stringify(outside)}`] = (record) => ({
    ...record,
    directories: [...record.directories, outside],
  });
}

test('a damaged record stops every command with a clear message, and nothing is deleted', async (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const healthy = JSON.parse(snapshot(home)[RECORD]);
  write(home, 'mine.md', snapshot(home)[`${RUTA}/SKILL.md`]);

  for (const [name, make] of Object.entries(damage)) {
    await t.test(name, () => {
      const damaged = make(healthy);
      write(home, RECORD, typeof damaged === 'string' ? damaged : JSON.stringify(damaged));
      for (const command of ['install', 'uninstall', 'status']) {
        const message = assertStops(clone, home, [command]);
        assert.ok(message.includes(path.join(home, RECORD)), message);
        assert.match(message, /damaged/);
      }
    });
  }
});

test('a folder in the place of the record is a damaged record', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, `${RECORD}/notes.md`, 'Mine');

  for (const command of ['install', 'uninstall', 'status']) {
    assert.match(assertStops(clone, home, [command]), /damaged/);
  }
});

test('a record of a newer version asks for a newer clone', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  write(home, RECORD, JSON.stringify({ ...JSON.parse(snapshot(home)[RECORD]), schema: 2 }));

  for (const command of ['install', 'uninstall', 'status']) {
    assert.match(assertStops(clone, home, [command]), /newer version.*\n.*git pull/);
  }
});

test('the way to recover from a damaged record works', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  const installed = snapshot(home);
  write(home, RECORD, 'damaged');
  const message = assertStops(clone, home, ['install']);

  const lines = message.split('\n').filter((line) => line.startsWith('  '));
  const folders = lines.map((line) => line.trim());
  assert.deepEqual(folders, ['harness', 'skills/ruta']);
  for (const folder of folders) {
    fs.renameSync(path.join(home, '.claude', folder), path.join(home, path.basename(folder)));
  }

  const result = run(clone, home, ['install']);
  assert.equal(result.code, 0, result.stderr);
  for (const folder of folders) {
    fs.rmSync(path.join(home, path.basename(folder)), { recursive: true });
  }
  assert.deepEqual(Object.keys(snapshot(home)), Object.keys(installed));
});

/** How many interruptions run at the same time. */
const AT_ONCE = 8;

/**
 * Interrupts a command at each of its changes on disk, in a new copy of the same home every time,
 * and hands over what each interruption left. Several run at once, because each starts processes.
 */
async function interruptEverywhere(t, clone, prepare, command, check) {
  const prepared = temporaryFolder(t, 'home');
  prepare(prepared);

  /** False when the command finished before this change. */
  const interruptAt = async (step) => {
    const home = temporaryFolder(t, 'home');
    copy(prepared, home);
    const { code, stderr } = await runInterrupted(t, clone, home, [command], step);
    if (code !== INTERRUPTED) {
      assert.equal(code, 0, stderr);
      assert.ok(step > 5, 'the command was interrupted several times');
      return false;
    }
    try {
      await check(home);
    } catch (error) {
      error.message = `${command} interrupted at change ${step}: ${error.message}`;
      throw error;
    }
    return true;
  };

  for (let first = 1; ; first += AT_ONCE) {
    const steps = Array.from({ length: AT_ONCE }, (_, index) => first + index);
    // All of them end before a failure is reported: the folders in use cannot be removed.
    const results = await Promise.allSettled(steps.map(interruptAt));
    const failure = results.find(({ status }) => status === 'rejected');
    if (failure) throw failure.reason;
    if (results.some(({ value }) => value === false)) return;
  }
}

async function assertStatusTellsInterruption(clone, home) {
  const text = snapshot(home)[RECORD];
  if (text && JSON.parse(text).state === 'complete') return;
  const status = await runAsync(clone, home, ['status']);
  assert.equal(status.code, 0, status.stderr);
  assert.match(status.stdout, /interrupted/);
}

/** Only an empty configuration folder may be left, and then nothing says who created it. */
function isBarelyStarted(home, before) {
  const left = snapshot(home);
  if (left['.claude/harness']) return false;
  assert.deepEqual(left, { '.claude': '<folder>', ...before });
  return true;
}

const homes = {
  'a new home': () => {},
  'a home with other files': (home) => {
    write(home, '.claude/settings.json', '{}');
    write(home, '.claude/skills/mine/SKILL.md', 'My own skill');
  },
};
for (const [name, prepare] of Object.entries(homes)) {
  test(`after an interrupted installation in ${name}, installing again repairs it`, async (t) => {
    const clone = release(t, '1.0.0', { 'step.md': 'one' });
    const clean = temporaryFolder(t, 'home');
    prepare(clean);
    const before = snapshot(clean);
    run(clone, clean, ['install']);

    await interruptEverywhere(t, clone, prepare, 'install', async (home) => {
      if (isBarelyStarted(home, before)) return;
      await assertStatusTellsInterruption(clone, home);
      await previewThenRun(clone, home, 'install');
      assert.deepEqual(snapshot(home), snapshot(clean));
      await runAsync(clone, home, ['uninstall']);
      assert.deepEqual(snapshot(home), before);
    });
  });

  test(`after an interrupted installation in ${name}, uninstalling restores it`, async (t) => {
    const clone = release(t, '1.0.0', { 'step.md': 'one' });
    const untouched = temporaryFolder(t, 'home');
    prepare(untouched);

    await interruptEverywhere(t, clone, prepare, 'install', async (home) => {
      if (isBarelyStarted(home, snapshot(untouched))) return;
      await previewThenRun(clone, home, 'uninstall');
      assert.deepEqual(snapshot(home), snapshot(untouched));
    });
  });

  test(`after an interrupted removal in ${name}, uninstalling again finishes it`, async (t) => {
    const clone = release(t, '1.0.0', { 'step.md': 'one' });
    const untouched = temporaryFolder(t, 'home');
    prepare(untouched);
    const installed = (home) => {
      prepare(home);
      run(clone, home, ['install']);
    };

    await interruptEverywhere(t, clone, installed, 'uninstall', async (home) => {
      // Only the configuration folder may be left, and then nothing says who created it.
      if (Object.keys(snapshot(home)).length === 1) return;
      await assertStatusTellsInterruption(clone, home);
      await previewThenRun(clone, home, 'uninstall');
      assert.deepEqual(snapshot(home), snapshot(untouched));
    });
  });
}

test('after an interrupted removal, installing again repairs it', async (t) => {
  const clone = release(t, '1.0.0', { 'step.md': 'one' });
  const installed = (home) => {
    homes['a home with other files'](home);
    run(clone, home, ['install']);
  };
  const clean = temporaryFolder(t, 'home');
  installed(clean);

  await interruptEverywhere(t, clone, installed, 'uninstall', async (home) => {
    await previewThenRun(clone, home, 'install');
    assert.deepEqual(snapshot(home), snapshot(clean));
  });
});

test('after an interrupted update, the same, a newer, or the older version repairs it', async (t) => {
  const one = release(t, '1.0.0', { 'edited.md': 'one', 'old.md': 'one', 'step.md': 'one' });
  const two = release(t, '2.0.0', { 'edited.md': 'two', 'step.md': 'two', 'parts/new.md': 'two' });
  const three = release(t, '3.0.0', { 'edited.md': 'three', 'step.md': 'three' });
  const prepare = (home) => {
    run(one, home, ['install']);
    write(home, `${RUTA}/edited.md`, 'my edit');
  };

  for (const next of [one, two, three]) {
    const clean = temporaryFolder(t, 'home');
    run(next, clean, ['install']);
    const expected = snapshot(clean);
    expected[`${RUTA}/edited.md`] = 'my edit';
    delete expected[RECORD];

    await interruptEverywhere(t, two, prepare, 'install', async (home) => {
      const steps = await previewThenRun(next, home, 'install');
      const kept = steps.filter((line) => line.startsWith('  keep'));
      assert.deepEqual(kept, ['  keep    skills/ruta/edited.md']);
      const { [RECORD]: record, ...files } = snapshot(home);
      assert.deepEqual(files, expected);
      assert.equal(JSON.parse(record).state, 'complete');
      await runAsync(next, home, ['uninstall']);
      assert.deepEqual(Object.keys(snapshot(home)), [
        '.claude',
        '.claude/skills',
        RUTA,
        `${RUTA}/edited.md`,
      ]);
    });
  }
});

/** The files that a run writes first and renames into place when they are complete. */
const TEMPORARY = [`${RECORD}.harness-tmp`, `${RUTA}/SKILL.md.harness-tmp`];

test('an interrupted run leaves its temporary files only beside their targets', async (t) => {
  const clone = release(t, '1.0.0', {});
  const left = new Set();

  await interruptEverywhere(t, clone, homes['a new home'], 'install', (home) => {
    for (const [name, content] of Object.entries(snapshot(home))) {
      if (content !== '<folder>') left.add(name);
    }
  });

  assert.deepEqual([...left].sort(), [RECORD, `${RUTA}/SKILL.md`, ...TEMPORARY].sort());
});

for (const target of TEMPORARY) {
  test(`a file of the person with the name of a temporary file is safe: ${target}`, async (t) => {
    const clone = temporaryClone(t);
    const home = temporaryFolder(t, 'home');
    write(home, target, 'Mine');
    const before = snapshot(home);
    const shown = target.replace('.claude/', '');

    assert.ok(assertStops(clone, home, ['install']).includes(shown));
    assert.doesNotMatch(run(clone, home, ['status']).stdout, /interrupted/);
    assert.match(run(clone, home, ['uninstall']).stdout, /not installed/);
    assert.deepEqual(snapshot(home), before);

    // The same after an installation is complete.
    fs.rmSync(path.join(home, '.claude'), { recursive: true });
    run(clone, home, ['install']);
    write(home, target, 'Mine');
    assert.ok(assertStops(clone, home, ['install']).includes(shown));
    await previewThenRun(clone, home, 'uninstall');
    assert.deepEqual(snapshot(home), before);
  });
}

test('after an interruption, only a file that was about to be written has a temporary file', (t) => {
  const clone = release(t, '1.0.0', {});
  const mine = `${RUTA}/SKILL.md.harness-tmp`;
  // An installation that did not have to write the file, and a removal of an unfinished installation.
  for (const [state, pending] of [
    ['installing', undefined],
    ['uninstalling', 'a'.repeat(64)],
  ]) {
    const home = temporaryFolder(t, 'home');
    run(clone, home, ['install']);
    const record = JSON.parse(snapshot(home)[RECORD]);
    record.files['skills/ruta/SKILL.md'].pending = pending;
    write(home, RECORD, JSON.stringify({ ...record, state }));
    write(home, mine, 'Mine');

    assert.ok(assertStops(clone, home, ['install']).includes('SKILL.md.harness-tmp'), state);
    assert.equal(run(clone, home, ['uninstall']).code, 0);
    assert.equal(snapshot(home)[mine], 'Mine', state);
  }
});

/** A link to a folder. A junction needs no administrator rights on Windows. */
const link = (folder, place) => fs.symlinkSync(folder, place, 'junction');

test('a link where a file is needed is a conflict, even when it leads nowhere', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  fs.mkdirSync(path.join(home, RUTA), { recursive: true });
  link(path.join(home, 'nowhere'), path.join(home, RUTA, 'SKILL.md'));

  assert.match(assertStops(clone, home, ['install']), /skills\/ruta\/SKILL\.md/);
});

test('a skills folder that is a link to another place works', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  write(home, 'dotfiles/skills/mine/SKILL.md', 'My own skill');
  fs.mkdirSync(path.join(home, '.claude'));
  link(path.join(home, 'dotfiles/skills'), path.join(home, '.claude/skills'));
  const before = snapshot(home);

  assert.equal(run(clone, home, ['install']).code, 0);
  assert.ok(snapshot(home)['dotfiles/skills/ruta/SKILL.md']);
  assert.equal(run(clone, home, ['uninstall']).code, 0);
  assert.deepEqual(snapshot(home), before);
});

test('files behind a link that replaced an installed folder are not ours', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  run(clone, home, ['install']);
  // The person links the command to their own copy, with the same bytes.
  fs.renameSync(path.join(home, RUTA), path.join(home, 'my-copy'));
  link(path.join(home, 'my-copy'), path.join(home, RUTA));
  const copy = snapshot(path.join(home, 'my-copy'));

  assert.match(assertStops(clone, home, ['install']), /skills\/ruta /);
  const result = run(clone, home, ['uninstall']);

  assert.equal(result.code, 0, result.stderr);
  assert.match(result.stdout, /keep +skills\/ruta\/SKILL\.md/);
  assert.deepEqual(snapshot(path.join(home, 'my-copy')), copy);
  assert.equal(snapshot(home)[RUTA], '<link>');
});

test('a temporary file behind a link that replaced an installed folder is not ours', async (t) => {
  const clone = release(t, '1.0.0', {});
  let found = 0;

  await interruptEverywhere(t, clone, homes['a new home'], 'install', async (home) => {
    if (!snapshot(home)[`${RUTA}/SKILL.md.harness-tmp`]) return;
    found += 1;
    fs.renameSync(path.join(home, RUTA), path.join(home, 'my-copy'));
    link(path.join(home, 'my-copy'), path.join(home, RUTA));
    const copy = snapshot(path.join(home, 'my-copy'));

    assertStops(clone, home, ['install']);
    await previewThenRun(clone, home, 'uninstall');
    assert.deepEqual(snapshot(path.join(home, 'my-copy')), copy);
  });
  assert.ok(found > 0);
});

test('an unexpected file system error is a readable message', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  // No system allows a name this long.
  const config = path.join(home, 'long'.repeat(100));

  const message = assertStops(clone, home, ['install'], { CLAUDE_CONFIG_DIR: config });

  assert.ok(message.includes(config), message);
  assert.match(message, /run the same command again/);
});
