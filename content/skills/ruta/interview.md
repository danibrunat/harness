# Interview

Settle everything that is open before the person leaves you to work. Until their yes, stay read-only: no
files, no branch, no code.

1. **Prepare,** in as few steps as you can. Read what you have not read yet of the project's written rules,
   its glossary, its decision records, and the code that the task could follow. Run `git status` and the
   project's check: `verify` from `harness.json`, or what its CI requires, or the whole suite. Before you
   run the check, look at what it does: skip any part that rewrites the project's files, or that reaches a
   database or a service not made for tests, and say in the summary what you did not run. A check that
   already fails, or an earlier change that the task needs or whose file it touches, is a question for now,
   not for later.
2. **List what is open.** Facts are yours to find, in the code, the documents, or the tools. Only decisions
   go to the person. Look at these points every time, and ask only about what applies and has no answer in
   the request or the project:
   - **Security and permissions:** who may do this, and what everybody else gets.
   - **Failures:** what happens when a step or a service fails, halfway included.
   - **Amount of data:** how much is expected, and what happens past that: limits, pages, and their order.
   - **Project pattern:** which existing code to follow, when there is more than one, or none that fits.
   - **Each high-risk item:** what could go wrong, how someone would notice, and how to undo it. When nothing
     else is open, the interview covers only this.

   A choice that is easy to undo and that the person would not notice is yours: leave it for the work.
3. **Ask in rounds.** One message holds every question that can be answered now, numbered, each with your
   recommended answer and its reason, worded so that a yes accepts it. A question that depends on an open
   answer waits for the next round. Then stop and wait. If an answer contradicts the code or the glossary,
   show it and ask again. If the person does not know, take your recommendation and say so in the summary.
4. **Confirm.** When nothing is open, show what you both understood:
   - the requirements, with the person's exact texts and examples, and what stays out;
   - the private details that you will replace in the feature document, if there are any;
   - what will be tested and where, updated from the route question, and the tasks in order;
   - the decisions, the high-risk items included, and then the new terms and the lasting decisions.

   Say what a yes does: you create a branch, and work and commit on this machine without more questions. Name
   the three reasons to stop, which the command lists under "Without interruptions". You ask again before
   publishing. Then stop and wait. A yes with a correction is a yes to the corrected version. A correction
   alone is not: update the summary and ask again.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/productivity/grilling) v1.3.2 (MIT). Changes: listed in the notices.
