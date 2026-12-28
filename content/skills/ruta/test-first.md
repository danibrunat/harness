# Test first

Take one requirement at a time:

1. **Red.** Write one test for it, in the place the person agreed to. Run it and see it fail because
   the behavior is missing, not because of a typo or a broken setup.
2. **Green.** Write only the code that this test needs, and run it again.

Every new or changed behavior needs a test that you saw go from red to green. If the test passes at
first, find out why: correct a test that misses the behavior, or, if the behavior already exists, say so
and write no code for it. To keep a behavior, its test passes both before and after the change.

The only exception is a change with no behavior to test. Name it when you close the task. Do the same if
the project cannot run tests and the person chose to go without.

## A test worth keeping

- It acts and checks through the public interface, so a refactor that keeps the behavior does not break it.
- Its expected value comes from the requirement or a worked example, not from the code's own calculation.
- It replaces only what is outside the project's control, such as an external service or the clock.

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

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/tdd) v1.3.2 (MIT). Changes: shortened, examples removed, rules for kept behavior and failures added.
