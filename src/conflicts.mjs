import { foldersAbove, leadsToFolder, look } from './files.mjs';
import { becameLink, leftoverFiles, RECORD_FILE, temporaryFile } from './record.mjs';

/** What stops an installation: path relative to the configuration folder to the reason. */
export function findConflicts(config, previous, targets) {
  const conflicts = new Map();
  const temporary = [RECORD_FILE, ...targets].map(temporaryFile);

  for (const folder of new Set([...targets, ...temporary].flatMap(foldersAbove))) {
    if (look(config, folder) && !leadsToFolder(config, folder)) {
      conflicts.set(folder, 'a folder is needed here');
    } else if (becameLink(config, previous, folder)) {
      conflicts.set(folder, 'the harness created a folder here, and now it is a link');
    }
  }

  const leftovers = leftoverFiles(config, previous);
  for (const target of temporary) {
    if (look(config, target) && !leftovers.includes(target)) {
      conflicts.set(target, 'the harness needs this name for a temporary file');
    }
  }

  for (const target of targets) {
    const found = look(config, target);
    if (found?.kind === 'folder') conflicts.set(target, 'a file is needed here');
    else if (found && !Object.hasOwn(previous?.files ?? {}, target)) {
      conflicts.set(target, 'the harness did not install it');
    }
    const command = commandReplacedBy(target);
    const other = command && look(config, command);
    if (other && other.kind !== 'folder') {
      conflicts.set(command, 'the skill with the same name would replace this command');
    }
  }
  return conflicts;
}

/** Claude Code prefers a skill over a command with the same name, without saying so. */
function commandReplacedBy(target) {
  const skill = /^skills\/([^/]+)\/SKILL\.md$/.exec(target);
  return skill && `commands/${skill[1]}.md`;
}
