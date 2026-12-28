import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/** The clone that runs. It is only read. */
export const clone = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The folder that Claude Code reads: its own setting first, then the home folder. */
export function configFolder() {
  return path.resolve(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'));
}

/** Where Claude Code keeps the person's servers: beside its default folder, but inside a chosen one. */
export function claudeServersFile() {
  return path.join(process.env.CLAUDE_CONFIG_DIR ? configFolder() : os.homedir(), '.claude.json');
}
