# Deliver

Turn finished, checked work into one pull or merge request, called "the request" here. The settings come
from `harness.json`, at the project's root. If it is missing, invalid, or lacks any value, read
[settings.md](settings.md) first. If a story key is required, read [story-key.md](story-key.md) too.

Steps 1 to 3 fit in one or two calls: the branch and the commits chained, and the way out beside them.

1. **Branch.** Only if HEAD is the base branch or is detached, create one, named like the project's others.
2. **Commit** one unit of work at a time, with its tests, and only what you changed for the task,
   keeping [earlier changes](earlier-changes.md) out.
   Commits, title, and description follow the project's style and language, not the conversation's.
   Never skip hooks. If one changes files, check again.
3. **Look at the way out:** `git remote`, `git fetch <remote>`, and
   `gh auth status --active --hostname <host>` or `glab auth status --hostname <host>`. Read
   [publish-cases.md](publish-cases.md) if there is not exactly one remote, `<remote>/<branch>` already
   exists, the tool is missing or not signed in, or the tracker is neither GitHub nor GitLab.
4. **Write** the title and the description: what changed and why, the check's command and result, what
   [test-first.md](test-first.md) told you to say, and the risk line. Fill in the project's template when
   there is one (at the root, in `docs/`, `.github/`, or `.gitlab/`), with real text in place of its
   variables, and tick only what you did. Among several with no default, pick the one that fits and name
   it in the question.
5. **Ask** one question, then stop and wait. It shows:
   - the title, the whole description, and the check's result;
   - the commits in `<remote>/<base>..HEAD`, naming any that is not yours;
   - the size, when it passes about 400 lines added and removed, with an offer to split it or continue;
   - what a yes does: which branch goes to which remote, and the request's project and base branch.
6. **Publish** only after a yes to what they last saw. An answer that only fills a blank or corrects a
   value that you showed as a guess needs no new question, unless it changes the commits or the content.
   Any other change does, with its result. If it touches the project's files, it is a new requirement:
   take it through [test-first.md](test-first.md) and its check first.

## Publish

Push with `git push -u <remote> <branch>`, never forced. Then open the request, with the title and the
description in files outside the repository that you delete afterwards:

```sh
gh pr create --repo <host>/<owner>/<project> --base <base> --head <branch> --title "$(cat "<title file>")" --body-file "<description file>"
glab mr create --repo <project URL> --target-branch <base> --source-branch <branch> --title "$(cat "<title file>")" --description-file "<description file>" --yes
```

If a command fails, say what was pushed, and give the title and the description ready to paste.

Your work ends with the open request. Merging, automatic merging included, belongs to the person.
