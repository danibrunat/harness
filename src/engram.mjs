import fs from 'node:fs';
import path from 'node:path';

const PROGRAM = 'https://github.com/Gentleman-Programming/engram/blob/main/docs/INSTALLATION.md';
const CLAUDE_PLUGIN = 'engram@engram';

/**
 * What depends on each tool. The keys are the names of the tools in the install record. Each source
 * returns the command of an Engram server, or undefined, and throws when it cannot tell.
 */
const TOOLS = {
  claude: {
    name: 'Claude Code',
    setup: 'engram setup claude-code --mcp-only',
    sources: [claudeUserServer, claudePluginServer],
    loadOnce: `update the plugin ${CLAUDE_PLUGIN} (new versions bring no server) or disable it`,
  },
};

/** What to tell the person about Engram in each of these tools, as lines of text. Never throws. */
export function aboutEngram(tools, config) {
  return tools
    .filter((tool) => Object.hasOwn(TOOLS, tool))
    .flatMap((tool) => aboutTool(TOOLS[tool], config));
}

function aboutTool({ name, setup, sources, loadOnce }, config) {
  const { times, certain } = countServers(sources, config);
  if (times > 1) {
    return [
      `engram:  connected ${times} times in ${name}, so its instructions are loaded ${times} times`,
      `To load them once, ${loadOnce}.`,
    ];
  }
  if (times === 1) return [`engram:  connected in ${name}`];
  if (!certain) {
    return [`engram:  could not be checked in ${name}, because its settings could not be read`];
  }
  return [
    `engram:  not connected in ${name}`,
    'Recommended: with Engram, a memory on your machine, past decisions come back without explaining',
    'them again. To connect it, run:',
    `  ${setup}`,
    `To get the program first: ${PROGRAM}`,
  ];
}

function countServers(sources, config) {
  const commands = new Set(); // Servers with the same command are one: the tool joins them.
  let certain = true;
  for (const source of sources) {
    try {
      const command = source(config);
      if (command !== undefined) commands.add(command);
    } catch {
      // The reason is not shown: a JSON error quotes the file, which can hold secrets.
      certain = false;
    }
  }
  return { times: commands.size, certain };
}

/** The server that the person added. */
function claudeUserServer(config) {
  // The file is beside the default folder, but inside a folder that the person chose.
  const folder = process.env.CLAUDE_CONFIG_DIR ? config : path.dirname(config);
  return engramCommand(readObject(path.join(folder, '.claude.json'))?.mcpServers);
}

/** The server that the plugin brings. Only old versions bring one, so being enabled is not enough. */
function claudePluginServer(config) {
  const enabled = readObject(path.join(config, 'settings.json'))?.enabledPlugins;
  if (enabled === undefined || object(enabled)[CLAUDE_PLUGIN] !== true) return undefined;
  const installed = readObject(path.join(config, 'plugins', 'installed_plugins.json'));
  const { installPath } = installed.plugins[CLAUDE_PLUGIN].find(({ scope }) => scope === 'user');
  const servers = readObject(path.join(installPath, '.mcp.json'));
  return engramCommand(servers?.mcpServers ?? servers);
}

/** The command of Engram in a list of servers, or undefined when it is not there. */
function engramCommand(servers) {
  if (servers === undefined) return undefined;
  const { engram } = object(servers);
  if (engram === undefined) return undefined;
  const command = object(engram).command ?? engram.url;
  if (typeof command !== 'string') throw new TypeError('The server has no command');
  return command;
}

/** The object in a JSON file, or undefined when there is no file. */
function readObject(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return undefined;
    throw error;
  }
  return object(JSON.parse(text));
}

/** These files belong to other programs, so their shape is checked before it is used. */
function object(value) {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) return value;
  throw new TypeError('It is not an object');
}
