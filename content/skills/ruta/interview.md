# Interview

Settle everything that is open before the person leaves you to work. Until their yes, stay read-only: no
files, no branch, no code.

1. **Prepare,** in as few steps as you can. Read what you have not read yet of the project's written rules,
   its glossary, its decision records, and the code that the task could follow. Run `git status` and the
   project's check: `verify` from `harness.json`, or what its CI requires, or the whole suite. Before you
   run the check, look at what it does: skip any part that rewrites the project's files, or that reaches a
   database or a service not made for tests, and say in the summary what you did not run. A check that
   already fails, or an earlier change that the task needs or whose file it touches, is a question for now,
   not for later. Keep the check as one command that ran as written in this shell.
2. **List what is open.** Facts are yours to find, in the code, the documents, or the tools. Only decisions
   go to the person. Look at these points every time, and ask only about what applies and has no answer in
   the request or the project:
   - **Access and personal data:** who may do this, what everybody else gets, and which personal data is
     shown, stored, or sent out. Only the request or a written rule answers this. When the code suggests an
     answer, that is your recommendation, and you still ask.
   - **What the person sees or receives:** the fields, the order, the texts, and the format of everything new
     or changed. Reusing an existing screen or format decides this too, so ask, and name what it shows and
     what it leaves out. Labels and other small texts go together in one question, with your proposals.
   - **What goes in and what stays out:** which records count, and which do not: past, closed, deleted, or
     incomplete ones, and where a period starts and ends. Taking everything is a choice too, so ask, and name
     what it would bring in.
   - **Failures:** what happens when a step or a service fails, halfway included.
   - **Amount of data:** how much is expected, and what happens past that: limits, pages, and their order.
     Find the limit of every service that the data goes through, its default one included. Code that sets no
     limit does not show that there is none.
   - **Project pattern:** which existing code to follow, when there is more than one, or none that fits.
   - **Each high-risk item:** what could go wrong, how someone would notice, and how to undo it. When nothing
     else is open, the interview covers only this.

   A choice that is easy to undo and that the person would not notice is yours: leave it for the work.
3. **Ask in rounds.** One message holds every question that can be answered now, in this format:

   ```
   ❓ **Q1** - **<title>**: <question, with its choices if there are any>

   ➡️ <your recommended answer, and its reason>

   ---

   ❓ **Q2** - **<title>**: <question, with its choices if there are any>

   ➡️ <your recommended answer, and its reason>
   ```

   Word each question so that a yes accepts the recommendation. Ask about access, personal data, and
   failures with a concrete case: "Someone without permission opens this address. What do they see?" A
   question that depends on an open answer waits for the next round, where the numbers go on from the last
   one. Then stop and wait. If an answer contradicts the code or the glossary, show it and ask again. If the
   person does not know, take your recommendation and say so in the summary.
4. **Confirm.** When nothing is open, show what you both understood. End each point about access, personal
   data, a high-risk item, a requirement, or another decision with its source, in the person's language:
   - `(request)`: their words settle it;
   - `(Q3)`: that question asked about this very point, and they answered it or left it to you;
   - `(project: <file>)`: that file settles it. For access, personal data, and what the person sees or
     receives, only a written rule counts, not what the code does today;
   - `(decided alone)`: none of the others.

   Before you show it, look at each point decided alone: if the person would notice it, go back to step 3 and
   ask it. Use this order:
   - **Look at this first,** a short part on its own: who gets access and who does not, which personal data
     is shown, stored, or sent out, and each high-risk item;
   - **What you decided alone,** right after it, in a part of its own, also when it is small;
   - the requirements, with the person's exact texts and examples, and what stays out;
   - the private details that you will replace in the feature document, if there are any;
   - what will be tested and where, updated from the route question, and the tasks in order;
   - any other decision, and then the new terms and the lasting decisions.

   Say what a yes does: you create a branch, and work and commit on this machine without more questions. Name
   the three reasons to stop, which the command lists under "Without interruptions". You ask again before
   publishing. Then stop and wait. A yes with a correction is a yes to the corrected version. A correction
   alone is not: update the summary and ask again.

---

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/productivity/grilling) v1.3.2 (MIT). Changes: listed in the notices.

Adapted from [mattpocock/skills](https://github.com/mattpocock/skills/tree/v1.3.2/skills/engineering/domain-modeling) v1.3.2 (MIT). Changes: listed in the notices.
