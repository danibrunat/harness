# Changes from before the task

They belong to the person. They stay out of your commits, and end as they were: staged or not.

## Before the first edit

Read them: `git diff`, `git diff --cached`, and the untracked files. If the task needs them, or has to
change the same lines, ask how to go on.

Before your first edit to a file that has their changes, run `git hash-object -w -- <file>` and keep the
id that it prints. It is a copy of the file without your edits.

## Commit

**Every file in the commit is only yours:** run `git add -N <new files>`, then `git commit -- <files>`.
It leaves the rest of the staging alone.

**A file has their changes and yours:** build the commit in a copy of the index. Use absolute paths
outside the repository for `<commit>`, `<staging>`, and `<patch>`:

```sh
real="$(git rev-parse --absolute-git-dir)/index"
cp "$real" "<staging>"
GIT_INDEX_FILE="<commit>" git read-tree HEAD
git diff --binary <id> -- <file> > "<patch>"   # only your edits; one patch for each such file
```

Then, once with `GIT_INDEX_FILE="<commit>"` and once with `GIT_INDEX_FILE="<staging>"`:

```sh
git add <files that are only yours>
git apply --cached --3way "<patch>"
```

If either one fails, your lines and theirs overlap: stop and ask. The real index is still untouched. If
both work:

```sh
GIT_INDEX_FILE="<commit>" git commit -m "<message>"
cp "<staging>" "$real"
```

Compare `git status` with what it listed at the start, and delete the three files.

## In delivery's question

Name the changes that were left out, and say that the check ran with them present.
