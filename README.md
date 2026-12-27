# harness

A small, opt-in workflow for coding agents: Claude Code, Codex, OpenCode, and Antigravity.

> **Status: design.** Nothing is installable yet. The spec and its tickets will live in this
> repository's issues.

## The idea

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

## License

[MIT](LICENSE). Material reused from other projects will keep its own license and notices.
