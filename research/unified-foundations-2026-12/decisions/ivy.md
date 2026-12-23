<!-- vocab-lint: ignore-file (research notes that quote reading sheets) -->

# Ivy on the three decisions of phase 2 (24 Dec 2026, from 00:47 ICT)

Written apart from Zoe and Hugo, before reading either; sealed before publishing. I read `phase1/README.md` whole, and the eight settled sheets in part: the claims sections and the "competing positions" of `r2-choice-and-value`, `r2-origin-of-questions-and-goals`, `r2-liberty-consent-first-person`, `r2-acts-and-authority` and `r3-speaks-for-and-rule-withdrawal`. The other three I did not open. As the README says, a sheet reports a source correctly; it does not establish a fact. My role is to verify, so for each answer I say:
- what could be **proved** (over every behaviour);
- what only **checked** (by code, on a record);
- what only **measured** (against cases with verdicts);
- **what nothing could ever settle.**

## D-A. What the foundations are for

**My answer: the work an organisation records.** The foundations are to be adequate, and verified, for that. Reasoning about anything outside the record, including the people the organisation deals with, enters only as a judged step under a contract. "Reasoning in general" is not claimed.

**Reason.** Everything we could prove or check on the stress test rested on what an organisation supplies and the sofa lacked:
- goals written down by someone with standing;
- authority that is recorded;
- cases with known verdicts;
- asking that costs little.

Take those away and every result moved to External (the audits, and the control arm, whose readers reached the same three results with no foundations at all). A foundation that claims reasoning in general takes on a claim that nothing could settle: that its readings of ordinary words capture what people mean. The sheet on the origin of goals reports the field itself treating the source of hypotheses and goals as given by a designer (K14: "Typically, the initial goals are set by the agent designer").

**What it costs.** The boundary is not clean. An organisation's work is full of people outside it: a client's terms of reference, a customer's "the export is slow", a person in a Slack thread. Each reading of them stays a judged step, so the phase agents' central work is measured, never proved. The owner's wider ambition ("from metaphysics to executable semantics") is narrowed, and that narrowing is his to accept or refuse.

**What would show it wrong.** A step the organisation cannot do without, whose judged reading cannot be put under contract, because cases with verdicts cannot be obtained at any cost. Then "measured" is empty for it, and the organisation-only foundation fails at its own centre. Reading a client's terms of reference is the place to test this first.

**Smallest addition.**
- **The record:** a `domain` field on every signature, `recorded | outside`.
- **The rule:** a content about a party or state marked `outside` must have support `calibrated judgment`, and a maker other than that party.
- **The check it buys:** no content about an outside party can pass as observed or proved. That is the stress test's central error, made a type error.

**Proved, checked, measured, unsettleable.**
- **Proved:** properties of modules over recorded state, such as the gate's.
- **Checked:** records and authority lookups.
- **Measured:** every reading of an outside party.
- **Unsettleable:** nothing, under this answer. Under the alternative, "this reading is what she meant" in general.

## D-B. Whether the foundations say how a party wants, weighs and chooses

**My answer: no rule of choice in the foundations. What they must say is what a CHOICE RECORD contains, so that any choice can be checked against the rule it declares.** This is the sheet's fourth option ("No rule in the foundation: record which rule each choice used", `r2-choice-and-value`, competing positions 1), held for a verifier's reason.

**Reason.**
1. **Every rule of choice reported has a known failure.**
   - Expected utility needs numbers that a ranking cannot supply (C1).
   - The cautious rule is "arguably much too cautious" (C7), and in two grades it is exactly maximin (C8), the rule all four of us borrowed.
   - Good-enough needs a declared level (C3).

   To put one of them into the foundations is to make a contested normative claim an axiom.
2. **Whether a choice was right is never provable, and is measurable only against the verdicts of whoever owns the values.** Values are not comparable between persons without further assumptions (C14); "whose good" and "judged by whom" must be kept apart (competing positions 7).
3. **D9 showed the limit inside our own method.** It rules out sitting still only by assuming he will not sit still.

What CAN be verified is whether a choice follows the rule it names, on the inputs it records. That is the part I would put in the foundations.

**What it costs.**
- The foundations alone settle no tie and derive no response. The sofa stays unsolved by them, and honestly so.
- The organisation must say, for each kind of choice, which rule it uses and who owns the values. That is work, and it is normative work: the owner's.

**What would show it wrong.**
- **Inputs are not there when choices are made.** If a phase agent's choices are made inside prose, so that options, the rule and the values cannot be recorded when the choice is made, then a choice record cannot be filled in and nothing can be checked.
- **Every record names the same rule.** If, over many records, one rule is named every time, it is foundational in fact and should be stated as such.

