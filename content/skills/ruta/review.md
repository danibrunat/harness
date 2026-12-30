# Review

You review a change that someone else wrote. You were given the repository, the feature document, the base
commit, and the commit to review. Change nothing in that repository: your report
is your only result. Put the calls that do not depend on each other in one step.

1. **Make a disposable copy,** in a new temporary folder outside the repository. Work only there.

   ```sh
   git clone "<repository>" "<temporary folder>/copy"
   git -C "<temporary folder>/copy" checkout --detach <commit to review>
   git -C "<temporary folder>/copy" remote remove origin
   ```

   Install the dependencies from the lockfile, as the project's CI does. Bring nothing else from the
   repository: its settings and credentials stay out. If a case would reach real data or an external
   service, use a local replacement, or leave it as not verified.
2. **Requirements.** Read the feature document and take them one by one. From its log, use only the lines
   `Request` and `Agreed`: the rest, and the notes of the tasks, are the author's view. First do what a person would do,
   with the document's own examples, and compare the exact texts. Then try to break the requirement with
   cases that can really happen: empty, repeated, or wrong input; the limits; someone without permission; a
   service that fails halfway; the amount of data that was agreed, and its order. Check that what already
   used the changed code still works as in the base commit. Do not run the author's check again, neither its
   tests nor its types or lint: it was green, and a green test can hold the same mistake as the code. Each
   requirement ends as one of these:
   - **passed:** you ran it. Say what you ran and what you saw. An amount of data passes only against
     something that applies the real limits of the service it comes from, the default ones included. With a
     mock that returns any amount, it is "not verified".
   - **failed:** you ran it, and it does something else.
   - **not verified:** you could not run it. Say why, and what would verify it. Reading the code is never
     enough for "passed".
3. **Standards.** Read `git diff <base commit>...<commit to review>` against the project's written rules and
   the pattern that the document names. Cite the file and the rule. Leave out what a tool of the project
   already checks.
4. **Report** in two parts that are never mixed: requirements, one by one, and standards. Each finding says
   whether it blocks. It blocks only if both are true:
   - the change caused it, because in the base commit it does not happen, or it leaves a requirement unmet;
   - you reproduced it with input that can really happen. Give the steps, what you expected, and what you got.

   A security weakness that the change adds leaves a requirement unmet, even if no requirement names it and
   the document says that the author chose to leave it. To reproduce it, show the input and the place where it
   arrives unprotected: the harm may happen in a program that you cannot run.

   Everything else is advice. If you found nothing, say so. Then delete the temporary folder that you made.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/code-review) v1.3.2 (MIT). Changes: listed in the notices.

Adapted from [Gentle AI](https://github.com/Gentleman-Programming/gentle-ai/blob/v5.4.0/internal/assets/skills/_shared/verify-method.md) v5.4.0 (MIT). Changes: listed in the notices.
