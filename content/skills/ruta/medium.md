# Medium route

Work in this session. The reviewer in step 5 is the only subagent.

1. **Interview.** Read [interview.md](interview.md) and follow it until the person says yes.
2. **Record.** If HEAD is the base branch or is detached, create a branch, named like the project's others.
   Write the feature document, as below, and commit it before any code.
3. **Build.** Read [test-first.md](test-first.md) and take one task at a time. Inside a task, run only the
   test files that it adds or changes and, when it changes code that something else already uses, the test
   files of that too. The whole suite, the types, and the lint wait for step 4, where they run once for all
   the tasks. When the task's tests are green, close it with one edit of the document, which ticks it and
   adds to the log what it left to tell, and one command that stages and commits it all together: code,
   tests, and document.
4. **Check,** as test-first.md says, and look in the whole diff for a high-risk item that was not discussed.
   No reviewer starts before the check ends as that file requires. Commit what it changed: the reviewer sees
   only commits.
5. **Review,** as below.
6. **Deliver.** Write the result of the review in the document and commit it. Then read
   [deliver.md](deliver.md). For this route:
   - the description also has the result of each requirement, the standards apart, and what is not verified;
   - the question, or your last message when there is nothing to publish, also lists the decisions that you
     took alone, with their reasons, and the reviewer's advice that you did not follow;
   - a change that the person asks for there goes in the document first, in their words. It is "not
     verified" unless a reviewer runs it.

## The feature document

`odd/tasks/<feature>.md`, in the language of the project's commits, with its parts in this order:

```markdown
# <Feature>

Goal: <one line>
Base: <the commit where this task starts>
Check: <its command, and any earlier failure that the person decided to leave>
Step: <record, build, check, review, or deliver>
Resume: after a compaction, read the `ruta` skill and its `medium.md` again before going on.

## Requirements

- **R1** <one behavior that can be run>. Test: <public interface, and test file>.

## Tasks

- [ ] **T1** (R1) <a piece that can be committed on its own, with its tests>

## Log

- Request: "<the person's request, word for word>"
- Agreed: <decision, and its reason>
- Decided alone: <decision, and its reason>
- Round 1: <what failed, what you changed, and the result>
```

- **Exact words:** texts, error messages, numbers, and examples stay as the person wrote them, in their
  language, in quotes, except for private details.
- **Private details** are replaced with a neutral word, because the document is committed: secrets, personal
  data, and whatever the project's rules keep out. Unless you know that the repository is private, also the
  names of clients and employers, and internal addresses. The log says that something was replaced, not what.
- **Up to date:** `Step` changes in the file when a step begins, and goes in the next commit, not in one of
  its own. `Resume` stays as it is: you see it each time you update the document, even if the compaction
  took the skill's rules away. Someone who reads only this file and the branch can continue the work.
- **Terms and lasting decisions** go in the project's own glossary and decision records, in their format,
  in the same commit as the work that brings them. A lasting decision is hard to undo, surprising without
  its reason, and chosen among real options. If the project has no such place, they stay in the log: do not
  create one.

## The review

Start one subagent with a clean context, not a copy of this conversation. Tell it to read
[review.md](review.md), giving the full path, and do not read that file yourself. Give it only facts: the
repository, the feature document, the base commit, the commit to review, and the document's `Check` line.
Leave out your summary, your doubts, and what you already tested.

If your tool cannot start one, or it does not finish, follow review.md yourself. The request then says that
there was no independent reviewer.

With its report:

- **A finding that blocks** becomes a failing test, and then a fix, as test-first.md says. Fix them all in
  one batch, run the check again, and write the round in the log. If no test can hold a finding, repeat the
  reviewer's steps in a new copy like theirs. These rounds and the ones of the check share the same three.
  After the third, log your next idea before you ask.
- **A finding that you cannot repeat** does not block. Say so in the log, and at delivery.
- **Advice** is reported, not followed, with one exception: fix a breach of the project's written standards
  when the fix changes no behavior, and run the check again.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/domain-modeling) v1.3.2 (MIT). Changes: listed in the notices.
