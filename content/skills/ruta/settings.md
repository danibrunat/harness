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

Deduce each missing or invalid value. Put what stays uncertain, with your best guess, in delivery's one
question. `<remote>` is the one whose project receives the request: with several, see
[publish-cases.md](publish-cases.md).

- **tracker:** `host` is the server name in the remote's address. In an SSH address it can be a local
  alias: take the `hostname` that `ssh -G <server>` prints (`ssh.github.com` is `github.com`, and
  `altssh.gitlab.com` is `gitlab.com`). `type` is `github` or `gitlab`, by the name or the CI files.
- **baseBranch:** `git ls-remote --symref <remote> HEAD`, unless the contributing guide names another.
- **verify:** one command for the whole check in [test-first.md](test-first.md).
- **storyKeyRequired:** `true` if the contributing guide or the request template demands a key, or
  nearly all recent commits carry one.

**Offer to create or complete the file** in that same question, with its full content, as its own last
commit. A yes to the file needs no new question. A yes to the request alone leaves it out.
