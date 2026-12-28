import { applyInstall, planInstall } from './install.mjs';
import { configFolder } from './places.mjs';
import { readRecord } from './record.mjs';
import { applyUninstall, planUninstall } from './uninstall.mjs';

const DONE = 0;
const STOPPED = 1;
const WRONG_USAGE = 2;

const COMMANDS = {
  install(config) {
    const plan = planInstall(config);
    if (plan.conflicts.size > 0) return stopOnConflicts(config, plan.conflicts);
    applyInstall(config, plan);
    console.log(`harness ${plan.record.version} is installed in ${config}`);
    printSteps(
      plan.steps,
      'To get the version of the harness, delete the file and run install again.',
    );
    return DONE;
  },

  uninstall(config) {
    const plan = planUninstall(config);
    if (!plan) {
      console.log(`harness is not installed in ${config}`);
      return DONE;
    }
    applyUninstall(config, plan);
    console.log(`harness was uninstalled from ${config}`);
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
  for (const [action, target] of steps) console.log(`  ${action.padEnd(6)}  ${target}`);
  if (steps.some(([action]) => action === 'keep')) {
    console.log('You changed the files marked "keep", so they stay as they are.');
    console.log(aboutKept);
  }
}

export function main([command, ...rest]) {
  if (!Object.hasOwn(COMMANDS, command) || rest.length > 0) {
    console.error('Usage: node harness.mjs install | uninstall | status');
    return WRONG_USAGE;
  }
  return COMMANDS[command](configFolder());
}
