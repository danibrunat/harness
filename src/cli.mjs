import { applyInstall, planInstall } from './install.mjs';
import { configFolder } from './places.mjs';
import { readRecord } from './record.mjs';
import { applyUninstall, planUninstall } from './uninstall.mjs';

const DONE = 0;
const STOPPED = 1;
const WRONG_USAGE = 2;

const COMMANDS = {
  install(config, dryRun) {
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
    return DONE;
  },

  uninstall(config, dryRun) {
    const plan = planUninstall(config);
    if (!plan) {
      console.log(`harness is not installed in ${config}`);
      return DONE;
    }
    if (!dryRun) applyUninstall(config, plan);
    console.log(
      dryRun
        ? `Preview: nothing was changed. Uninstalling harness from ${config} would:`
        : `harness was uninstalled from ${config}`,
    );
    printSteps(plan.steps, 'They are yours now: the harness no longer knows about them.');
    return DONE;
  },

  status(config) {
    const record = readRecord(config);
    if (!record) {
      console.log(`harness is not installed in ${config}`);
      return DONE;
    }
    console.log(`version: ${record.version}`);
    console.log(`tools:   ${record.tools.join(', ')}`);
    console.log(`profile: ${record.profile}`);
    console.log(`folder:  ${config}`);
    return DONE;
  },
};

function stopOnConflicts(config, conflicts) {
  console.error(`Stopped, and nothing was changed. These are in the way in ${config}:`);
  for (const [target, reason] of conflicts) console.error(`  ${target}  (${reason})`);
  console.error('Move or rename them, and run install again.');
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

export function main([command, ...options]) {
  const dryRun = options.length === 1 && options[0] === '--dry-run' && command !== 'status';
  if (!Object.hasOwn(COMMANDS, command) || (options.length > 0 && !dryRun)) {
    console.error('Usage: node harness.mjs install | uninstall | status');
    console.error('Add --dry-run to install or uninstall to see the changes without making them.');
    return WRONG_USAGE;
  }
  return COMMANDS[command](configFolder(), dryRun);
}
