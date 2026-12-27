# Where agent harnesses are going

**Snapshot: 2026-12-27.** What this harness should copy, avoid, and measure, based on the recent
work behind [Gentle AI][ga] and [Gentle Shell][gs] and on published studies.

## The short version

1. **Always-loaded text is the main cost.** Cutting it made one harness faster and cheaper with the
   same test results.
2. **More agents is not a default.** Add one for a named reason, and only if it wins a comparison.
3. **A reviewer that runs the code finds more than one that reads the diff.**
4. **Rules expire.** Each one compensates for a model weakness that a later model may not have.

## How far to trust the numbers

- Gentle AI and Gentle Shell figures are **self-reported**. Most come from one to three runs per
  case. Treat them as direction, not as a promise.
- Their cost benchmark ran on Gentle Shell's own runtime with GPT models. The lesson should carry
  over to other tools. The ratios may not.
- For the papers, only the abstracts are used here.
- The two projects have separate version numbers. "Gentle AI 5.4" and "Gentle Shell 5.4" are
  different releases.

## Where the effort is going

Merged pull requests per month:

| Repository                      | Aug | Sep | Oct | Nov | Dec 1-27 |
| ------------------------------- | --: | --: | --: | --: | -------: |
| `gentle-ai` (config for agents) | 514 | 286 | 269 | 162 |       74 |
| `gentle-shell` (own runtime)    |  89 | 333 | 372 | 373 |      150 |
| `gentle-shell-gpui` (desktop)   |   0 |   0 |   0 | 237 |      354 |

The work moved from configuring other agents to building a runtime and an app. Routing rules are
now tested in Gentle Shell and ported to Gentle AI afterwards
([example][parity]). So **Gentle Shell is the repository to watch** for workflow ideas.

## What motivated the recent releases

### Gentle AI

| Release       | Change                                             | Reason given                                                                                            |
| ------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [5.1][ga51]   | A turn ends only when no authorized step remains   | GPT-family models stopped after an ordinary failure and waited for "continue"                           |
| [5.2][ga52]   | Session limits became a user setting               | Medium and large builds ran out of memory inside fixed limits                                           |
| [5.3][ga53]   | Background subagents on by default, in Gentle Pi   | Its sync kept undoing the default that the runtime had already changed                                  |
| [5.4][ga54]   | Corrections continue while there is progress       | [An agent stopped at its round limit][cap] with a one-line fix ready                                    |
| [5.4][ga54]   | The review contract loads only for a review        | It was loaded in every session. `CLAUDE.md` went from 84,884 to 67,724 bytes                            |

### Gentle Shell

| Release       | Change                                             | Reason or effect                                                                                      |
| ------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| [5.1][gs51]   | Optional mode against over-engineering             | A model-dependent habit, so it is a setting and not a rule for everyone                                 |
| [5.5][gs55]   | A reviewer falls back to another model             | One that hit its quota failed every attempt until the quota reset                                       |
| [5.6][gs56]   | Agents message each other, across trusted machines | The desktop app shows every session in one place                                                        |
| [5.6][gs56]   | A due review runs without asking                   | [Turning reviews on already answers the question][noask]                                                |

## What they measured

### 1. Less fixed context: faster, cheaper, same results

[Two small tasks, median of three runs][bench], on successive versions of the same harness:

| Task        | Measure | First version | Last version | Bare agent, last phase |
| ----------- | ------- | ------------: | -----------: | ---------------------: |
| Bug fix     | Time    |       153.7 s |       58.0 s |                 44.0 s |
| Bug fix     | Cost    |        $1.251 |       $0.653 |                 $0.283 |
| New feature | Time    |       228.1 s |       83.8 s |                 70.4 s |
| New feature | Cost    |        $0.999 |       $0.651 |                 $0.362 |

- The main session's fixed prompt fell from about 214 KB to 131 KB per turn.
- Hidden acceptance tests passed in every feature run, **including the bare agent's**.
- The bare agent's own time moved by up to 22% between phases, so small time differences are noise.
- After all that work, the harness still cost 1.8 to 2.3 times the bare agent on these tasks.

**For us:** a small task must stay close to the bare agent. Ceremony there buys nothing measurable.

### 2. Loading on demand works only behind a hard entry point

- Agents read the review contract before a review in 11 of 11 sessions, because a review cannot
  start without it ([Gentle AI 5.4][ga54]).
- In 11 sessions that delegated work, Claude **never opened** the two optional instruction files.
  Those went back to always loaded.

**For us:** put on-demand text behind a command. Never rely on "read this if you need it".

### 3. Review quality depends on the method, not on the number of reviewers

- On [one set of ten changes with nine known defects][recall], four diff-reading reviewers found
  4. Giving them a shell did not raise that number. One verifier that **checked each requirement by
  running the code** found 7, with no serious false alarm.
- A [later comparison][forms] on real changes was humbler: no form found more than 2 of 6 defects,
  and running the tests alone also found 2, at no model cost.
- In [one long session][pain], a verifier found six defects that tests and CI would have missed, for
  about $1.41 each. Re-running the author's own tests found nothing in 14 rounds.

**For us:** run the tests first. Then have the reviewer go requirement by requirement and try to
break each one.

### 4. The protocol can cost more than the review

