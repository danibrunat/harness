# The rules of `/ruta`

Each rule names the failure that it prevents, so that it can be removed when models no longer fail that
way. [How to stay current](research/harness-trends.md#how-to-stay-current) says when to try.

Where the evidence says "pilot", we saw the failure in our own runs: three with `/ruta`, on OpenCode with
GLM-5.3 ([results](https://github.com/danibrunat/harness/issues/17)). Where it says "measurement", we saw it in
the two runs of the medium route, with the same tool and model
([results](https://github.com/danibrunat/harness/issues/10#issuecomment-8223504037)). "Second measurement" is
the three runs of the medium route with Sonnet 5.6 in Claude Code. Where it says "outside", it comes from
[Where agent harnesses are going](research/harness-trends.md), with the limits stated there.

| Rule | Failure it prevents | Evidence |
| --- | --- | --- |
| Steps load one at a time, only when they begin | Every task pays for text that it does not use | Outside: with less fixed context, two small tasks got faster and cheaper, with the same test results. Measured with GPT models. Pilot: the delivery rules and the settings were read before the first test, in three of three runs |
| The person picks the route, after a read-only look | More process than the task needs, or files written on a wrong guess | No observed failure yet |
| A small task goes to the plain agent, unless the person still wants a route | A small task costs clearly more than with the plain agent, for no better quality | Pilot: 1.65 times the cost, over the limit of 1.5 that was set before the runs; no run failed a check, and a later review found defects on both sides |
| A task that is understood but has a high-risk item takes the medium route, with an interview about that risk only | A risky change goes through with nobody looking at the risk, or a clear task pays for a full interview | No observed failure yet |
| A high-risk item counts by what the change touches, even when its test is planned | The same request gets a different route each time, and the person who follows the suggestion misses the interview | Measurement: one of two runs suggested the plain agent, because the planned test left no risk in its view |
| Read the feature document and the current step's file again after a compaction. The document says so too | The agent goes on without what was agreed or the rules of its step. Some tools bring back only `SKILL.md`, and others may not bring back even that | No observed failure yet. Not tried in OpenCode |
| Find the facts, and bring only decisions to the person | A question whose answer was in the code | No observed failure yet |
| Ask in rounds, each question with a recommended answer | The person waits once for each question, or has to work out each answer | No observed failure yet |
| Each question of a round has a number, a title, and its recommendation on a line of its own, with a separator between questions | The questions run together as a dense list, and the recommendation is hard to tell apart from the question | Three runs asked in a plain numbered list, and a person who uses the harness missed the original format |
| Discuss in the interview every high-risk item already seen: what could go wrong, how someone would notice, and how to undo it | The work stops later for a risk that the agent knew from the start | No observed failure yet |
| Ask about access and personal data even when the code suggests an answer, and with a concrete case | The agent takes the answer from the code, and the person learns about it in a long text | Measurement: each of the two runs settled one of the two by itself |
| Ask what the person will see or receive, also when an existing screen or format is reused. The summary never holds such a choice that was not asked | The person has to correct the summary, or approves it without seeing what was decided for them | Second measurement: two of three runs reused an existing format without asking. One of them listed it as settled without asking, which the rule allowed |
| Ask which records count and which do not, and name what "everything" would bring in | The agent takes everything, and does not see that there was something to choose | Two later runs with Sonnet 5.6, on the same task: both took in records that the person did not want, without asking |
| Each point of the summary names its source: the request, an answer, a file of the project, or the agent alone. What the agent decided alone comes near the top | A choice that nobody made looks the same as one that the person made, and a yes accepts both | The same two runs: that choice appeared only in the summary, although the rule above already forbade it. In the second, its source was right, but it was near the end, and the agent did not go back to ask |
| Put what is delicate first in the summary, in a short part on its own | The person approves a summary without seeing the decision that they would have changed | Measurement: two of two runs, one in the text above the questions and one near the end of the summary |
| Find the limits of every service that the data goes through, and pass an amount only against something that applies them | A result leaves data out, and the review says that it is complete | Measurement: two of two runs. In one, the person had said the amount, and the reviewer passed it with a mock that had no limit |
| Settle permissions, failures, the amount of data, and the pattern to follow, when they apply | The agent guesses them, and the code is unsafe or does not match the project | Pilot: a later review found a paged read without a fixed order in a plain run, although the request asked for it, and two mistakes about access in runs with `/ruta`: a page that blocks one role instead of allowing the right ones, and a visitor sent to the wrong page |
| Run the project's check and look at earlier changes during the interview | A failure that was already there interrupts the work after the person left | No observed failure yet |
| Look at what that check does before running it, and skip what rewrites files or reaches real data | The person's files or data change before they said yes | No observed failure yet |
| Leave the check as one command that already ran in this shell | Each check takes several steps, or fails for a reason that is not the code | Measurement: in one of two runs, a chained command failed in that shell, and each check took three steps |
| No files, branch, or code before the person confirms the summary | Work built on a misunderstanding | No observed failure yet |
| After that yes, ask only for a high risk from 1 to 5 that was not discussed, a fact that contradicts what was agreed, or the third correction round | A costly change goes through unnoticed, or a minor question stops the work while the person is away | Pilot: one of three runs stopped for a minor question |
| Before stopping to ask, finish the work that does not depend on the answer | The person comes back to a question and little else done | No observed failure yet |
| Decide the rest, write it down with its reason, and list it at delivery | The person does not know what was decided for them | No observed failure yet |
| Take the safe option for a security weakness found on the way, and block the delivery of one that the reviewer finds | A known weakness is delivered because the author chose to leave it | Measurement: one of two runs. The author wrote it down, and the reviewer called it advice |
| Commit a feature document, and update it with each task | The work is lost when a session ends | No observed failure yet |
| Close each task with one replacement in the document, with its note under its line | Each task pays for several steps that only edit the document | Measurement: 9 and 11 steps, because the current step, the task, and the log were in three places, although the rule asked for one edit |
| Propose an improvement that the task does not need, and do not make it | The change grows, and its cost with it | Measurement: both runs also reworked older code. The cost was not separated |
| Keep the person's exact texts and examples, with private details replaced: secrets, personal data, and, unless the repository is known to be private, the names of clients and employers | A paraphrase changes a requirement, or the repository publishes something private | No observed failure yet |
| Record terms and lasting decisions where the project already does, and in the document if it has no such place | A decision gets lost, or the project finds a convention that nobody chose | No observed failure yet |
| See a new test fail before writing the code | A test that proves nothing | No observed failure yet |
| Plan a test for every behavior, even the first of its kind in the project, and name a behavior as untested only after trying | An access check stays without a test, because the project has no similar one | Pilot: three of three runs. The plain agent wrote that test in two of three. With this rule, two of two runs tested the access check. Neither tried to test its database queries, for the same reason. The first closed with `Risk: none`; the second, with item 6 reworded, named them before the route was picked and in the risk line |
| Add a missing test without asking | A question that the person did not need to answer | Pilot: one of three runs |
| Put independent calls in one step | Each step sends the whole conversation again, so the cost grows with the steps | Pilot: 90 to 97 steps, against 39 to 77 with the plain agent. Not clear yet: two runs with this rule took 108 and 71 |
| Inside a task, run only the tests that the task can break, and the types once before closing it. The suite and the lint run once, after the last task | Every task pays for the same run, and the check then repeats it. Or an error of types appears at the end, when each step costs the most | Rehearsal, one run: it ran everything after each of its three tasks, and building was the largest part, $1.55 of $3.73. Measurement, with the types left for the end: in one of two runs, they failed there and took about $0.35 |
| Never skip, weaken, or accept a failing test | Green stops meaning that the work is right | No observed failure yet |
| Stop after three correction rounds and ask | A loop spends the quota unnoticed | No observed failure yet. Outside evidence against it: an agent stopped at its limit with a one-line fix ready |
| Run what CI requires before delivery | The request fails on arrival | No observed failure yet |
| The check is green before a reviewer starts | A model is paid to find what a test already shows | Outside: running the tests found as many defects as the best review form, at no model cost |
| A reviewer runs only when the risk line has an item or the person asks for one. The risk is looked at in the interview and again in the finished diff, and a doubt counts as an item | A second agent is paid to look at a change whose mistakes are easy to see and undo. Or a risk that appeared while building goes out without a review | Second measurement: the reviewer was 21% of the cost of its rehearsal with Sonnet. Every measured task had a high-risk item, so no run has tried the route without a reviewer |
| Without a reviewer, the request says so, and each requirement is "tested by the author" | The author's own tests read like an independent review | No observed failure yet |
| The reviewer starts with a clean context, and uses the request and what was agreed, not the author's view | The review repeats the author's assumptions | No observed failure yet |
| The author does not read the reviewer's rules | The session pays in every later step for text that only the reviewer uses | No observed failure yet |
| The reviewer runs each requirement and tries to break it, with its own cases | Defects that a diff does not show | Outside: on nine known defects, one verifier that ran the code found 7, and four that read the diff found 4. A later comparison found a smaller difference |
| The reviewer does not run the author's tests again | A model is paid to repeat a check that is already green | Outside: running them again found nothing in 14 rounds. Measurement: both reviewers ran them anyway, after being handed the command of the check. The author no longer hands it over, but the feature document still shows it |
| The reviewer works in a disposable copy, without the project's credentials | A review case changes the person's work, real data, or an external service | No observed failure yet |
| After a review, a requirement that the reviewer did not run is "not verified", also when it was added at delivery | A guess is reported as a pass | No observed failure yet |
| Report requirements and standards apart | One good result hides a bad one | No observed failure yet |
| A finding blocks only if realistic input reproduces it, and the change caused it or leaves a requirement unmet | Rounds spent on old problems or on cases that do not happen | No observed failure yet |
| Each finding that blocks becomes a test, without a second review | A second reviewer is paid to repeat what a test now shows | No observed failure yet |
| Look for breaches of the written standards before the review, and only report the reviewer's advice | Code changes after the review and is delivered as reviewed, or the change grows with opinions | Measurement: both runs followed advice, for about $0.30 and $0.60, with the whole check again. In one, that changed the access check after the reviewer had passed it |
| Without a subagent, the author reviews, and the request says so | The task stops, or a review looks independent and is not | No observed failure yet |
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
