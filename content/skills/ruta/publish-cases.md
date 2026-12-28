# When publishing is different

Read only the sections that apply.

## No remote

Delivery ends with the commits. Report them with the title, the description, and the warning about the
size. There is nothing to approve.

## Several remotes

The request opens in the project of one remote, often `upstream`, and the branch may go to another, often
`origin`, the person's fork. Take `<base>`, `--repo`, and the commits to show from the first one, and
fetch it by name. Push to the second. If it is not clear which is which, show your guess in the question.

From a fork, change the command:

- `gh`: `--head <fork owner>:<branch>`. It does not accept an organization as the owner. In that case, the
  person opens the request.
- `glab`: add `--head <fork project URL>`.

## The branch is already on the remote

Look for its open request. For a branch in a fork, `gh` takes `<fork owner>:<branch>`:

```sh
gh pr view <branch> --repo <host>/<owner>/<project> --json number,state,url,title,body
glab mr list --repo <project URL> --source-branch <branch>
```

If there is one, start from its title and description, and keep what others wrote. The question says that
a yes updates that request: the push, and then the title and the description.

```sh
gh pr edit <number> --repo <host>/<owner>/<project> --title "$(cat "<title file>")" --body-file "<description file>"
glab mr update <number> --repo <project URL> --title "$(cat "<title file>")" --description-file "<description file>" --yes
```

## The person opens the request

This is the case when the tool is missing or not signed in, and for a tracker that is neither GitHub nor
GitLab. The question says so, and a yes only pushes the branch. Then give the title and the description
ready to paste, the base branch, and the link that the push printed.

For another tracker, do not offer to create `harness.json`: it cannot describe that tracker.
