# The rules of `/ruta`

Each rule names the failure that it prevents, so that it can be removed when models no longer fail that
way. [How to stay current](research/harness-trends.md#how-to-stay-current) says when to try.

**No rule here comes from a failure that we saw in our own runs yet, so none names a model.** The pilot
should fill that in. Where the evidence says "outside", it comes from
[Where agent harnesses are going](research/harness-trends.md), with the limits stated there.

| Rule | Failure it prevents | Evidence |
| --- | --- | --- |
| Steps load one at a time, only when they begin | Every task pays for text that it does not use | Outside: with less fixed context, two small tasks got faster and cheaper, with the same test results. Measured with GPT models |
| The person picks the route, after a read-only look | More process than the task needs, or files written on a wrong guess | No observed failure yet |
| Stop and ask when the task grows or shows a new risk | A costly change goes through the light route unnoticed | No observed failure yet |
| No subagents and no documents in a small task | A small task costs clearly more than with the plain agent | Outside: one agent matched or beat several, usually at lower cost |
| See a new test fail before writing the code | A test that proves nothing | No observed failure yet |
| Never skip, weaken, or accept a failing test | Green stops meaning that the work is right | No observed failure yet |
| Stop after three correction rounds and ask | A loop spends the quota unnoticed | No observed failure yet. Outside evidence against it: an agent stopped at its limit with a one-line fix ready |
| Run what CI requires before delivery | The request fails on arrival | No observed failure yet |
| Close with one risk line | The reviewer does not learn about a risk | No observed failure yet |
| Keep the person's earlier changes out of the commits, and their staging as it was | Their unfinished work gets published or lost | No observed failure in a run. Tried in a scratch repository: an overlap can leave the staging in conflict, so the method works on copies |
| One question before publishing, and never merge | Something goes out in the person's name without their approval | No observed failure yet |
| Never force push, and never skip hooks | Lost commits, or a project check that did not run | No observed failure yet |
| Only mention a story key | An integration changes a story in another system | No observed failure yet |

To add a rule, add its row here in the same change.
