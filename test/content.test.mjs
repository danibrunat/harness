import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { run, snapshot, temporaryClone, temporaryFolder } from './helpers.mjs';

const ALWAYS_VISIBLE = ['name', 'description', 'when_to_use', 'argument-hint'];
const BUDGET_IN_BYTES = 1024;

/** The installed files, as a developer finds them: relative path to text. */
function installedFiles(t) {
  const home = temporaryFolder(t, 'home');
  const result = run(temporaryClone(t), home, ['install']);
  assert.equal(result.code, 0, result.stderr);
  return snapshot(path.join(home, '.claude'));
}

/** The settings at the top of each installed command. Each one takes a single line. */
function installedCommands(t) {
  const commands = Object.entries(installedFiles(t))
    .filter(([name]) => path.posix.basename(name) === 'SKILL.md')
    .map(([name, text]) => {
      const [, block] = text.match(/^---\n([\s\S]*?)\n---\n/) ?? assert.fail(`${name}: no settings`);
      const settings = block.split('\n').map((line) => {
        const [, key, value] = line.match(/^([\w-]+): ([^\s>|].*)$/) ?? assert.fail(`${name}: ${line}`);
        return [key, value];
      });
      return { name, settings: Object.fromEntries(settings) };
    });
  assert.ok(commands.length > 0, 'at least one command is installed');
  return commands;
}

test('all the text that is always visible fits in 1 KB', (t) => {
  const visible = installedCommands(t).flatMap(({ settings }) =>
    ALWAYS_VISIBLE.map((key) => settings[key] ?? ''),
  );

  const bytes = Buffer.byteLength(visible.join(''), 'utf8');

  assert.ok(bytes > 0 && bytes <= BUDGET_IN_BYTES, `${bytes} bytes`);
});

test('every command starts only when the person calls it', (t) => {
  for (const { name, settings } of installedCommands(t)) {
    assert.equal(settings['disable-model-invocation'], 'true', name);
  }
});

test('every reference inside the installed content points to an installed file', (t) => {
  const files = installedFiles(t);

  const broken = Object.entries(files)
    .filter(([name]) => name.endsWith('.md'))
    .flatMap(([name, text]) =>
      [...text.matchAll(/\]\(([^)\s]+)[^)]*\)/g)]
        .map(([, reference]) => reference.split('#')[0])
        .filter((reference) => reference && !/^[a-z]+:/i.test(reference))
        .filter((reference) => !(path.posix.join(path.posix.dirname(name), reference) in files))
        .map((reference) => `${name} -> ${reference}`),
    );

  assert.deepEqual(broken, []);
});

test('license notices are installed with the content', (t) => {
  const license = fileURLToPath(new URL('../LICENSE', import.meta.url));
  // A clone made before .gitattributes existed may still have Windows line endings.
  const expected = fs.readFileSync(license, 'utf8').replaceAll('\r\n', '\n').trim();

  const notices = installedFiles(t)['skills/ruta/NOTICES.md'];

  assert.ok(notices?.includes(expected), 'the MIT license is there');
});
