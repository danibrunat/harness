---
name: ruta
description: Reads the code for a task, suggests a small, medium, or large route, and lets you choose.
argument-hint: "<task>"
disable-model-invocation: true
---

# Choose a route

Answer in the language the person writes in. The arguments are the task. If there are none, ask for
the task and wait.

1. **Look.** Read the code that the task touches until you can say what would change, what depends on
   it, and what is still undecided. Stay read-only until the person chooses a route: no new or
   changed files, branches, or commits.
2. **Suggest** one route. Give the reason in a few lines, citing the files you read and naming any
   high-risk item.
3. **Ask** which route to take, as a single question, then stop and wait. The person may pick any
   route. Follow the one they pick, even if you suggested another.

If the task later turns out bigger or riskier than you said, stop, tell what you found, and ask for
the route again. Only the person changes the route.

## Routes

| Route | When |
| --- | --- |
| Small | Understood, with no high-risk item |
| Medium | Something is still open, within one repository |
| Large | It crosses repositories or splits into tickets |

**Not available yet:** the steps of the small, medium, and large routes, `seguir` (resume work), and
`retro` (retrospective). Say so in the question, or right away when the argument is just `seguir` or
`retro`. After the choice, stop there and let the person decide how to continue.

## High risk

A mistake is hard to detect, hard to undo, or reaches beyond the change:

1. existing data or irreversible effects;
2. security;
3. contracts that others use;
4. concurrency;
5. delivery, dependencies, or environment;
6. behavior that no test would catch.
