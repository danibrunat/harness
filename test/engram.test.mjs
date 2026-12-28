import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';

import { run, snapshot, temporaryClone, temporaryFolder, write } from './helpers.mjs';

const COMMAND = 'engram setup claude-code --mcp-only';

/** The line that says how Engram is connected, in the output of install and of status. */
const engramIn = (output) => /^engram: +(.+)$/m.exec(output)?.[1];

/** Installs in a home and asks for the status. Both have to say the same about Engram. */
function engramAfterInstalling(t, home, environment) {
  const clone = temporaryClone(t);
  const outputs = ['install', 'status'].map((command) => {
    const result = run(clone, home, [command], environment);
    assert.equal(result.code, 0, result.stderr);
    assert.equal(result.stderr, '');
    return result.stdout;
  });
  assert.equal(engramIn(outputs[0]), engramIn(outputs[1]));
  assert.equal(outputs[0].includes(COMMAND), outputs[1].includes(COMMAND));
  return { line: engramIn(outputs[1]), recommended: outputs[1].includes(COMMAND), outputs };
}

test('without Engram, install and status recommend it with the command', (t) => {
  const { line, recommended, outputs } = engramAfterInstalling(t, temporaryFolder(t, 'home'));

  assert.equal(line, 'not connected in Claude Code');
  assert.ok(recommended);
  for (const output of outputs) assert.match(output, /engram\/blob\/main\/docs\/INSTALLATION\.md/);
});

const USER_SERVER = { type: 'stdio', command: '/opt/engram', args: ['mcp', '--tools=core'] };
const withServer = (server) => JSON.stringify({ mcpServers: { other: {}, engram: server } });

test('with Engram in the settings of the person, nothing is recommended', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json', withServer(USER_SERVER));

  const { line, recommended } = engramAfterInstalling(t, home);

  assert.equal(line, 'connected in Claude Code');
  assert.ok(!recommended);
});

test('with a different configuration folder, only the settings inside it count', (t) => {
  const home = temporaryFolder(t, 'home');
  const other = temporaryFolder(t, 'other account');
  const environment = { CLAUDE_CONFIG_DIR: other };
  write(home, '.claude.json', withServer(USER_SERVER));
  assert.equal(engramAfterInstalling(t, home, environment).line, 'not connected in Claude Code');

  write(other, '.claude.json', withServer(USER_SERVER));

  assert.equal(engramAfterInstalling(t, home, environment).line, 'connected in Claude Code');
});

test('without that variable, a settings file inside the configuration folder does not count', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude/.claude.json', withServer(USER_SERVER));

  assert.equal(engramAfterInstalling(t, home).line, 'not connected in Claude Code');
});

const UNREADABLE = {
  'is not valid JSON': '{ "mcpServers": { broken',
  'is empty': '',
  'is a list': '[]',
  'is null': 'null',
  'has servers in an unknown shape': '{ "mcpServers": ["engram"] }',
  'has a server in an unknown shape': withServer('/opt/engram'),
  'has a server without a command': withServer({}),
};
for (const [name, content] of Object.entries(UNREADABLE)) {
  test(`a settings file that ${name} could not be checked, and nothing is recommended`, (t) => {
    const home = temporaryFolder(t, 'home');
    write(home, '.claude.json', content);

    const { line, recommended } = engramAfterInstalling(t, home);

    assert.match(line, /^could not be checked in Claude Code/);
    assert.ok(!recommended);
  });
}

test('a folder in the place of the settings file could not be checked', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json/file', 'Mine');

  assert.match(engramAfterInstalling(t, home).line, /^could not be checked in Claude Code/);
});

/** What Claude Code leaves on disk for an installed plugin. `files` is what the plugin brings. */
function writePlugin(home, files = {}, { enabled = true } = {}) {
  const installPath = path.join(home, '.claude/plugins/cache/engram/engram/0.1.0');
  write(home, '.claude/settings.json', JSON.stringify({ enabledPlugins: { 'engram@engram': enabled } }));
  write(
    home,
    '.claude/plugins/installed_plugins.json',
    JSON.stringify({
      version: 2,
      plugins: { 'engram@engram': [{ scope: 'user', installPath, version: '0.1.0' }] },
    }),
  );
  write(installPath, '.claude-plugin/plugin.json', '{"name":"engram"}');
  for (const [name, content] of Object.entries(files)) write(installPath, name, content);
}

