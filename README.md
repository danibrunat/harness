# harness

A small, opt-in workflow for coding agents: Claude Code, Codex, OpenCode, and Antigravity.

> **Status: early.** You can install `/ruta` in Claude Code. It reads your code, suggests a route, and
> waits for your choice. The small route goes from your task to a pull or merge request on GitHub or
> GitLab. The medium and large routes, `/relevo`, and the other tools are not built yet.
> No route has been measured with a real agent yet: that is the
> [next step](https://github.com/danibrunat/harness/issues/17), before anything else is built. The
> [spec](https://github.com/danibrunat/harness/issues/3) has the full design.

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
you use `CLAUDE_CONFIG_DIR`, they go to that folder instead, and the folder that contains it must
already exist. They are copies, so you can move or delete the clone, but you need one to update or
uninstall. Your settings are never edited.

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

## Project settings (optional)

A project can commit a `harness.json` file at its root:

```json
{
  "tracker": { "type": "github", "host": "github.com" },
  "baseBranch": "main",
  "verify": "npm test",
  "storyKeyRequired": false
}
```

| Setting            | What it is                                                                  |
| ------------------ | --------------------------------------------------------------------------- |
| `tracker`          | `github` or `gitlab`, and its server. A self-hosted one works too           |
| `baseBranch`       | The branch that requests go to                                              |
| `verify`           | The command that must pass before a request                                 |
| `storyKeyRequired` | `true` if each request must mention a story key from another system         |

Without the file, the agent deduces what it can, asks for the rest, and offers to create it. If you use
story keys, the agent asks you for the key and mentions it. It never writes in that other system.

To open requests, the agent uses [`gh`](https://cli.github.com) or
[`glab`](https://docs.gitlab.com/cli/), signed in with your account. Without them, it pushes the branch
after your yes and gives you the text to paste.

## Principles

- **You choose the route.** The agent only suggests it.
- **Test first.** The one exception is a change with no behavior to test, and it is stated.
- **You open the door.** The agent asks before it opens a pull or merge request, and never merges.
- **Work survives a switch.** The medium and large routes write progress down, so another account or tool
  can continue it. A small task writes no document.
- **Tokens are a budget.** The default profile is meant for entry-level plans.

## Staying current

Models improve, so a harness should get smaller over time, not larger. Four rules guide its upkeep:

- **Less fixed context.** Always-loaded text is paid for on every turn.
- **One agent by default.** A second one needs a named reason.
- **Review by running.** Tests go first, then each requirement is checked against real behavior.
- **Every rule can expire.** At each major model release, compare against the bare agent and remove
  what no longer helps. [The rules of `/ruta`](docs/rules.md) lists the failure that each one prevents.

The evidence, what we copy from other harnesses, and what we measure are in
[Where agent harnesses are going](docs/research/harness-trends.md).

## Development

`npm test` runs the real installer against temporary home folders. It never touches yours.

## License

[MIT](LICENSE). Material reused from other projects keeps its own license, listed in the
[notices](content/skills/ruta/NOTICES.md) that are installed with the content.
