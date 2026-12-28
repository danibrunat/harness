# Small route

Work in this session, by yourself: no subagents, and no plan, notes, or other document about the work
in the repository.

Before the first edit, run `git status`. If it lists changes that are not yours, read
[earlier-changes.md](earlier-changes.md).

1. **Build** each requirement as [test-first.md](test-first.md) says. Read it even when there is no
   behavior to test: its rules for failing checks cover the next step too.
2. **Check.** Run `verify` from `harness.json`, at the project's root. Without it, run every check that
   the project's CI requires and that can run here, or the whole suite if there is no CI. This step ends
   when the check is green, or when the person, asked as those rules say, decides to go on.
3. **Close.** Look in the final diff for high-risk items that you had not named. If one appears, ask for
   the route again; if the person stays on this one, name the item in the risk line. Then deliver the
   work as [deliver.md](deliver.md) says.