const PLUGIN_SERVER = { command: 'engram', args: ['mcp'] };
const PLUGIN_FILES = {
  'a list of servers': { '.mcp.json': withServer(PLUGIN_SERVER) },
  'the server alone': { '.mcp.json': JSON.stringify({ engram: PLUGIN_SERVER }) },
};
for (const [name, files] of Object.entries(PLUGIN_FILES)) {
  test(`a plugin that brings the server connects Engram: ${name}`, (t) => {
    const home = temporaryFolder(t, 'home');
    writePlugin(home, files);

    const { line, recommended } = engramAfterInstalling(t, home);

    assert.equal(line, 'connected in Claude Code');
    assert.ok(!recommended);
  });
}

test('a plugin that brings no server does not connect Engram', (t) => {
  for (const files of [{}, { '.mcp.json': '{ "mcpServers": { "other": { "command": "x" } } }' }]) {
    const home = temporaryFolder(t, 'home');
    writePlugin(home, files);

    const { line, recommended } = engramAfterInstalling(t, home);

    assert.equal(line, 'not connected in Claude Code');
    assert.ok(recommended);
  }
});

test('a disabled plugin does not connect Engram, even if it brings the server', (t) => {
  const home = temporaryFolder(t, 'home');
  writePlugin(home, PLUGIN_FILES['a list of servers'], { enabled: false });

  const { line, recommended } = engramAfterInstalling(t, home);

  assert.equal(line, 'not connected in Claude Code');
  assert.ok(recommended);
});

test('connected twice, install and status say so, and how to load the instructions once', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json', withServer(USER_SERVER));
  writePlugin(home, PLUGIN_FILES['a list of servers']);

  const { line, recommended, outputs } = engramAfterInstalling(t, home);

  assert.equal(line, 'connected 2 times in Claude Code, so its instructions are loaded 2 times');
  assert.ok(!recommended);
  for (const output of outputs) assert.match(output, /update the plugin engram@engram .* disable it/);
});

test('the same command and arguments count once, because Claude Code joins them', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json', withServer({ ...USER_SERVER, ...PLUGIN_SERVER }));
  writePlugin(home, PLUGIN_FILES['a list of servers']);

  assert.equal(engramAfterInstalling(t, home).line, 'connected in Claude Code');
});

test('the same command with different arguments counts twice', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json', withServer({ ...USER_SERVER, command: PLUGIN_SERVER.command }));
  writePlugin(home, PLUGIN_FILES['a list of servers']);

  assert.match(engramAfterInstalling(t, home).line, /^connected 2 times in Claude Code/);
});

const UNCERTAIN_PLUGIN = {
  'the settings are broken': ['settings.json', '{ broken'],
  'the enabled plugins have an unknown shape': ['settings.json', '{ "enabledPlugins": ["x"] }'],
  'the list of installed plugins is broken': ['plugins/installed_plugins.json', '{ broken'],
  'the list of installed plugins has an unknown shape': ['plugins/installed_plugins.json', '{}'],
  'the plugin has an unknown place': [
    'plugins/installed_plugins.json',
    '{ "plugins": { "engram@engram": [{ "scope": "user", "installPath": 1 }] } }',
  ],
  'the servers of the plugin are broken': ['plugins/cache/engram/engram/0.1.0/.mcp.json', '{ broken'],
};
for (const [name, [file, content]] of Object.entries(UNCERTAIN_PLUGIN)) {
  test(`when ${name}, only what is certain is reported`, (t) => {
    const home = temporaryFolder(t, 'home');
    writePlugin(home);
    write(home, `.claude/${file}`, content);
    assert.match(engramAfterInstalling(t, home).line, /^could not be checked in Claude Code/);

    write(home, '.claude.json', withServer(USER_SERVER));

    assert.equal(engramAfterInstalling(t, home).line, 'connected in Claude Code');
  });
}

