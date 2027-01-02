# Medium route

Work in this session. The reviewer in step 5, when the risk asks for one, is the only subagent.

1. **Interview.** Read [interview.md](interview.md) and follow it until the person says yes.
2. **Record.** If HEAD is the base branch or is detached, create a branch, named like the project's others.
   Write the feature document, as below, and commit it before any code.
3. **Build.** Read [test-first.md](test-first.md) and take one task at a time. Inside a task, run only the
   test files that it adds or changes and, when it changes code that something else already uses, the test
   files of that too. Before you close it, run the project's type check, if it has one. The whole suite and
   the lint wait for step 4, where they run once for all the tasks. Then close the task: replace its line in
   the document with the ticked line and its note, and commit code, tests, and document together. An
   improvement that the task does not need is a task of its own: propose it at delivery.
4. **Check,** as test-first.md says. Fix any breach of the project's written rules in the code that you wrote.
   When the check ends as that file requires, look for high-risk items again, now in the whole diff. Write
   the risk line in the note, with every item that the interview named or that the diff touches: the agreed
   ones, the tested ones, and item 6 count too. So does one that you are not sure about. If one from 1 to 5
   was not discussed, the rule about interruptions applies as well. Close the line like a task's: the reviewer
   sees only commits.
5. **Review,** as below, if that risk line has any item or the person asked for a reviewer. With
   `Risk: none`, close the review's line with `Note: not needed, Risk: none`, and go on.
6. **Deliver.** If there was a review, close its line with its result. Then read [deliver.md](deliver.md). For
   this route:
   - the description also has the result of each requirement, the standards apart, and what is not verified;
   - without a review, the description says that no reviewer ran it, and why. Each requirement is then "tested
     by the author", with its test, and never "passed". An amount of data that only a mock returned is "not
     verified";
   - the question, or your last message when there is nothing to publish, also lists the decisions that you
     took alone, with their reasons, the reviewer's advice, and the tasks that you propose;
   - a change that the person asks for there goes in the document first, in their words. If there was no
     review, look at its risk as in step 4: an item brings the review. If there was one, the change is "not
     verified" unless a reviewer runs it.

## The feature document

`odd/tasks/<feature>.md`, in the language of the project's commits, with its parts in this order:

```markdown
# <Feature>

Goal: <one line>
Base: <the commit where this task starts>
Check: <its command, and any earlier failure that the person decided to leave>
Resume: after a compaction, read the `ruta` skill and its `medium.md` again. Go on from the first open task.

## Requirements

- **R1** <one behavior that can be run>. Test: <public interface, and test file>.

## Tasks

- [ ] **T1** (R1) <a piece that can be committed on its own, with its tests>
- [ ] **Check**
- [ ] **Review**

## Log

- Request: "<the person's request, word for word>"
- Agreed: <decision, and its reason>
- Decided alone: <decision taken before the first task, and its reason>
```

- **Exact words:** texts, error messages, numbers, and examples stay as the person wrote them, in their
  language, in quotes, except for private details.
- **Private details** are replaced with a neutral word, because the document is committed: secrets, personal
  data, and whatever the project's rules keep out. Unless you know that the repository is private, also the
  names of clients and employers, and internal addresses. The log says that something was replaced, not what.
- **Up to date:** closing a line is one replacement, and it needs no other edit: tick it, and add under it
  `Note: <what it left to tell, and what you decided alone, with the reason>`. The first open line says
  where the work is, and when none is open, you deliver. A correction round goes in the note of the line
  where it happened: what failed, what you changed, and the result. `Resume` stays as it is: you see it each
  time you update the document, even if the compaction took the skill's rules away. Someone who reads only
  this file and the branch can continue the work.
- **Terms and lasting decisions** go in the project's own glossary and decision records, in their format,
  in the same commit as the work that brings them. A lasting decision is hard to undo, surprising without
  its reason, and chosen among real options. If the project has no such place, they stay in the log: do not
  create one.

## The review

Start one subagent with a clean context, not a copy of this conversation. Tell it to read
[review.md](review.md), giving the full path, and do not read that file yourself. Give it only facts: the
repository, the feature document, the base commit, and the commit to review. Leave out your summary, your
doubts, and what you already tested.

If your tool cannot start one, or it does not finish, follow review.md yourself. The request then says that
there was no independent reviewer.

With its report:

- **A finding that blocks** becomes a failing test, and then a fix, as test-first.md says. Fix them all in
  one batch, run the check again, and write the round in the note. If no test can hold a finding, repeat the
  reviewer's steps in a new copy like theirs. These rounds and the ones of the check share the same three.
  After the third, write your next idea there before you ask.
- **A finding that you cannot repeat** does not block. Say so in the note, and at delivery.
- **Advice** is reported at delivery, and the person chooses. The code that the reviewer ran is the code that
  you deliver, except for the fixes of what blocked.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/domain-modeling) v1.3.2 (MIT). Changes: listed in the notices.
