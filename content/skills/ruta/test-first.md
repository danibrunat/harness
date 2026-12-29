# Test first

Take one requirement at a time:

1. **Red.** Write one test for it, in the place the person agreed to. Run it and see it fail because
   the behavior is missing, not because of a typo or a broken setup.
2. **Green.** Write only the code that this test needs, and run it again.

Every new or changed behavior needs a test that you saw go from red to green. If the test passes at
first, find out why: correct a test that misses the behavior, or, if the behavior already exists, say so
and write no code for it. To keep a behavior, its test passes both before and after the change.

If you find that you left a behavior without its test, add it without asking: take that code out, see the
test fail, and put the code back. Mention it when you close the task.

There are two exceptions, and you name them when you close the task:

- a change with no behavior to test;
- a behavior whose test you wrote and could not make work. Say what you tried and why it failed. It is
  high-risk item 6, and it needs no question.

## A test worth keeping

- It acts and checks through the public interface, so a refactor that keeps the behavior does not break it.
- Its expected value comes from the requirement or a worked example, not from the code's own calculation.
- It replaces only what is outside the project's control.
- For code that calls a database or another service, it replaces that service's client. It checks what the
  code sends (filters, order, limits) and what it does with the answer and with an error.

## The check

The check runs after the last requirement, before the work is delivered or reviewed. Look in the
diff for a behavior without its test, and add the test without asking. Then run `verify` from
`harness.json`, at the project's root. Without it, run every check that the project's CI requires
and that can run here, or the whole suite if there is no CI. It must end green, except for an
earlier failure that the person decided to leave.

## When a check fails

- Fix the cause. A failing test is never skipped, weakened, or accepted. If it already failed before
  your change, or its fix is outside the task, stop and ask.
- Change what an existing test expects only when a requirement changes that behavior, and say so when
  you close the task.
- A **correction round** is one batch of fixes plus one recheck of what failed and what the fix could
  have broken. The whole task has three. If something still fails after them, stop: report what you
  tried and your next idea, and ask. Only the person's answer starts a new count.
- If a test already failed before your change and the person decides to go on, leave it as it is. The
  request names it as failing, and you never call the result green.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/tdd) v1.3.2 (MIT). Changes: shortened, examples removed, rules for kept behavior, missing tests, and failures added.
