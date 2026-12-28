# harness

A small, opt-in workflow for coding agents: Claude Code, Codex, OpenCode, and Antigravity.

> **Status: early.** You can install `/ruta` in Claude Code. It reads your code, suggests a route, and
> waits for your choice. The small route goes from your task to a pull or merge request on GitHub or
> GitLab. The medium and large routes, `/relevo`, and the other tools are not built yet.
> The [spec](https://github.com/danibrunat/harness/issues/3) and its tickets show what comes next.

## Install

You need Git and Node.js 22 or later. There are no dependencies to install.

```sh
git clone https://github.com/danibrunat/harness.git
cd harness
node harness.mjs install
```

> **Before you install:** this version does not check for conflicts yet. It replaces an existing
> personal skill named `ruta`, and installing again or uninstalling discards edits you made to the
> installed files. [Ticket #5](https://github.com/danibrunat/harness/issues/5) adds those checks.

Then, in Claude Code:

```text
/ruta <describe your task>
```

| Command                      | What it does                                              |
| ---------------------------- | --------------------------------------------------------- |
| `node harness.mjs install`   | Copies the files. Run it again after `git pull` to update |
| `node harness.mjs status`    | Shows the version, the tools, the profile, and the folder |
| `node harness.mjs uninstall` | Removes what the harness installed, and nothing else      |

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
