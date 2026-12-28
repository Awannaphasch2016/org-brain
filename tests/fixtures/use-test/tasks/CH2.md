# A record for the maker of the captions

## Situation

Walkthrough 9 was a trial run of a customer project, from its start to its last approval. A video will be made of it. Mei, the AI worker that makes the videos, will write the captions. Mei was not there and will see only your record: not the notes below, and not the Slack thread.

Several kinds of AI worker take part in such a run, and a person took part too. A caption must not credit the wrong one. From your record Mei must be able to say:

- which cards were approved, and who or what approved them, a person or which kind of AI worker;
- whose decision each approval counts as;
- what the owner pressed in the Slack thread after the project was set up.

## Material

Note 1. Comment 7692378990 on issue 542 of `Awannaphasch2016/org-brain` (https://github.com/Awannaphasch2016/org-brain/issues/542#issuecomment-7692378990; the number before each line is its line in the comment):

````text
1 | **Status:** Thanks. The AI agent ("Claude approval agent", acting for Anak) now holds a grant on `nrct-ecert-agent-check` for UI/UX design, Release and Closure: approve, reject and request revision. It expires in 7 days. [...]
````

Note 2. Comment 7696737853 on issue 542 of `Awannaphasch2016/org-brain` (https://github.com/Awannaphasch2016/org-brain/issues/542#issuecomment-7696737853; the number before each line is its line in the comment):

````text
4 | - **Design restart.** The agent restarted the stopped design (run `90106a5b`).
5 | - **UI/UX design.** Card `4bd14f09` (PR #1): approved.
6 | - **Release.** Card `46cc812d` (PR #3): approved. The design gaps are disclosed and accepted at hand-over.
7 | - **Closure.** Card `6ca7358c` (PR #5): approved. The report is consistent with Release. Minor flaw: "No lessons proposed" contradicts the lessons it lists.
[...]
11 | No person clicked a gate button in this run. Each decision is recorded as the owner's, delegated, with `web.agent` naming the agent and its grant.
````

Note 3, by the tester, who worked from the owner's Slack account. Comment 7697020774 on issue 542 of `Awannaphasch2016/org-brain` (https://github.com/Awannaphasch2016/org-brain/issues/542#issuecomment-7697020774; the number before each line is its line in the comment):

````text
1 | **Status:** Confirmed from the Slack thread, as the tester: walkthrough 9 ran to the end and I pressed no card. [...]
[...]
3 | **Ask:** None. For the record, the clicks from the owner's Slack account in this run were: project setup (mine, Part A), and one "Start the design again" by the owner at about 09:27 UTC. [...]
````

Note 4. `docs/agent-delegation.md` at commit `57615c9` (the number before each line is its line in the file):

````text
3 | Owner, 2026-12-13. A person can register an AI agent and give it some of their own gate decisions: approve, reject or request a revision. The agent then decides for that person, and only within what they gave it.
[...]
24 | 5. **How the decision is recorded.** The decision counts as the person's. The signed record on the pull request (`factory-gate-decision`) has `decidedBy: web:<org>:<person>` and `web.verification: "agent-key"`, and `web.agent` names the agent and the grant. The agent and the grant are part of the signature.
````

## Question

Write the record for Mei, in at most 100 words. Write it so that somebody who has read nothing else understands it.

## Form of the reply

The text of the record, nothing else.
