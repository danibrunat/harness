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

Deduce each missing or invalid value. What stays uncertain goes, with your best guess, into the one
question that delivery asks. `<remote>` is the one whose project receives the request.

- **tracker:** `host` is the server name in the remote's address. An SSH address can use an alias from
  this computer: take the `hostname` that `ssh -G <server>` prints (`ssh.github.com` is `github.com`, and
  `altssh.gitlab.com` is `gitlab.com`). `type` is `github` or `gitlab`, by the name or the CI files.
- **baseBranch:** `git ls-remote --symref <remote> HEAD`, unless the contributing guide names another.
- **verify:** one command for all the checks in step 2 of [small.md](small.md).
- **storyKeyRequired:** `true` if the contributing guide or the request template demands a key, or
  nearly all recent commits carry one.

**Offer to create the file**, or to complete it, in that same question. Show its full content, and say
that it goes in its own last commit. A yes to the file needs no new question. A yes to the request alone
leaves the file out.