test('when the settings are broken, the server of the plugin is still certain', (t) => {
  const home = temporaryFolder(t, 'home');
  write(home, '.claude.json', '{ broken');
  writePlugin(home, PLUGIN_FILES['a list of servers']);

  assert.equal(engramAfterInstalling(t, home).line, 'connected in Claude Code');
});

// Short, because a JSON error quotes only a few letters around the problem. No temporary folder has
// dashes in the random part of its name.
const SECRET = 'k-3-y';
const privateServer = (server) => ({ ...server, args: [SECRET], env: { TOKEN: SECRET } });
const PRIVATE = JSON.stringify({
  mcpServers: { other: privateServer({ command: SECRET }), engram: privateServer(USER_SERVER) },
});
const PRIVATE_PLUGIN = { '.mcp.json': JSON.stringify({ engram: privateServer(PLUGIN_SERVER) }) };
const HOMES = {
  'not connected': (home) =>
    write(home, '.claude.json', JSON.stringify({ mcpServers: { [SECRET]: { command: SECRET } } })),
  'connected by the person': (home) => write(home, '.claude.json', PRIVATE),
  'connected by the plugin': (home) => writePlugin(home, PRIVATE_PLUGIN),
  'connected twice': (home) => {
    write(home, '.claude.json', PRIVATE);
    writePlugin(home, PRIVATE_PLUGIN);
  },
  'with a plugin that brings no server': (home) => writePlugin(home),
  'with a disabled plugin': (home) => writePlugin(home, PRIVATE_PLUGIN, { enabled: false }),
  'with broken settings': (home) => write(home, '.claude.json', `{"a":${SECRET}}`),
  'with settings of an unknown shape': (home) => write(home, '.claude.json', `["${SECRET}"]`),
  'with a broken plugin': (home) => writePlugin(home, { '.mcp.json': `{"a":${SECRET}}` }),
};

/** The lines of an output that list the changes, or say that there are none. */
const changesIn = (output) => output.split('\n').filter((line) => /^ {2}(\w+ {2}|nothing)/.test(line));

for (const [name, prepare] of Object.entries(HOMES)) {
  test(`Engram changes nothing else in a run, and nothing private is shown: ${name}`, (t) => {
    const clone = temporaryClone(t);
    const [plain, home] = [temporaryFolder(t, 'home'), temporaryFolder(t, 'home')];
    for (const folder of [plain, home]) write(folder, '.claude/CLAUDE.md', 'Mine');
    prepare(home);
    const before = snapshot(home);
    const runs = [['install', '--dry-run'], ['install'], ['install'], ['status'], ['uninstall']];

    for (const args of runs) {
      const expected = run(clone, plain, args);
      const result = run(clone, home, args);

      assert.equal(expected.code, 0, expected.stderr);
      assert.equal(result.code, expected.code, result.stderr);
      assert.equal(result.stderr, '');
      assert.deepEqual(changesIn(result.stdout), changesIn(expected.stdout));
      assert.ok(!result.stdout.includes(SECRET), result.stdout);
      const now = snapshot(home);
      for (const [file, content] of Object.entries(before)) assert.equal(now[file], content, file);
    }
    assert.deepEqual(snapshot(home), before);
  });
}

test('a run that installs nothing does not recommend Engram', (t) => {
  const clone = temporaryClone(t);
  const home = temporaryFolder(t, 'home');
  const taken = temporaryFolder(t, 'home');
  write(taken, '.claude/skills/ruta/SKILL.md', 'My own skill');

  const runs = [
    [run(clone, home, ['install', '--dry-run']), 0],
    [run(clone, home, ['status']), 0],
    [run(clone, taken, ['install']), 1],
  ];

  for (const [{ code, stdout, stderr }, expected] of runs) {
    assert.equal(code, expected);
    assert.doesNotMatch(stdout + stderr, /engram/i);
  }
});
