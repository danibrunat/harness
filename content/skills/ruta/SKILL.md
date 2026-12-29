---
name: ruta
description: "Reads the code for a task and recommends how to take it: the plain agent for a small task, or the route a bigger one needs."
argument-hint: "<task>"
disable-model-invocation: true
---

# Choose a route

Answer in the language the person writes in. The arguments are the task. If there are none, ask for
the task and wait.

Every step sends the whole conversation again. Put the calls that do not depend on each other in one
step, and chain the commands that do. Every check still runs, and each one shows its own result.

1. **Look.** If `mem_search` and `mem_save` are among your tools, under any prefix or loaded on
   demand, read [memory.md](memory.md) first. Read the code yourself, without subagents, until you
   can say what would change, what depends on it, and what is still undecided. Stay read-only: no
   new or changed files, branches, or commits.
2. **Recommend.** For a task that is understood and has no high-risk item, recommend the plain
   agent, give the reason in a few lines, and stop: you changed no files, and the task is the plain
   agent's. The reason is under "Why no small route" below. For any other task, suggest the route it
   needs. Either way, cite the files you read and name any high-risk item.
3. **Ask** which route to take, as a single question, then stop and wait. The small route is no
   longer offered; the choices are the routes in the table below. Say which of them are not
   available yet, and that no route can be run until one is. The question also says what will be
   tested and where: the public interface and the test file, or that there is no behavior to test.
   That list covers every new or changed behavior, access checks and calls to a database or another
   service included. Where the project has no test of that kind yet, plan the first one. If the
   person picks a route, stop and let them decide how to continue.

## Why no small route

The pilot measured it: three runs with the small route and three with the plain agent, on the same
task, tool, and model. The small route cost 1.65 times the plain agent, over the limit of 1.5 that
was set before the runs, and the measured quality was not better. The numbers are in
[the pilot](https://github.com/danibrunat/harness/issues/17).

## Routes

| Route | When | Steps |
| --- | --- | --- |
| Medium | Something is still open, within one repository | Not available yet |
| Large | It crosses repositories or splits into tickets | Not available yet |

None of them can be run yet. If the argument is just `seguir` (resume work) or `retro`
(retrospective), say right away that it is not available yet either.

## The rules every route shares

No route can be run yet, so none of these is read for a task today. When one can be run, it
follows:

- **Test first:** [test-first.md](test-first.md), with the check and its three correction rounds.
- **Earlier changes:** before the first edit, run `git status`; if it lists changes that are not
  yours, read [earlier-changes.md](earlier-changes.md): the person's work stays out of your
  commits.
- **One risk line:** every change closes with one, as below.
- **Delivery:** [deliver.md](deliver.md), one question before anything is published.

## High risk

A mistake is hard to detect, hard to undo, or reaches beyond the change:

1. existing data or irreversible effects;
2. security;
3. contracts that others use;
4. concurrency;
5. delivery, dependencies, or environment;
6. behavior left without a test, whatever the reason.

Every change closes with one risk line: `Risk: <the item, and why>` or `Risk: none`.
