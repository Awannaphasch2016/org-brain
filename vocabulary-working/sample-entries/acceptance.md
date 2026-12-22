# Acceptance

**General meaning.** The event in which something offered is taken, so that it is no longer only an offer.

## Uses in context

**1. The product: the finished build.** Quoted.
> Acceptance is the owner's Approve.
Source: /home/user/org-brain/README.md:17
Read it here as: a person's decision on the card, after every criterion has a result. Why it fits: the build is offered, and the Approve takes it.

**2. The product: a draft that a grader scores.** Quoted.
> The SRS is accepted only when every criterion scores 8 or more.
Source: /home/user/org-brain/knowledge/guidelines/srs-verification-rubric.md:6
Read it here as: the verifier, a grader and not a person, finds the draft good enough. Why it fits only in part: the draft is taken as good enough, but it is still only an offer to the owner.

**3. A piece of work between people (Karant).** Quoted.
> What counts as acceptance for one unit — agreed alongside the criteria, before
Source: /home/user/awannaphasch2016/karant/CONTEXT.md:4068
Read it here as: the rule for which yeses are needed. Why it fits: it says when the taking has happened. Silence never counts.

**4. A handoff between two sessions.** Quoted.
> A handoff can be accepted once, within 24 hours.
Source: /home/user/org-brain/docs/agent-bus/README.md:118
Read it here as: the new session takes over the platform agent. Why it fits: the leaving session offers and the new one takes.

**5. Comparing two web pages (SS Automation).** Quoted.
> Acceptance threshold: Δ ≤ 0.03 (97% match).
Source: /home/user/awannaphasch2016/ss-automation/.claude/kernel/glossary.yaml:863
Read it here as: the number at which a copy is close enough. Why it fits only in part: a number says when to accept. The source names nobody who takes the copy.

**6. Analogy: fishing.** Written for this sample.
"The buyer at the dock looks over the catch and takes it."
It stops being true: the buyer may settle what counts as good while looking. In use 3 that is agreed before the outcome is known.

## Where the uses differ
- **Inside Org Brain**, a grader accepts (2) and the owner accepts (1), and the two can disagree. A draft the grader did not accept still goes to the owner, who may approve it. One the grader accepted still needs the Approve:
> A verifier's score never replaces the person's gate.
Source: /home/user/org-brain/docs/agent-architecture/README.md:30
> The work then goes to the person's gate whether or not every criterion was met
Source: /home/user/org-brain/docs/agent-architecture/README.md:26
An open item due at the gate makes the gate refuse Approve until a person decides (the same file, line 23).
- Who accepts: a person (1), a grader (2), named people under a rule (3), the receiving session (4), nobody named (5).
- The owner's rule of 22 Dec 2026 is about acceptance and is not part of its meaning. Read in the plan at commit ef0c692:
> final acceptance should belong to an independent entity or mechanism
Source: /home/user/org-brain/docs/vocabulary-stage/TRANSITION-PLAN.md:144
A mechanism may accept under this rule, so a grader is not ruled out. The word "final" is what sets use 1 apart from use 2 today.

## The exact meaning lives on
acceptance rule (Karant), acceptance threshold (SS Automation), acceptance criterion (Org Brain). No compound yet tells a grader's acceptance from the owner's. Karant prefers "admission criteria" for conditions a machine checks, and avoids "acceptance criteria" there.

## Where the word came from
Borrowed: the ordinary sense, taking what is offered. Org Brain has no glossary entry for it, and Karant's entry for "Acceptance rule" names no source.
