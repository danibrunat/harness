# harness

A small, opt-in workflow for coding agents: Claude Code, Codex, OpenCode, and Antigravity.

> **Status: early.** You can install `/ruta` in Claude Code. It reads your code, suggests a route, and
> waits for your choice. The routes themselves, `/relevo`, and the other tools are not built yet.
> The [spec](https://github.com/danibrunat/harness/issues/3) and its tickets show what comes next.

## Install

You need Git and Node.js 22 or later. There are no dependencies to install.

```sh
git clone https://github.com/danibrunat/harness.git
cd harness
node harness.mjs install
```

To see the changes first, run `node harness.mjs install --dry-run`. It writes nothing.

Then, in Claude Code:

```text
/ruta <describe your task>
```

| Command                      | What it does                                              |
| ---------------------------- | --------------------------------------------------------- |
| `node harness.mjs install`   | Copies the files. Run it again to update or repair        |
| `node harness.mjs status`    | Shows the version, the tools, the profile, and the folder |
| `node harness.mjs uninstall` | Removes what the harness installed, and nothing else      |

Add `--dry-run` to `install` or `uninstall` for a preview.

To update, run `git pull` and then `install`. Your own files are safe:

- **A name is already taken.** If a file with that name exists and the harness did not install it, or
  you have a command named `ruta`, nothing is installed and you see the list.
- **You edited an installed file.** It is kept and reported, both when you update and when you
  uninstall. To get the new version of that file, delete it and install again.
- **A run was interrupted.** `status` tells you. Run `install` again to repair it, or `uninstall` to
  remove it.
- **The install record is damaged.** Every command stops, deletes nothing, and says how to recover.

Files go to `~/.claude/skills/ruta/`, and the install record to `~/.claude/harness/install.json`. If
you use `CLAUDE_CONFIG_DIR`, they go to that folder instead. They are copies, so you can move or
delete the clone, but you need one to update or uninstall. Your settings are never edited.

## The idea

This is the full design, not only what works today.

Clone it once, install it once, and call it when you want it. It adds commands, not rules that are
always loaded, so it costs close to nothing until you use it.

For each task, the harness suggests a route and you choose:

| Route  | When                                                     | Flow                                            |
| ------ | -------------------------------------------------------- | ----------------------------------------------- |
| Small  | The change is understood and low risk                    | Failing test, code, suite                       |
| Medium | Something is still open, within one repository           | Interview, feature document, TDD, code review   |
| Large  | It crosses repositories or splits into parallel tickets  | Interview, spec, tickets, TDD, code review      |

## Principles

- **You choose the route.** The agent only suggests it.
- **Test first.** The one exception is a change with no behavior to test, and it is stated.
- **You open the door.** The agent asks before it opens a pull or merge request, and never merges.
- **Work survives a switch.** Progress is written down, so another account or tool can continue it.
- **Tokens are a budget.** The default profile is meant for entry-level plans.

## Staying current

Models improve, so a harness should get smaller over time, not larger. Four rules guide its upkeep:

- **Less fixed context.** Always-loaded text is paid for on every turn.
- **One agent by default.** A second one needs a named reason.
- **Review by running.** Tests go first, then each requirement is checked against real behavior.
- **Every rule can expire.** At each major model release, compare against the bare agent and remove
  what no longer helps.

The evidence, what we copy from other harnesses, and what we measure are in
[Where agent harnesses are going](docs/research/harness-trends.md).

## Development

`npm test` runs the real installer against temporary home folders. It never touches yours.

## License

[MIT](LICENSE). Material reused from other projects will keep its own license, listed in the
[notices](content/skills/ruta/NOTICES.md) that are installed with the content.
