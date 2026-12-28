# Deliver

Turn finished, checked work into one pull or merge request, called "the request" here. The tracker,
the base branch, and whether a story key is required come from `harness.json`, at the project's root.
If that file is missing or lacks one of them, read [settings.md](settings.md) first.

1. **Branch.** If the work is on the base branch, move it to a new one, named like the project's others.
   Otherwise, stay on the current branch.
2. **Commit** one unit of work at a time, with its tests, in the project's message style. Commit only
   what you changed for the task. What was there before stays out, even if it is staged or sits in a
   file that you also changed. Without a remote, delivery ends here: report the commits and what the
   description would say.
3. **Write** the title and the description: what changed and why, the check's command and result,
   what test-first.md told you to say, and the risk line. Fill in the project's template when it has
   one, and tick only what you did. The case of these file names varies:
   - GitHub: `pull_request_template.md`, or a file in a `PULL_REQUEST_TEMPLATE/`
     folder. Both can be at the root, in `docs/`, or in `.github/`.
   - GitLab: `.gitlab/merge_request_templates/`, where `default.md` is the default. Write the real
     text in place of `%{...}` variables.
4. **Check the tool** without publishing: `gh auth status --hostname <host>` for GitHub, or
   `glab auth status --hostname <host>` for GitLab. If it is missing or not signed in, you will push
   the branch and the person will paste the text.
5. **Ask** one question, then stop and wait. It shows:
   - the title, the whole description, and the check's result;
   - the commits in `<remote>/<base>..HEAD` after a `git fetch`, naming any that is not yours;
   - the changes left out, if any, and that the check ran with them present;
   - the size, when it passes about 400 lines added and removed, with an offer to split it. The person
     can continue as it is;
   - a blank in each place for the story key, when it is required and neither the task, the branch,
     nor the commits give it;
   - if you read settings.md, what you could not deduce, with your best guess, and the offer it makes;
   - what a yes does: which branch goes to which remote, and whether you open the request, they do, or
     the push updates one that is already open.
6. **Publish** only after a yes to what they last saw, and with the story key if it is required.
   Filling in that blank or accepting that offer, as shown, needs no new question. If the answer
   changes anything else, make the change, check again if it touched code, and ask again with the
   result. After a no, say that the commits are only local.

The story key goes where the project usually puts it: the request, the branch name, or the commits.
Rename the branch or reword your commits before the push if they need it. Only mention the key, without
a word like `Closes`: an integration could change the story. Never write in the system that holds it.

## Publish

Push with `git push -u <remote> <branch>`. Then open the request, with the description in a file outside
the repository:

```sh
gh pr create --repo <host>/<owner>/<project> --base <base> --head <branch> --title '<title>' --body-file <file>
glab mr create --repo <project URL> --target-branch <base> --source-branch <branch> --title '<title>' --description-file <file> --yes
```

If the person opens it, give the title and the description ready to paste, the base branch, and the link
that the push printed. Do the same if a command fails, and say what was pushed and what was not.

Your work ends with the open request. Merging, automatic merging included, belongs to the person.
