# harness

A small, opt-in workflow for coding agents: Claude Code, Codex, OpenCode, and Antigravity.

> **Status: early.** You can install `/ruta` in Claude Code. It reads your code and recommends how to
> take the task:
>
> - **Small task** (understood, with no high risk): use the plain agent. In the
>   [pilot](https://github.com/danibrunat/harness/issues/17), the small route cost 1.65 times the plain
>   agent and the measured quality was not better, so it is no longer offered.
> - **Medium task:** **the medium route can be run.** What it costs and what it adds is not measured yet
>   ([#10](https://github.com/danibrunat/harness/issues/10)).
> - **Large task:** its route is not built yet.
>
> `/relevo` and the other tools are not built either. The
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

### The medium route

It is for a task within one repository that has something open, or a high risk.

1. **Interview.** The agent finds the facts and asks you only for decisions, in rounds, each with a
   recommended answer. It writes nothing until you confirm its summary.
2. **Work.** It creates a branch and commits a feature document at `odd/tasks/<feature>.md`, with the
   requirements, the tasks, and a log. Then it builds test first. It stops only for a high risk that you did
   not discuss, a fact that contradicts what you agreed, or a third correction round that did not fix
   everything.
3. **Review, when there is a high risk.** The agent looks for it before the work and again in the finished
   change. With the checks green, a reviewer with a clean context runs each requirement in a disposable copy
   and tries to break it. In a tool without subagents, the same agent does it, and the request says so.
4. **Delivery.** You see the result of each requirement, whether a reviewer ran it, and the decisions that the
   agent took alone. Nothing is published without your yes.

### Recommended: add Engram

[Engram](https://github.com/Gentleman-Programming/engram) is a memory for your agent that runs on your
machine. When it is connected, `/ruta` uses it, and you gain two things:

- **Past decisions come back** without explaining them again.
- **Work can be picked up in another account** on the same machine: its decisions are there too, if
  Engram is connected in both.

It has a cost: its instructions and the names of its tools are loaded in every session. How much that adds
to a task is not measured yet.

[Get the program](https://github.com/Gentleman-Programming/engram/blob/main/docs/INSTALLATION.md), run the
command for each tool that you use, and restart the tool. If you keep one configuration folder per
account, run it once for each.

| Tool        | Command                               |
| ----------- | ------------------------------------- |
| Claude Code | `engram setup claude-code --mcp-only` |
| Codex       | `engram setup codex --mcp-only`       |
| OpenCode    | `engram setup opencode --mcp-only`    |
| Antigravity | `engram setup antigravity-cli`        |

`--mcp-only` connects only the basic tools, without automatic hooks. Antigravity has no such option: its
command connects more tools, and adds instructions to your global `GEMINI.md`.

**Without Engram, everything still works.** The agent just starts each task without those memories. The
harness never installs or configures Engram: `install` and `status` only read your settings, for now in
Claude Code, to say whether it is connected.

**Memories are not shared between people by default.** What your team needs stays in the repository, the
request, or the tracker.

### Commands and updates

| Command                      | What it does                                                       |
| ---------------------------- | ------------------------------------------------------------------ |
| `node harness.mjs install`   | Copies the files. Run it again to update or repair                 |
| `node harness.mjs status`    | Shows the version, the tools, the profile, the folder, and Engram  |
| `node harness.mjs uninstall` | Removes what the harness installed, and nothing else               |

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

A small task — the change is understood and low risk — goes to the plain agent, not to a route:
that is what the [pilot](https://github.com/danibrunat/harness/issues/17) concluded. For any other
task, the harness suggests a route and you choose:

| Route  | When                                                                     | Flow                                                              |
| ------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Medium | Something is still open, or there is a high risk, within one repository  | Interview, feature document, TDD, code review if the risk is high |
| Large  | It crosses repositories or splits into parallel tickets                  | Interview, spec, tickets, TDD, code review                        |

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
- **Test first.** The exceptions are a change with no behavior to test, and a behavior whose test was
  tried and did not work. The request states them.
- **You open the door.** The agent asks before it opens a pull or merge request, and never merges.
- **Work survives a switch.** The medium and large routes write progress down, so another account or tool
  can continue it.
- **Tokens are a budget.** The default profile is meant for entry-level plans.

## Staying current

Models improve, so a harness should get smaller over time, not larger. Four rules guide its upkeep:

- **Less fixed context.** Always-loaded text is paid for on every turn.
- **One agent by default.** A second one needs a named reason.
- **Review by running.** Tests go first, then, when the risk is high, a reviewer runs each
  requirement against real behavior.
- **Every rule can expire.** At each major model release, compare against the bare agent and remove
  what no longer helps. [The rules of `/ruta`](docs/rules.md) lists the failure that each one prevents.

The evidence, what we copy from other harnesses, and what we measure are in
[Where agent harnesses are going](docs/research/harness-trends.md).

## Development

`npm test` runs the real installer against temporary home folders. It never touches yours.

## License

[MIT](LICENSE). Material reused from other projects keeps its own license, listed in the
[notices](content/skills/ruta/NOTICES.md) that are installed with the content.
