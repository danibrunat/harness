# Project settings

`harness.json`, at the project's root:

```json
{
  "tracker": { "type": "github", "host": "github.com" },
  "baseBranch": "main",
  "verify": "npm test",
  "storyKeyRequired": false
}
```

`type` is `github` or `gitlab`. `host` is a server name, without `https://`. `verify` runs every check
that must pass before a request.

Deduce each missing value. What stays uncertain goes, with your best guess, into the one question that
delivery asks:

- **tracker:** the server in the remote's address. If the name does not tell the type, look for
  `.gitlab-ci.yml`, `.gitlab/`, or `.github/`.
- **baseBranch:** `git ls-remote --symref <remote> HEAD`, unless the contributing guide names another.
  If neither answers, treat `main` or `master` as the base.
- **verify:** the command that you ran to check this work.
- **storyKeyRequired:** `true` if the contributing guide or the request template demands a key, or
  nearly all recent commits carry one.

**Offer to create the file**, or to complete it, in that same question. Show its full content, and say
that it goes in its own last commit before the push, with one line in the description. Do it only if
the person accepts the file: a yes to the request alone leaves it out.
