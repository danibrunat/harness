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
   agent, give the reason in a few lines, and stop without changing files. In
   [the pilot](https://github.com/danibrunat/harness/issues/17), a route for small tasks cost 1.65
   times the plain agent, and the measured quality was not better. If the person still wants a route,
   go on. For any other task, suggest the route it needs. Either way, cite the files you read and
   name any high-risk item.
3. **Ask** which route to take, as a single question, then stop and wait. The choices are the routes
   in the table below. Say which one is not available yet. The question also says what will be tested
   and where: the public interface and the test file, or that there is no behavior to test. That list
   covers every new or changed behavior, access checks and calls to a database or another service
   included. Where the project has no test of that kind yet, plan the first one. What is still
   undecided can change the list later.
4. **Follow** the route that the person picks, even if you suggested another. If it is not available
   yet, stop and let them decide how to continue.

**After a compaction,** or when you resume the work, read again before you go on: the route's file,
this task's `odd/tasks/<feature>.md`, the file that the route tells you to read for the first open line
of its tasks, if any, and memory.md if you have those memory tools. If this task has no such document yet,
you are still in the route's first step.

## Routes

| Route | When | Steps |
| --- | --- | --- |
| Medium | Something is still open, or there is a high-risk item, within one repository | Read [medium.md](medium.md) once it is picked |
| Large | It crosses repositories or splits into tickets | Not available yet |

If the argument is just `seguir` (resume work) or `retro` (retrospective), say right away that it is
not available yet either.

## The rules every route shares

Read each file when its step begins, not before.

- **Earlier changes:** before the first edit, run `git status`; if it lists changes that are not
  yours, read [earlier-changes.md](earlier-changes.md): the person's work stays out of your
  commits.
- **Commits:** one unit of work at a time, with its tests, in the project's style and language. Never
  skip hooks. If one changes files, check again.
- **Test first:** [test-first.md](test-first.md), with the check and its three correction rounds.
- **One risk line:** every change closes with one, as below.
- **Delivery:** [deliver.md](deliver.md), one question before anything is published.

## Without interruptions

The person's yes at the end of the interview closes the questions. From then until delivery, stop
and ask only for:

1. a high-risk item from 1 to 5 that was not discussed, except a security weakness that a safe option
   closes;
2. a fact that contradicts what was agreed, such as a task that outgrows its route, a test that
   already failed, or a fix that falls outside the task;
3. a third correction round that did not fix everything.

Before you stop, finish the work that does not depend on the answer. Then say what you found and
what you recommend. Your edits so far stay in place.

Decide anything smaller yourself: prefer the option that is easiest to undo, write it in the document
with its reason, and list it at delivery. When you find a security weakness on the way, take the safe option
and list it, without stopping. If that option contradicts what was agreed, it is reason 2.

## High risk

A mistake is hard to detect, hard to undo, or reaches beyond the change:

1. existing data or irreversible effects;
2. security, including who can reach data or do something, and personal data that leaves the system;
3. contracts that others use;
4. concurrency;
5. delivery, dependencies, or environment;
6. behavior left without a test, whatever the reason.

An item counts by what the change touches. A planned test lowers the risk, and the item is still there.

Every change closes with one risk line: `Risk: <each item, and why>` or `Risk: none`.
