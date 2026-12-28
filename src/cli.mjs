import { install } from './install.mjs';
import { configFolder } from './places.mjs';
import { readRecord } from './record.mjs';
import { uninstall } from './uninstall.mjs';

const DONE = 0;
const STOPPED = 1;
const WRONG_USAGE = 2;

const COMMANDS = {
  install(config) {
    const { record, conflicts } = install(config);
    if (conflicts.size > 0) {
      console.error(`Stopped, and nothing was changed. These are in the way in ${config}:`);
      for (const [target, reason] of conflicts) console.error(`  ${target}  (${reason})`);
      console.error('Move or rename them, and run install again.');
      return STOPPED;
    }
    console.log(`harness ${record.version} is installed in ${config}`);
    return DONE;
  },

  uninstall(config) {
    const record = uninstall(config);
    console.log(`harness ${record ? 'was uninstalled from' : 'is not installed in'} ${config}`);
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

export function main([command, ...rest]) {
  if (!Object.hasOwn(COMMANDS, command) || rest.length > 0) {
    console.error('Usage: node harness.mjs install | uninstall | status');
    return WRONG_USAGE;
  }
  return COMMANDS[command](configFolder());
}
