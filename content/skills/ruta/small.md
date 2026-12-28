# Small route

Work in this session, without subagents, and with no plan, notes, or other document about the work in the
repository.

Before the first edit, run `git status`. If it lists changes that are not yours, read
[earlier-changes.md](earlier-changes.md).

1. **Build** each requirement as [test-first.md](test-first.md) says. Read it even with no behavior
   to test: its rules for failing checks cover the next step too.
2. **Check.** Look in the diff for behavior without a test, and add the test. Then run `verify` from
   `harness.json`, at the project's root. Without it, run every check that the project's CI requires and
   that can run here, or the whole suite if there is no CI. It must end green, except for an earlier
   failure that the person decided to leave.
3. **Close.** Look in the final diff for high-risk items from 1 to 5 that you had not named. If one
   appears, ask for the route again; if the person stays on this one, name the item in the risk line.
4. **Deliver.** Read [deliver.md](deliver.md) now that the check is green. Nothing in it changes how you
   build.
