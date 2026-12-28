import path from 'node:path';

import { contentToInstall } from './content.mjs';
import { aboutEngram } from './engram.mjs';
import { leadsToFolder } from './files.mjs';
import { applyInstall, planInstall } from './install.mjs';
import { configFolder } from './places.mjs';
import { DamagedRecord, HARNESS_FOLDER, NewerRecord, readRecord } from './record.mjs';
import { applyUninstall, planUninstall } from './uninstall.mjs';

const DONE = 0;
const STOPPED = 1;
const WRONG_USAGE = 2;

const COMMANDS = {
  install(config, dryRun) {
    if (!leadsToFolder(config, '..')) return stopOnMissingFolder(config);
    const plan = planInstall(config);
    if (plan.conflicts.size > 0) return stopOnConflicts(config, plan.conflicts);
    if (!dryRun) applyInstall(config, plan);
    const { version } = plan.record;
    console.log(
      dryRun
        ? `Preview: nothing was changed. Installing harness ${version} in ${config} would:`
        : `harness ${version} is installed in ${config}`,
    );
    printSteps(
      plan.steps,
      'To get the version of the harness, delete the file and run install again.',
    );
    if (!dryRun) printEngram(config, plan.record);
    return DONE;
  },

  uninstall(config, dryRun) {
    const plan = planUninstall(config);
    if (plan.steps.length === 0) {
      console.log(`harness is not installed in ${config}`);
      return DONE;
    }
    if (!dryRun) applyUninstall(config, plan);
    console.log(
      dryRun
        ? `Preview: nothing was changed. Uninstalling harness from ${config} would:`
        : `harness was uninstalled from ${config}`,
    );
    printSteps(plan.steps, 'After uninstalling they are yours: the harness no longer knows about them.');
    return DONE;
  },

  status(config) {
    const record = readRecord(config);
    if (!record) {
      console.log(`harness is not installed in ${config}`);
      if (planUninstall(config).steps.length > 0) {
        console.log('The last run was interrupted.');
        console.log('Run install to try again, or uninstall to remove what it left.');
      }
      return DONE;
    }
    console.log(`version: ${record.version}`);
    console.log(`tools:   ${record.tools.join(', ')}`);
    console.log(`profile: ${record.profile}`);
    console.log(`folder:  ${config}`);
    if (record.state !== 'complete') {
      const command = record.state === 'installing' ? 'install' : 'uninstall';
      console.log(`state:   the last ${command} was interrupted`);
      console.log('Run install to repair the installation, or uninstall to remove it.');
    }
    printEngram(config, record);
    return DONE;
  },
};

/** Creating it would hide a mistyped path, and nothing would remember to remove it. */
function stopOnMissingFolder(config) {
  console.error('Stopped, and nothing was changed.');
  console.error(`There is no folder at ${path.dirname(config)}, and ${config} goes inside it.`);
  console.error('Create that folder, or check CLAUDE_CONFIG_DIR, and run install again.');
  return STOPPED;
}

function stopOnConflicts(config, conflicts) {
  console.error(`Stopped, and nothing was changed. These are in the way in ${config}:`);
  for (const [target, reason] of conflicts) {
    console.error(`  ${target === '.' ? config : target}  (${reason})`);
  }
  console.error('Move or rename them, and run install again.');
  return STOPPED;
}

function stopOnNewerRecord({ file, message }) {
  console.error(`Stopped, and nothing was changed. A newer version wrote ${file}: ${message}.`);
  console.error('Update your clone with git pull, and try again.');
  return STOPPED;
}

function stopOnDamagedRecord(config, { file, message }) {
  const skills = contentToInstall().map(({ target }) => target.split('/').slice(0, 2).join('/'));
  console.error(`Stopped, and nothing was changed. The install record is damaged: ${file}`);
  console.error(`The problem: ${message}.`);
  console.error('Restore that file if you have a copy. Otherwise, to start again, move these folders');
  console.error(`out of ${config} and run install:`);
  for (const folder of new Set([HARNESS_FOLDER, ...skills])) console.error(`  ${folder}`);
  console.error('If you edited the installed files, your changes are in the folders that you moved.');
  return STOPPED;
}

function stopOnFileSystemError({ message }) {
  console.error(`Stopped by a file system error: ${message}`);
  console.error('Fix the cause and run the same command again: it continues from what is on disk.');
  return STOPPED;
}

function printSteps(steps, aboutKept) {
  if (steps.length === 0) console.log('  nothing to change');
  for (const [action, target] of steps) console.log(`  ${action.padEnd(6)}  ${target}`);
  if (steps.some(([action]) => action === 'keep')) {
    console.log('You changed the files marked "keep", so they stay as they are.');
    console.log(aboutKept);
  }
}

/** Only information: it is not a change that a run makes, and it never decides the exit code. */
function printEngram(config, { tools }) {
  for (const line of aboutEngram(tools, config)) console.log(line);
}

export function main([command, ...options]) {
  const dryRun = options.length === 1 && options[0] === '--dry-run' && command !== 'status';
  if (!Object.hasOwn(COMMANDS, command) || (options.length > 0 && !dryRun)) {
    console.error('Usage: node harness.mjs install | uninstall | status');
    console.error('Add --dry-run to install or uninstall to see the changes without making them.');
    return WRONG_USAGE;
  }
  const config = configFolder();
  try {
    return COMMANDS[command](config, dryRun);
  } catch (error) {
    if (error instanceof NewerRecord) return stopOnNewerRecord(error);
    if (error instanceof DamagedRecord) return stopOnDamagedRecord(config, error);
    if (error.syscall) return stopOnFileSystemError(error);
    throw error;
  }
}
