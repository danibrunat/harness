---
name: ruta
description: Reads the code for a task, suggests a small, medium, or large route, and lets you choose.
argument-hint: "<task>"
disable-model-invocation: true
---

# Choose a route

Answer in the language the person writes in. The arguments are the task. If there are none, ask for
the task and wait.

Every step sends the whole conversation again. Put the calls that do not depend on each other in one
step, and chain the commands that do. Every check still runs, and each one shows its own result.

1. **Look.** If `mem_search` and `mem_save` are among your tools, under any prefix or loaded on demand,
   read [memory.md](memory.md) first. Read the code yourself, without subagents, until you can say what
   would change, what depends on it, what is still undecided, and where its tests belong. Stay read-only
   until the person chooses a route: no new or changed files, branches, or commits.
2. **Suggest** one route. Give the reason in a few lines, citing the files you read and naming any
   high-risk item.
3. **Ask** which route to take, as a single question, then stop and wait. It always says what the small
   route would test and where: the public interface and the test file, or that there is no behavior to
   test. That list covers every new or changed behavior, access checks and calls to a database or another
   service included. Where the project has no test of that kind yet, plan the first one. Picking small
   agrees to that. If the project cannot run tests, say so: the small route would start by adding a test
   runner (high-risk item 5).
4. **Follow** the route that the person picks, even if you suggested another. After a compaction, or when
   you resume the work, read the current step's file again first, and memory.md if you have those
   memory tools.

If the task turns out bigger than you said, or shows a high-risk item from 1 to 5 that you had not
named, stop, tell what you found, and ask for the route again. Your edits so far stay in place, as part
of the task.

## Routes

| Route | When | Steps |
| --- | --- | --- |
| Small | Understood, with no high-risk item | Read [small.md](small.md) once it is picked |
| Medium | Something is still open, within one repository | Not available yet |
| Large | It crosses repositories or splits into tickets | Not available yet |

Say in the question which routes are not available yet. If the person picks one, stop and let them
decide how to continue. If the argument is just `seguir` (resume work) or `retro` (retrospective), say
right away that it is not available yet either.

## High risk

A mistake is hard to detect, hard to undo, or reaches beyond the change:

1. existing data or irreversible effects;
2. security;
3. contracts that others use;
4. concurrency;
5. delivery, dependencies, or environment;
6. behavior left without a test, whatever the reason.

Every change closes with one risk line: `Risk: <the item, and why>` or `Risk: none`.
