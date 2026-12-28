import { foldersAbove, leadsToFolder, look } from './files.mjs';
import { RECORD_FILE, temporaryFile } from './record.mjs';

/** What stops an installation: path relative to the configuration folder to the reason. */
export function findConflicts(config, previous, targets) {
  const conflicts = new Map();
  const written = [RECORD_FILE, ...targets];
  const temporary = written.map(temporaryFile);

  for (const target of [...targets, ...temporary, RECORD_FILE]) {
    for (const folder of foldersAbove(target)) {
      if (!look(config, folder)) continue;
      if (!leadsToFolder(config, folder)) conflicts.set(folder, 'a folder is needed here');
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
