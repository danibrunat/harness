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

/** The files that an installed document links to, as paths like the ones in `installedFiles`. */
function references(files, name) {
  return [...files[name].matchAll(/\]\(([^)\s]+)[^)]*\)/g)]
    .map(([, reference]) => reference.split('#')[0])
    .filter((reference) => reference && !/^[a-z]+:/i.test(reference))
    .map((reference) => path.posix.join(path.posix.dirname(name), reference));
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

test('every value in the headers is YAML that a tool can read', (t) => {
  for (const { name, settings } of installedCommands(t)) {
    for (const [key, value] of Object.entries(settings)) {
      // A plain scalar cannot hold ": " or end with ":", and a quoted one has to be whole.
      const plain = !value.includes(': ') && !value.endsWith(':');
      const quoted = /^("[^"]*"|'[^']*')$/.test(value);
      assert.ok(plain || quoted, `${name}: "${key}: ${value}" is not a value YAML accepts`);
    }
  }
});

test('every reference inside the installed content points to an installed file', (t) => {
  const files = installedFiles(t);

  const broken = Object.keys(files)
    .filter((name) => name.endsWith('.md'))
    .flatMap((name) =>
      references(files, name)
        .filter((target) => !(target in files))
        .map((target) => `${name} -> ${target}`),
    );

  assert.deepEqual(broken, []);
});

test('every installed step can be reached from its command', (t) => {
  const files = installedFiles(t);
  const reached = new Set(
    Object.keys(files).filter((name) => path.posix.basename(name) === 'SKILL.md'),
  );
  // A set also visits what is added while it is being walked.
  for (const name of reached) {
    for (const target of references(files, name)) if (target in files) reached.add(target);
  }

  const lost = Object.keys(files)
    .filter((name) => name.startsWith('skills/') && name.endsWith('.md'))
    // The notices are for people. No step loads them.
    .filter((name) => path.posix.basename(name) !== 'NOTICES.md' && !reached.has(name));

  assert.deepEqual(lost, []);
});

test('every JSON example inside the installed content is valid', (t) => {
  const files = installedFiles(t);
  const examples = Object.entries(files)
    .filter(([name]) => name.endsWith('.md'))
    .flatMap(([name, text]) =>
      [...text.matchAll(/^( *)```json\n([\s\S]*?)^\1```$/gm)].map(([, , json]) => ({ name, json })),
    );

  assert.ok(examples.length > 0, 'at least one example is installed');
  for (const { name, json } of examples) assert.doesNotThrow(() => JSON.parse(json), name);
});

test('license notices are installed with the content', (t) => {
  const license = fileURLToPath(new URL('../LICENSE', import.meta.url));
  // A clone made before .gitattributes existed may still have Windows line endings.
  const own = fs.readFileSync(license, 'utf8').replaceAll('\r\n', '\n').trim();
  // The reused projects have the same license, each with its own copyright line.
  const reused = {
    'mattpocock/skills': 'Copyright (c) 2026 Matt Pocock',
    'Gentle AI': 'Copyright (c) 2025 Gentleman Programming',
  };

  const notices = installedFiles(t)['skills/ruta/NOTICES.md'];

  assert.ok(notices?.includes(own), 'the license of the harness is there');
  for (const [project, copyright] of Object.entries(reused)) {
    const license = own.replace(/^Copyright .*$/m, copyright);
    assert.ok(notices.includes(license), `the license of ${project} is there`);
  }
});

test('every adapted file records its origins, and the notices list the same files', (t) => {
  const files = installedFiles(t);
  const notices = 'skills/ruta/NOTICES.md';

  // Adapted from [project](address) version (license). Changes: ...
  const origin = /^Adapted from \[[^\]]+\]\((https:[^)]+)\) (v[\d.]+) \(([\w.-]+)\)\. Changes: \S/gm;
  const adapted = Object.keys(files).filter((name) => files[name].match(origin));

  assert.ok(adapted.length > 0, 'at least one file is adapted');
  const listed = new Set(references(files, notices));
  assert.deepEqual([...listed].sort(), adapted.sort());
  for (const name of adapted) {
    for (const [, address, version] of files[name].matchAll(origin)) {
      assert.ok(files[notices].includes(address), `${name}: ${address}`);
      assert.ok(files[notices].includes(version), `${name}: ${version}`);
    }
  }
});
