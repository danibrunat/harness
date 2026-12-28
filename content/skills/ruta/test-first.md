# Test first

Take one requirement at a time:

1. **Red.** Write one test for it, in the place the person agreed to. Run it and see it fail because
   the behavior is missing, not because of a typo or a broken setup.
2. **Green.** Write only the code that this test needs, and run it again.

Every requirement needs a test that you saw go from red to green. The only exception is a change with
no behavior to test. Name that exception when you close the task.

## A test worth keeping

- It uses the public interface, as a caller would, and checks the result there too. It still passes
  after a refactor that keeps the behavior.
- Its expected value comes from the requirement or a worked example, not from repeating the code's
  own calculation.
- It replaces only what is outside the project's control, such as an external service or the clock.

## When a check fails

- Fix the cause. A failing test is never skipped, weakened, or accepted. If it already failed before
  your change, or its fix is outside the task, stop and ask.
- Change what an existing test expects only when a requirement changes that behavior, and say so when
  you close the task.
- A **correction round** is one batch of fixes plus one recheck of what failed. If a check still fails
  after three rounds, stop: report what you tried and your next idea, and ask. Only the person's
  answer starts a new count. The planned red of a new test is not a round.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/tdd) v1.3.2 (MIT). Changes: shortened, examples removed, failure rules added.
