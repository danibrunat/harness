# Interview

Settle everything that is open before the person leaves you to work. Until their yes, stay read-only: no
files, no branch, no code.

1. **Prepare,** in one step. Read what you have not read yet of the project's written rules, its glossary,
   its decision records, and the code that the task could follow. Run `git status` and the project's check:
   `verify` from `harness.json`, or what its CI requires. A check that already fails, or an earlier change
   in a file that the task touches, is a question for now, not for later.
2. **List what is open.** Facts are yours to find, in the code, the documents, or the tools. Only decisions
   go to the person. Look at these four points every time, and ask only about the ones that apply and that
   neither the request nor the project answers:
   - **Security and permissions:** who may do this, and what everybody else gets.
   - **Failures:** what happens when a step or a service fails, halfway included.
   - **Amount of data:** how much is expected, and what happens past that: limits, pages, and their order.
   - **Project pattern:** which existing code to follow, when there is more than one, or none that fits.

   When the only open point is a high-risk item, the interview covers only that risk: what could go wrong,
   how someone would notice, and how to undo it. A choice that is easy to undo and that the person would not
   notice is yours: leave it for the work.
3. **Ask in rounds.** One message holds every question that can be answered now, numbered, each with your
   recommended answer and its reason, worded so that a yes accepts it. A question that depends on an open
   answer waits for the next round. Then stop and wait. If an answer contradicts the code or the glossary,
   show it and ask again. If the person does not know, take your recommendation and say so in the summary.
4. **Confirm.** When nothing is open, show what you both understood:
   - the requirements, with the person's exact texts and examples, and what stays out;
   - what will be tested and where, updated from the route question, and the tasks in order;
   - the decisions, with new terms and lasting decisions apart.

   Say what a yes does: you create a branch, work and commit on this machine without more questions, except
   for the three reasons under "Without interruptions" in the command, and ask again before publishing. Then
   stop and wait. A yes with a correction is a yes to the corrected version. A correction alone is not:
   update the summary and ask again.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/productivity/grilling) v1.3.2 (MIT). Changes: shortened, facts found without a subagent, the four points, the preparation, and the summary added.