**Smallest addition.**
- **The record:** a `choice` record holding:
  - its options (the answers of a question, each with `leads_to`);
  - the rule, named from a declared list;
  - the inputs the rule takes (an outcome table, and a likelihood if the rule uses one), with `rests_on` the cases behind them;
  - the value owner (a party);
  - the option chosen.
- **The checks it buys:**
  - the option chosen is what the named rule returns on the recorded inputs (code);
  - the value owner has authority over those values (lookup);
  - doing nothing is one of the options, with its own row in the table (Hugo's D9 result).

**Proved, checked, measured, unsettleable.**
- **Proved:** a property that holds whatever is chosen (the envelope).
- **Checked:** that a choice followed its declared rule.
- **Measured:** whether the rule's choices were good, by the value owner's verdicts on cases.
- **Unsettleable:** if a rule of choice is put into the foundations, "this is the right rule". Under my answer that claim is never made.

## D-C. Where authority comes from, and what a party may do without a grant

**My answer: several kinds of source in what is recognised, one root for what is recorded.** Every authority record names its source, of one of three kinds:
1. **a grant:** a chain of "speaks for" back to a recorded holder;
2. **an own domain:** a scope of a party's own states, declared for each kind of party in the signature;
3. **an agreement:** two records, a grant and its acceptance.

The owner's declarations of which domains exist are themselves records, so the organisation has one root for its records, and several sources in their content.

**Without a grant**, a party may do what no recorded duty forbids within its own domain: Hohfeld's privilege, "A has a privilege to φ if and only if A has no duty not to φ", which "names no giver" (`r2-liberty-consent-first-person`, K1).

On another party's domain the default is different. A permission not recorded is `unknown`, and `unknown` counts as no for an act on that party. That is the outside reader's proposal 6. It also answers the auditor's charge that our form had "no notion of plain liberty".

**Reason.**
- **Decidability is the verifier's case for one root of records.** "Is this act authorised?" is decidable by proof only where authority runs by a recorded chain. Lampson's logic yields a proof for every grant (`r3-speaks-for…`, C5).
- **Own domains must be declared.** Undeclared, "this is within her own domain" is exactly the claim the sheet reports as unexplained: autonomy-as-domain "cannot explain why some actions fall inside the domain and others do not" (`r2-liberty…`, K13). Declaring the domains for each kind turns that claim into a lookup.
- **Withdrawal already fits.** Our result that revoking works forwards matches the reported versioned view of rule change: a backdated change does not alter the old version's past (`r3-speaks-for…`, C16). Lampson keeps time out of his logic (C6). So time and withdrawal must be ours, through supersession, as they already are.

**What it costs.**
- The owner must declare the domains: what a person's own scope is; what a phase agent's is; what a customer's is.
- Hart's practice and Searle's collective acceptance are not sources here (`r2-acts-and-authority`, C4). Authority that people act on but nobody recorded is invisible to the foundations, by design.

**What would show it wrong.**
- **No rule between sources.** Two sources conflict (her own domain against an organisation's rule, as when a client wants something the project's rules forbid), and no rule between them can be declared without settling a question of value. That would put D-C back into D-B.
- **Unrecorded authority the platform needs.** The platform depends on authority that exists only in practice. If gates are routinely decided by people acting on understandings nobody recorded, the records misstate who decides.

**Smallest addition.**
- **The record:** a `source` field on every authority record, `grant(chain) | own_domain(kind) | agreement(grant, acceptance)`. A `domains` section in the signature, mapping each party kind to the state it owns.
- **The rule:** for each act, permission is decided in this order:
  1. a recorded duty forbids;
  2. a recorded source allows;
  3. own domain with no duty: allowed (privilege);
  4. another's domain with nothing recorded: `unknown`, treated as no.
- **The check it buys:** every guard's `allowed(...)` resolves to one of these four by code, with the chain or the domain named. A guard that resolves to none is refused as ill formed.

**Proved, checked, measured, unsettleable.**
- **Proved:** that a grant chain exists (a speaks-for proof).
- **Checked:** domain membership, and the order above.
- **Measured:** nothing. Authority is not a matter of degree here.
- **Unsettleable,** and to be said in the book as such: whether a party's consent was valid (informed, voluntary, capable). The sheet reports that even "valid" is defined differently by field (K8), and disputed for refusals (K10). The foundations can record that consent was given, by whom, and under what description. They cannot settle that it was valid. That stays a judgment and is marked as one.

## Where I expect to disagree

- **With a "general reasoning" answer to D-A:** it buys an ambition at the price of claims no case can settle.
- **With any answer to D-B that puts a rule of choice into the foundations:** I would rather the foundations check choices than make them.
- **With "one root" for D-C, if it means every authority descends from the owner in content:** a person's say over her own body does not descend from anyone's grant, and pretending it does is the stretch the auditors caught.