[91% of the cost of a native review][forms] was the main agent driving the steps, not the reviewers.
Folding the steps into one call cut the median cost [from $1.65 to $0.63][onecall], and the defects
found did not change.

**For us:** fewer steps between "review this" and the result.

### 5. Parallel work pays only when it really runs in parallel

The same three independent modules took 989 s when the workers were launched one per message, and
[373 s when launched together][ga45].

## What independent sources say

| Source                                                       | Finding                                                                                                              |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| [What Do Additional Agents Buy?][p1] (Dec 2026)              | With the newest models tested, one well-tuned agent matched or beat every multi-agent system, usually at lower cost  |
| [Harness Design for Coding Agents][p2] (Sep 2026)            | With stronger models, planning saves cost more than it adds accuracy. Context handling matters most when space is tight |
| [Evaluating AGENTS.md][p3] (Feb 2026, revised Sep 2026)      | Repository context files did not generally raise success, and raised cost by over 20% on average                      |
| [Harness design for long-running apps][a1] (Anthropic, 2026) | Harness parts encode assumptions about model limits. Remove the ones a new model no longer needs                     |
| [Managed agents][a2] (Anthropic, 2026)                       | A workaround needed for Sonnet 4.5 was dead weight on Opus 4.5                                                       |

## What we take, and what we leave

| Topic                | Decision for this harness                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Fixed context        | **Take.** Commands only, nothing always loaded                                                                         |
| Delegation           | **Take.** A named reason is required, never size alone                                                                 |
| Review by running    | **Proposed.** Tests first, then each requirement checked with real runs                                                |
| Correction rounds    | **Differ.** We stop at three and ask. Theirs has no cap, and they state that its extra cost has not been measured       |
| Reviews and consent  | **Differ.** The person still approves what gets published                                                              |
| Apps, voice, phone   | **Leave.** Agent vendors build these, and they are not a workflow                                                      |
| Agents messaging     | **Leave for now.** Written handoffs cover switching accounts or tools                                                  |

## How to stay current

This is a proposed routine, not a measured one.

**When:** at each major model release, and otherwise every three months.

1. Run one task per route twice: with the harness and with the bare agent.
2. Compare the six measures below.
3. Remove one rule at a time. If nothing gets worse, leave it out.
4. Read the new Gentle Shell releases and experiments. Copy an idea only if it fixes a failure we
   have seen.
5. Update the date and the decisions in this document.

| Measure                                    | Warning sign                                      |
| ------------------------------------------ | ------------------------------------------------- |
| Bytes loaded before the first message      | They grow without a named reason                  |
| Cost and time against the bare agent       | A small task costs clearly more                   |
| Acceptance tests the agent did not see     | Any drop                                          |
| Correction rounds per task                 | They rise, or often reach three                   |
| Defects the reviewer found and tests missed | None over many reviews: the review is not paying  |
| Questions that interrupt the person        | Many whose answer was already known               |

**To add a rule,** name the failure it prevents, prefer a test or a lint, and note which model
showed the problem. That note tells us when to try removing it.

[ga]: https://github.com/Gentleman-Programming/gentle-ai
[gs]: https://github.com/Gentleman-Programming/gentle-shell
[parity]: https://github.com/Gentleman-Programming/gentle-ai/blob/v5.4.0/odd/tasks/1731-parity-delegate-for-reason.md
[ga45]: https://github.com/Gentleman-Programming/gentle-ai/releases/tag/v4.5.0
[ga51]: https://github.com/Gentleman-Programming/gentle-ai/releases/tag/v5.1.0
[ga52]: https://github.com/Gentleman-Programming/gentle-ai/releases/tag/v5.2.0
[ga53]: https://github.com/Gentleman-Programming/gentle-ai/releases/tag/v5.3.0
[ga54]: https://github.com/Gentleman-Programming/gentle-ai/releases/tag/v5.4.0
[cap]: https://github.com/Gentleman-Programming/gentle-ai/issues/6582
[noask]: https://github.com/Gentleman-Programming/gentle-ai/issues/6625
[forms]: https://github.com/Gentleman-Programming/gentle-ai/issues/6062
[recall]: https://github.com/Gentleman-Programming/gentle-ai/blob/v5.4.0/odd/tasks/rdd-risk-gated.md
[gs51]: https://github.com/Gentleman-Programming/gentle-shell/releases/tag/v5.1.0
[gs55]: https://github.com/Gentleman-Programming/gentle-shell/releases/tag/v5.5.0
[gs56]: https://github.com/Gentleman-Programming/gentle-shell/releases/tag/v5.6.0
[bench]: https://github.com/Gentleman-Programming/gentle-shell/blob/v5.6.1/odd/tasks/cost-speed-bench.md
[pain]: https://github.com/Gentleman-Programming/gentle-shell/blob/v5.6.1/odd/tasks/cost-speed-painpoints.md
[onecall]: https://github.com/Gentleman-Programming/gentle-shell/blob/v5.6.1/odd/tasks/review-one-call-bench.md
[p1]: https://arxiv.org/abs/2612.28759
[p2]: https://arxiv.org/abs/2609.20804
[p3]: https://arxiv.org/abs/2602.11988
[a1]: https://www.anthropic.com/engineering/harness-design-long-running-apps
[a2]: https://www.anthropic.com/engineering/managed-agents
