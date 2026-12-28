# The rules of `/ruta`

Each rule names the failure that it prevents, so that it can be removed when models no longer fail that
way. [How to stay current](research/harness-trends.md#how-to-stay-current) says when to try.

Where the evidence says "pilot", we saw the failure in our own runs: three with `/ruta`, on OpenCode with
GLM-5.3 ([results](https://github.com/danibrunat/harness/issues/17)). Where it says "outside", it comes from
[Where agent harnesses are going](research/harness-trends.md), with the limits stated there.

| Rule | Failure it prevents | Evidence |
| --- | --- | --- |
| Steps load one at a time, only when they begin | Every task pays for text that it does not use | Outside: with less fixed context, two small tasks got faster and cheaper, with the same test results. Measured with GPT models. Pilot: the delivery rules and the settings were read before the first test, in three of three runs |
| The person picks the route, after a read-only look | More process than the task needs, or files written on a wrong guess | No observed failure yet |
| Stop and ask when the task grows or shows a new risk | A costly change goes through the light route unnoticed | No observed failure yet |
| No subagents and no documents in a small task | A small task costs clearly more than with the plain agent | Outside: one agent matched or beat several, usually at lower cost |
| See a new test fail before writing the code | A test that proves nothing | No observed failure yet |
| Plan a test for every behavior, even the first of its kind in the project, and name a behavior as untested only after trying | An access check stays without a test, because the project has no similar one | Pilot: three of three runs. The plain agent wrote that test in two of three. With this rule, two of two runs tested the access check. Neither tried to test its database queries, for the same reason. The first closed with `Risk: none`; the second, with item 6 reworded, named them before the route was picked and in the risk line |
| Add a missing test without asking | A question that the person did not need to answer | Pilot: one of three runs |
| Put independent calls in one step | Each step sends the whole conversation again, so the cost grows with the steps | Pilot: 90 to 97 steps, against 39 to 77 with the plain agent. Not clear yet: two runs with this rule took 108 and 71 |
| Never skip, weaken, or accept a failing test | Green stops meaning that the work is right | No observed failure yet |
| Stop after three correction rounds and ask | A loop spends the quota unnoticed | No observed failure yet. Outside evidence against it: an agent stopped at its limit with a one-line fix ready |
| Run what CI requires before delivery | The request fails on arrival | No observed failure yet |
| Close with one risk line | The reviewer does not learn about a risk | No observed failure yet |
| Keep the person's earlier changes out of the commits, and their staging as it was | Their unfinished work gets published or lost | No observed failure yet |
| One question before publishing, and never merge | Something goes out in the person's name without their approval | No observed failure yet |
| Never force push, and never skip hooks | Lost commits, or a project check that did not run | No observed failure yet |
| Only mention a story key | An integration changes a story in another system | No observed failure yet |
| With a memory tool, search it once when the task starts | A past decision is taken again | No observed failure yet |
| Check what a memory says against the code | An outdated memory is trusted | No observed failure yet |
| Search and save in the language of the project's commits | A search in one language misses a memory saved in another | No observed failure yet |
| Save only what would be costly to reconstruct | Useful memories get lost among routine notes | No observed failure yet |
| Never save secrets, credentials, personal data, or the person's message | They stay on disk and come back in later sessions | No observed failure yet. Engram saves the message by default when it has it |
| The memory rules of `/ruta` go before the ones that the memory tool brings | Routine summaries are saved, or a conflict between memories becomes a question | No observed failure yet |
| Go on without memory when it is missing or fails | An optional tool stops the task or adds a question | No observed failure yet |
| What the team needs goes in the repository, the request, or the tracker, not only in memory | A teammate cannot find a decision that one machine keeps | No observed failure yet |

To add a rule, add its row here in the same change.
