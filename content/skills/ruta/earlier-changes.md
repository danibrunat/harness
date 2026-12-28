# Changes from before the task

They belong to the person. They stay out of your commits, and end as they were: staged or not.

**Before the first edit,** read them: `git diff`, `git diff --cached`, and the untracked files. If the
task needs them, or has to change a file that they touch, ask how to go on.

**To commit,** run `git add -N <your new files>`, then `git commit -- <your files>`. It leaves the rest of
the staging alone.

**Delivery's question** names the changes that were left out, and says that the check ran with them
present.
