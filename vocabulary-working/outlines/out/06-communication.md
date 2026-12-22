# 6. Signal and protocol

- Poles: signal | protocol
- Question: How does word get from one party to another so that it is taken as it was meant, and how do the two stay in step afterwards?
- Opening quote: "a protocol that says nothing about a question does not decline it — it invites an agent to invent an answer" | karant/.claude/skills/palad/SKILL.md:149
- After reading: A reader can take any message, form or exchange between people and AI agents and say what it must carry, what each part of its form is for, and what evidence shows that it arrived, was attended to and was understood.
- Uses words from: 0, 1, 2, 3, 4, 5
- Parts: I One telling (6.1 to 6.3) · II How it travels (6.4 to 6.13) · III The agreement (6.14 to 6.17) · IV The forms in use (6.18 to 6.27) · V What a message cannot do (6.28 to 6.29)

## Sections

### 6.1 The receiver has only the message
- Asks: Why must a message be understandable by someone who saw nothing that came before it?
- Situation: A phase agent passes part of its work to a subagent and writes "fix it the way we discussed". The subagent saw none of the discussion and guesses; later the owner gets a reply saying "the earlier issue is fixed" and cannot tell which issue.
- Structure: The sender writes out of everything it has seen; the receiver reads with only what arrives. So whatever must be understood, weighed or noticed travels inside the message: every term is explained, a source is given itself and not retold, a link adds and never replaces, and a warning that must be seen is put into every result, because advice placed anywhere else can be skipped.
- Arrives at: message (new; from Org Brain)
- Ideas: b06-137, b06-064, b06-071
- Gaps: none
- Sources: org-brain/.claude/skills/self-contained-message/SKILL.md:8-18; org-brain/harness/instructions/karant-team.md:11; karant/docs/record/harness-tips.md:135; karant/mcp/README.md:266
- Analogy: none
- State: part: carried as an instruction, the skill `harness/skills/self-contained-message/` that the `phase-agent` profile gives every phase agent (`harness/profiles.mjs`) and `.claude/skills/self-contained-message/SKILL.md` for platform agents (terms explained, sources linked, links add and never replace); a warning put into every result is built for one case, the `notice` of a key about to expire in every `ob` answer (`lib/key-expiry.mjs`, CD-076); nothing checks a message, and the skill covers messages to people only.
- Links: 6.3, 6.19, 6.26; 0.20 (self-contained: the same rule for all writing); 0.1 (semantic coupling); 0.4 (dictionary)
- Leans on: term (0.3); link (0.7); given (0.16); phase agent (7.7)

### 6.2 What is known in one conversation stays there
- Asks: Why does something agreed in one conversation not bind, or even reach, anyone outside it?
- Situation: Two people agree in their own conversation that a deadline moves to tomorrow. An AI agent working with one of them in another conversation goes on working to the old date, until that person carries the change across.
- Structure: What parties have said to each other is known between exactly those parties. It reaches anyone else only by an act: a message carried across, or a line added to the record, which is the one place shared by everyone allowed to read it (the sources call what the parties share their common ground, after Herbert Clark, "Using Language", 1996, with the roles of ratified participant, addressee and bystander from Erving Goffman, "Footing", 1979). So a fact known in one conversation and absent from the record is absent everywhere else; a thread opened for one task ends with that task; and text written with two customers' material in view cannot be separated afterwards.
- Arrives at: none (said in plain words)
- Ideas: b06-053, b06-072
- Gaps: B11
- Sources: karant/CONTEXT.md:1838-1863; karant/CONTEXT.md:4084-4087; karant/docs/record/gaps.jsonl:350; karant/skills/karant-review/SKILL.md:76
- Analogy: "A fact known in one ground and absent from the record is absent from every other ground — claiming otherwise is [[Confabulation]] about who was in the room." | karant/CONTEXT.md:1855-1857
- State: part: that everything done is kept on record is built; no rule of Org Brain says that what is known in one conversation is private until someone carries it across, and none names the act that carries it
- Links: 6.1, 6.28, 6.29; 0.20 (self-contained); 1.1 (record); 2.9 (confabulation)
- Leans on: record (1.1); person (1.12); fact (2.3); reach (2.10); role (3.4); message (6.1)

### 6.3 A message is finished only for a named receiver, in a form that receiver can use
- Asks: When is a message, or a piece of work handed over, finished?
- Situation: On 3 September 2026 material prepared for a team was shown to them after only the person in between had looked at it. The team asked where the document was and why the scope was hard to check, and the demonstration failed although the work existed.
- Structure: A message is finished for one named receiver, in the form that receiver can use. So the sender settles first who it goes to and what must come back, agrees the form with them, checks one step past the one it hands to, and sends a deliverable only against a request its recipient made. A reader that is a model is a recipient too, and is given numbers already turned into worded meaning.
- Arrives at: none (links to message, 6.1)
- Ideas: b06-014, b06-015, b06-042, b06-043, b06-054, b06-065, b06-090, b06-105
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:246; karant/docs/record/gaps.jsonl:265; karant/docs/record/gaps.jsonl:552; karant/.claude/skills/to-questionnaire/SKILL.md:9
- Analogy: "Say which room the deck may leave." | karant/.claude/skills/gamma/SKILL.md:43
- State: part: writing for one named reader is built (the self-contained message check); the check one step further and a form kept for each reader are not
- Links: 6.1, 6.10, 6.26; 4.1 (request); 4.20 (done); 7.8 (deliverable); 11.23 and 16.7 (the same one speaks to every reader, gap G5)
- Leans on: given (0.16); person (1.12); scope (2.2); check (2.8); request (4.1); message (6.1); step (7.7); deliverable (7.8)

### 6.4 What happened is not the line that says it happened
- Asks: What is an event, and why is the list of its kinds closed?
- Situation: An AI agent reads a file a thousand times in a session and nothing is written. Then a message arrives by a way nobody had listed, and the writer is tempted to file it under the nearest listed kind, after which every later reader would count it as that kind.
- Structure: Most of what happens is never written. An event is a record that something of a declared kind happened, with its context. One writer keeps the list of kinds, and readers work from the kept lines, never from the place the thing came through. Because readers add events up into the story of what went on, a new kind of event is a decision and not one more line.
- Arrives at: none (links to event, 1.2)
- Ideas: b06-037, b06-112
- Gaps: S6, B4, W6
- Sources: karant/CONTEXT.md:3055-3082; karant/docs/record/events.jsonl:1; org-brain/docs/agent-bus/README.md:13; ss-automation/docs/guides/logging-discipline.md:3
- Analogy: "An event is a *budgeted* vocabulary, not a log line" | karant/CONTEXT.md:3063
- State: part: the bus keeps every event as a row that is never changed; its kind is free text with no closed list, so a bus event is not yet an event in this sense
- Links: 1.2 (event, defined there); 1.1 (record); 1.16 (statement); 6.5, 6.12, 6.15
- Leans on: record (1.1); event (1.2); decision (3.7); session (5.8); message (6.1); context (11.4)

### 6.5 Not everything that happens is published
- Asks: Which events leave the part that raised them, and how does an event that left not come back as new work?
- Situation: Two systems are kept in step: a change in the tracker updates the repository, the update in the repository changes the tracker, and the two feed each other without end. Separately, a subscriber is woken at every inner step of a job when it only cared that the job ended.
- Structure: An event that stays inside the part that raised it and an event published across a boundary are two kinds, and the cut is what keeps the stream small: decisions and completions cross, inner steps do not. An event that crosses carries a mark of where it came from, and the trigger runs one way and checks before it acts, so no party receives its own event as work.
- Arrives at: integration event (new; from Karant; borrowed from domain-driven design, where its opposite is the domain event)
- Ideas: b06-184
- Gaps: S6
- Sources: karant/CONTEXT.md:1353-1366; ss-automation/.claude/research/2026-01-22-linear-github-claude-pipeline.md:344; ss-automation/docs/guides/linear-github-claude-pipeline-setup.md:129; org-brain/docs/agent-bus/README.md:26
- Analogy: none
- State: part: a platform agent's marker keeps its own posts from coming back to it as work (built); no event of ours says whether it crosses a boundary or stays inside (planned)
- Links: 6.4, 6.9; 1.2 (event); 5.5 (boundary)
- Leans on: event (1.2); check (2.8); decision (3.7); run (4.7); boundary (5.5); step (7.7)

### 6.6 A channel is three things, and each can fail alone
- Asks: What has to be in place before it is true that word can reach us, or leave us, by some way?
- Situation: A shared folder is set up so that a customer's staff can send files. Files arrive and nobody is told; and when someone does look, nothing shows which person put a file there, because being able to reach the folder says nothing about who used it.
- Structure: A channel is three things. A watch, so that what comes in is noticed. A check of who is speaking and who may send (the source's word is authorizer), so that what comes in has an author and nothing goes outward without a say-so for that sending, because what is done in public cannot be withdrawn the way a draft can. An adapter to the tool that carries, so that the tool can be replaced. A way with only the third is plumbing. A conversation belongs to the person and may pass over several channels; and a command line is a deliberately narrow channel for an AI agent, because it is predictable and describes itself.
- Arrives at: channel (new; from Karant)
- Ideas: b06-046, b06-047, b06-048, b06-067, b06-192, b02-323
- Gaps: none
- Sources: karant/docs/record/gaps.jsonl:302; karant/docs/record/subscriptions.jsonl:19; karant/docs/record/gaps.jsonl:368; ss-automation/docs/cli.md:604
- Analogy: "A footprint is not a draft." | karant/docs/record/recon-computer-use-2026-0904.md:396
- State: part: Org Brain records the channel an act came through and has one command line for all talk between platform agents; no rule says what a channel is made of, and whether permission is kept or worked out at the moment of use is still open (gap E1)
- Links: 6.7, 6.8; 1.14 (the ways one is recognised); 3.2 (authority); 3.12 (consent)
- Leans on: person (1.12); check (2.8); reach (2.10); done (4.20); watch (6.7)

### 6.7 A channel nobody watches tells nobody
- Asks: What does it mean to say that a channel is watched?
- Situation: A customer's reply sat unanswered for eleven hours. The way in worked and the message had arrived; watching for it lived only in one AI agent's memory of having meant to look.
- Structure: A watch is a standing observation of one source that remembers what it last saw, passes on only what changed to those who asked for it, and moves its mark forward. It comes with a written list of reasons to act (a message arrived; one has aged unanswered; a promise falls due; the silence is longer than the thread's rhythm), and whatever is made that carries an intention names its watcher when it is made, or says aloud that there is none. A claim to be watching sits on four rungs, each claiming only what was shown: unwatched; catalogued (the reasons are named, nothing is looking); watched (something live looks, at a stated grain); attested (the looking itself was tested by making it fail).
- Arrives at: watch (narrowed; from Karant; borrowed from the watch of etcd and Kubernetes, with the event, condition, action rule of active databases)
- Ideas: b06-022, b06-044, b06-045
- Gaps: S6, W7
- Sources: karant/CONTEXT.md:433-447; karant/CONTEXT.md:3670-3690; karant/docs/agents/cadences/funnel-sweep.md:38; karant/docs/record/gaps.jsonl:279
- Analogy: "watching lived in agent memory, and memory is not a queue" | karant/docs/record/gaps.jsonl:370
- State: part: a platform agent's session keeps one watch on its queue, and the bus decides from heartbeats whether it is listening (built); the written list of reasons and the four rungs are not
- Links: 6.6, 6.12; 2.12 (control); 5.19 (heartbeat); 12.14 (planted breach, gap D2); 13.9 (sign of life)
- Leans on: claim (2.1); observation (2.4); message (6.1); channel (6.6); memory (11.5)

### 6.8 The carrier can be swapped; what it carries is settled first
- Asks: Why does putting a better carrier between two parties not make them understand each other?
- Situation: A team builds the layer that routes notices of a change before settling what a change is and what a notice of one must say. Three pieces of work on carrying notices are open and none can be finished, because nothing has been agreed that could be carried.
- Structure: Two parties can depend on each other in four ways that a carrier can loosen: knowing each other's address, being present at the same moment, one waiting on the other, and agreeing on the shape of a message. It loosens nothing of a fifth: the receiver still has to understand what the sender meant. So content is settled before the carrying; what an exchange asks for is described once, apart from any channel, and each channel adds only its own presentation; reaching a person and saying something to them are judged apart; every way in ends by adding one event of one shape to the record, and readers read the record, never the channel; an outside chat tool is a carrier and never the place of record (text may pass through it, nothing lives in it); a copy sent to another system never becomes the truth; between independent sessions the carrier takes plain text only and any form is our own; and a letter posted on an issue is one way of sending a message, not a channel of its own. The sources' word for the carrier is transport.
- Arrives at: none (links to channel, 6.6)
- Ideas: b06-036, b06-041, b06-157, b06-166, b06-169, b06-174, b05-020, b05-106
- Gaps: A20
- Sources: karant/CONTEXT.md:1329-1351; karant/docs/record/gaps.jsonl:431; org-brain/knowledge/decisions/CD-043.md:27; org-brain/knowledge/decisions/CD-079.md:17
- Analogy: "Transit-through (like Slack message text) is allowed; *residence* is not." | karant/docs/record/telegram-recon-2026-0906.md:42
- State: part: what a workflow definition asks for at the start is described once, apart from any channel, and the chat cards are one presentation of it (decision CD-043); one command line carries all talk between platform agents and a letter is one way of sending a message (decision CD-079, recorded as proposed); that every way in ends in one event of one shape is not built
- Links: 6.6, 6.14, 6.16; 0.1 (semantic coupling, defined there; this section repeats it for messages, gap A20); 1.1 (record); 1.2 (event); 5.5 (boundary); 5.6 (seam)
- Leans on: address (0.9); record (1.1); event (1.2); person (1.12); truth (2.20); ask (4.12); session (5.8); message (6.1); channel (6.6); carrier (12.2); route (15.1)

### 6.9 Where a message lands is decided by the side that receives it
- Asks: Who decides where a message goes: the one who sends it or the one who receives it?
- Situation: A chat program answers every message in the thread where it arrived. That is right often enough that nobody notices it was never decided; then a notice that belonged with the open decisions lands in a side thread and is not seen.
- Structure: There are two lists with two owners. The sender says what a message is about and what kinds of thing it can raise; the receiving side says where each kind lands. On the bus these are the tag and the subscription: a tag says what an event is about and never who is involved, a subscription ties a platform agent to a tag, and a message sent to a name needs neither. Every arrival gets a place and a stated result, and an act taken without asking still leaves its trace in one known place.
- Arrives at: subscription (new; from Org Brain; borrowed from publish and subscribe systems)
- Ideas: b06-017, b06-018, b06-019, b06-051
- Gaps: S6
- Sources: karant/docs/agents/routing-tables.md:21-24; karant/docs/agents/routing-tables.md:84-96; org-brain/docs/agent-bus/README.md:90-102; karant/docs/record/gaps.jsonl:558
- Analogy: "Placement is a desk rule; raising is a unit's." | karant/docs/agents/routing-tables.md:24
- State: part: tags, subscriptions and sending to a name are built on the bus; a stated result for every arrival is not
- Links: 6.4, 6.6, 6.12, 6.18; 1.2 (event)
- Leans on: event (1.2); decision (3.7); platform agent (5.8); message (6.1); arrival (6.10)

### 6.10 A message sent has not yet arrived
- Asks: What evidence shows that a message arrived, and that what it asked for began?
- Situation: On 6 December 2026 a gate card had one section of 4,076 characters where the chat tool allows 3,000. The tool refused the whole message, nothing read its answer, and the thread said "decide on the card above" with no card there.
- Structure: Three successes are three different facts with different evidence: the carrier took the message; the work it asked for started; the work finished. A message counts as arrived only when the channel says so; the carrier's "ok" says nothing about the job; a sender that fires a request and does not look again has no evidence that anything began; and for a message to a person the only evidence that counts is that person receiving it. A failure that another try can mend gets one more try, and a failure that stays is said in plain words where the person is looking.
- Arrives at: arrival (new; coined, because Book 7 keeps "delivery" at 7.12 for the accepted build handed over; Org Brain's lesson L-111 says "delivered" and "posted")
- Ideas: b06-111, b06-154, b06-178, b06-180
- Gaps: none
- Sources: org-brain/knowledge/lessons/L-111.md:11-18; ss-automation/.claude/bug-hunts/2026-01-05-precompute-workflow-checkworkersuccess-failure.md:432; ss-automation/.claude/bug-hunts/2026-01-02-generate-pdf-true-not-executing.md:89; ss-automation/docs/guides/external-service-credential-isolation.md:96
- Analogy: none
- State: part: built for gate cards (`lib/card-delivery.mjs`, L-111: a card counts as posted only when Slack accepted it, a failure that another attempt can mend gets one more, and a failure that stays is said in the thread; tests "a temporary failure: the thread is told attempt 2 of 2 follows, and the card waits on the pull request" and "two failed attempts end in the failure message, and no third attempt", `tests/card-delivery.test.mjs`) and for a revision sent to a phase agent ("the phase watch re-sends a recorded revision that never reached its agent, once", `tests/revision-delivery.test.mjs`); the three separate successes (taken, started, finished) are not held for every message the platform sends.
- Links: 6.6, 6.11; 2.7 (evidence); 4.20 (done); 7.12 (delivery, a different thing)
- Leans on: person (1.12); fact (2.3); evidence (2.7); gate (3.16); request (4.1); message (6.1); channel (6.6); carrier (12.2)

### 6.11 Arrived is not attended, and attended is not understood
- Asks: How is it known that a person or an AI agent took a message in?
- Situation: An alarm worked: it noticed a real silence and sent its warning. The warning then sat unread in an inbox for thirteen hours.
- Structure: A message to someone has three states, and the third is the receiver's own act: sent; brought to their attention; acknowledged by them. Understanding is shown by saying the thing back in one's own words: the bus refuses a restatement shorter than forty characters, and a replacement session takes a platform agent over only after restating the task. Silence is none of the three: in some company a quiet reader is still reading, and asking them for a correction costs them less than asking for a draft.
- Arrives at: acknowledgement (new; from Org Brain; the three states are Karant's)
- Ideas: b06-056, b06-136, b06-165, b06-167
- Gaps: none
- Sources: karant/docs/record/recon-cross-session-comms-2026-0904.md:10-11; karant/docs/record/soak-trials.jsonl:4; org-brain/docs/agent-bus/README.md:111; org-brain/docs/agent-bus/README.md:292
- Analogy: none
- State: part: acknowledgement in one's own words is built on the bus (for announcements and for the takeover in a handoff); nothing of ours tells "reached the inbox" from "reached attention"
- Links: 6.10, 6.21, 6.26; 10.5 (attention); 13.18 (successor)
- Leans on: person (1.12); session (5.8); platform agent (5.8); message (6.1); reading (8.1); cost (10.3)

### 6.12 A receiver is woken for work, not for news
- Asks: Of everything that happens, what should reach someone, and what should wake them?
- Situation: A failure is written to the log at the level that is kept but raises no alert. It is there for anyone who looks, nobody looks, and the level it was written at decided that nobody ever would.
- Structure: Three layers are named apart: the sources that are watched and the events they give; the rules that fold events into signals, each rule saying who is told when which event appears; and the places where a signal is shown. A signal that asks for work wakes its receiver, and news waits for the receiver's next turn; whoever waits for an answer is woken by it and does not keep asking; and a message's weight (does a decision hang on it, is it urgent, is this reader the one who acts, is it new) is scored, and the score picks its look and whether it notifies.
- Arrives at: signal (new; from Karant, where the owner's own phrase is "signal layer"; the tradition is event sourcing, in which every view is a fold over the log)
- Ideas: b06-030, b06-134, b06-143, b06-189
- Gaps: S6
- Sources: karant/CONTEXT.md:2665-2683; org-brain/docs/agent-bus/README.md:300-308; org-brain/docs/slack-message-style.md:62-79; ss-automation/.claude/validations/2026-01-03-logging-principles-status.md:40
- Analogy: "A session's doorbell (`agentctl watch`) sends a heartbeat on an interval." | org-brain/docs/agent-bus/README.md:210
- State: part: built on the bus (work wakes, updates wait, the report on a request counts as work) and in the signal score, which today decides only where a chapter begins; the three layers are named nowhere in Org Brain, and the bus and the platform's records are two stores
- Links: 6.4, 6.7, 6.9, 6.13; 1.2 (event); 1.4 (projection); 10.5 (attention)
- Leans on: level (0.19); event (1.2); reach (2.10); decision (3.7); rule (3.18); ask (4.12); message (6.1); score (8.11)

### 6.13 Each thing is shown in one place, in one way
- Asks: How should what is told be laid out so that the reader can take it in and decide?
- Situation: A reviewer must decide from a card. The card answers none of their questions without leaving the chat, the page behind it runs past what they can keep in view, and the same colour means "urgent" on one page and "finished" on the next.
- Structure: A thing is shown to one reader in a place made for one kind of thing (Karant's word for such a place is decision surface). What is shown there is worked out from what is kept, rebuilt whole each time and never patched. The kind of place is fixed by four things: the question it serves, the kind of evidence that reads best, what counts as a reply, and how often it is read; the medium is chosen afterwards by where the reader is. In it each concept has one place; each mark has one meaning, declared before it is used; each means of emphasis has one job; a figure that moves brings its colours and sizes with it; the kind of claim chooses the kind of diagram; the first level fits what the reader can keep in view, with detail one step away; and a link is named for what the reader wants to do.
- Arrives at: none (links to projection, 1.4)
- Ideas: b06-009, b06-010, b06-012, b06-058, b06-059, b06-060, b06-142, b06-144, b06-155
- Gaps: S6
- Sources: karant/CONTEXT.md:870-890; karant/.claude/skills/explain-visually/SKILL.md:95-149; org-brain/docs/slack-message-style.md:83-90; org-brain/knowledge/lessons/L-112.md:11-21
- Analogy: "The thread should read like a high-end book, where the reader knows without thinking when a chapter begins, when a decision is needed, and when something is only a note." | org-brain/docs/slack-message-style.md:60
- State: part: built for the chat thread (one job for each means of emphasis, chapter headings, the gate card as the first page of a review); a table of marks declared before use, and one answer to "what waits on this person" wherever it is shown (gap S4), are not
- Links: 6.12, 6.24, 6.26, 6.27; 0.3 (one word, one meaning; here one mark, one meaning); 1.4 (projection); 1.5 (nothing is concluded from a projection, gap D1); 7.14 (brand: a page must mean the same for every organization)
- Leans on: concept (0.2); link (0.7); level (0.19); claim (2.1); evidence (2.7); decision (3.7); run (4.7); step (7.7)

### 6.14 A protocol is a list of statements, each true or false of a message
- Asks: What is a protocol, where do its rules come from, and what does it owe on the questions it leaves out?
- Situation: A written procedure for work is silent on who is working on which piece. Two AI agents each fill the silence with their own answer, both reasonable, and they collide. Elsewhere a host system lets guests post only the kinds of event it knows, so a guest cannot say "an approval is pending": it can only cause the host to say it.
- Structure: A protocol is what the parties agreed before any message: a list of statements, each of which is true or false of a given message or exchange, so that anyone can check a message against it (the seven checks of a self-contained message; "a card counts as posted only when the chat tool accepted it"). Each statement is there for a reason, most often a dated case in which its absence cost something, and the list is refined the same way: a statement is added when a case forces it, and an option nobody has used is not written. A protocol also says which questions it leaves out and where each is answered, who may say which kind of thing, and, at first contact, which version each side speaks and what it supports.
- Arrives at: protocol (new; from Karant and SS Automation; borrowed from data communication)
- Ideas: b06-001, b06-034, b06-196
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:145-150; karant/docs/agents/changework.md:5-20; karant/docs/record/event-model-diff-2026-0902.md:54; org-brain/knowledge/decisions/CD-032.md:13-19
- Analogy: none
- State: part: Org Brain's rules are kept as decision records and lessons that each carry the dated case behind them, and its checklists are pass or fail; no rule asks a protocol to name what it leaves out, and nothing exchanges versions at first contact
- Links: 6.15, 6.16, 6.17; 2.8 (check); 3.18 (rule); 3.19 (standard); 3.20 (promote, gap E6); 4.4 (contract); 14.29 (nothing is built ahead of need)
- Leans on: given (0.16); event (1.2); statement (1.16); check (2.8); approval (3.11); rule (3.18); message (6.1); cost (10.3)

### 6.15 A form has a fixed number of slots, and each is there for a reason
- Asks: What happens when someone wants to say something the form has no place for?
- Situation: On 16 September 2026 the person who designed a set of decision cards could not give his own answer through one of them: the card offered fixed choices and no place to write another.
- Structure: A form is a closed list of slots, and each slot is kept because of something a receiver must be able to do with it. A new thing to say is first tried against the slots there are, and most fit: twenty-nine points at which a person decides collapse into six kinds of question, and five ways for AI agents to coordinate are settings of one request. What truly cannot be said is written down as a gap with its case and is never pushed into the nearest slot; adding a slot or a value is a decision; choices that only make sense together get one form, not a string of single questions; and the list of gaps is the plan for what the form becomes.
- Arrives at: none (said in plain words)
- Ideas: b06-027, b06-029, b06-038
- Gaps: none
- Sources: karant/docs/record/card-types.md:6-9; karant/docs/record/card-types.md:22-39; karant/docs/agents/routing-tables.md:28-43; karant/docs/record/events.jsonl:23
- Analogy: "widening the closed set is a decision (Event entry), flagged not shoehorned" | karant/docs/record/events.jsonl:23
- State: part: closed lists that include "unknown" are built for status words; the bus's event kind is free text, and Org Brain keeps no list of what its forms cannot yet say
- Links: 6.14, 6.18, 6.24; 1.2 (a closed list of types, widened only by a decision); 1.9 (status); 1.10 (unknown); 11.11 (the parts of a step of reasoning, a different thing)
- Leans on: person (1.12); decision (3.7); request (4.1); setting (5.11); value (10.1)

### 6.16 A protocol names no tool
- Asks: How can the tools that carry out a protocol be changed without rewriting the protocol?
- Situation: The steps of a procedure are written with the name of the program that does each. The program is replaced, every step must be rewritten, and in the rewriting two steps quietly lose the check the old program used to make.
- Structure: The protocol's files name steps only, and one binding maps each step to what carries it out. The binding owes five things, each for a reason. It speaks about every step: a step is mapped, marked as a person's, or written as unbound, so that a deliberate gap can be told from a forgotten one. What it names exists. Each mapping says what the tool needs on entry and what evidence it must give back, because a bare tool name tells a replacement nothing. A step that is a person's stays a person's. And everything it names can be called by the one doing the work. Replacing the tools then means covering those entries and returns, not matching names, and any runtime may take part if its messages carry the right declaration.
- Arrives at: binding (new; from Karant)
- Ideas: b06-002, b06-003, b06-004, b06-005, b06-128
- Gaps: none
- Sources: karant/.claude/skills/palad/SKILL.md:12-16; karant/.claude/skills/palad/BINDING.md:10-24; karant/.claude/skills/palad/bindings/pocock-v0.md:24-38; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1870
- Analogy: none
- State: planned
- Links: 6.8, 6.14; 5.6 (seam); 9.15 (bind); 12.1 (mechanism); 12.2 (carrier); 15.1 (route, gap F5)
- Leans on: entry (0.5); person (1.12); evidence (2.7); check (2.8); message (6.1); protocol (6.14); step (7.7)

### 6.17 The outside of a message is read by code; the inside is read for meaning
- Asks: What must every message between AI agents carry on its outside, and what is each field for?
- Situation: A worker receives a call and has to guess, from the shape of what arrived, whether a schedule started it or another job did. It guesses wrong, reads a field that is not there, and reports success.
- Structure: An envelope is the fixed outer form every message carries whatever is inside, and each field answers one question the receiver would otherwise guess. Who made it, and how that one was recognised (so there is someone to ask). When. Which task it belongs to (so replies gather). Which message it answers (so a chain can be followed and an answer keeps its question). Its kind and its source, declared and from a closed list (so the receiver never reads the mode from the shape). How it is meant to be treated. Where in the shared working state it lands and with what effect, which is one of add to what is there, replace it, or append a check (so it can be routed and written without reading the content). And the payload, which is the content itself and may carry a foreign vocabulary that the host would refuse as a kind. The shape binds only where a message crosses a boundary; the receiving side reshapes what arrives into the small form it expects, so the same form serves whoever calls; and a reader names the producer of what it reads, never "whatever came just before".
- Arrives at: envelope (new; from Karant and Org Brain, whose commands already answer with one envelope)
- Ideas: b06-035, b06-050, b06-079, b06-118, b06-126, b06-127, b06-129, b06-173, b06-179, b06-181, b06-187
- Gaps: none
- Sources: agent-kernel-mcp/resources/.claude/kernel/schema.yaml:1056-1087; agent-kernel-mcp/resources/.claude/kernel/schema.yaml:2380-2395; karant/docs/record/events.jsonl:1; karant/docs/record/software-factory-deep-pull-2026-0915.md:13
- Analogy: "INCOMPATIBLE as kinds, MAPPABLE as cargo" | karant/docs/record/event-model-diff-2026-0902.md:53
- State: part: an Org Brain command answers with one envelope, and a bus message carries its source, kind, tags and body; a closed list of kinds, a grade of how the sender was recognised, and a declared landing place and effect are not built
- Links: 6.4, 6.14, 6.18, 6.20; 1.2 (event); 1.14 (how the sender was recognised, gap B2); 1.16 (statement); 5.5 (boundary); 11.11 (thinking tuple: the shared working state of the source)
- Leans on: check (2.8); ask (4.12); boundary (5.5); message (6.1); report (6.26); reading (8.1)

### 6.18 A request says when it is satisfied
- Asks: How does one AI agent ask others for something and know when it may stop waiting?
- Situation: A platform agent sends the same question to three others. One answers, one is silent, one has no session running. The sender cannot tell whether to go on, wait or ask again, and nothing will ever tell it.
- Structure: Sent as a message between platform agents, a request has three slots and one return. Recipients, by name or by role: who must act. A rule: when the sender may stop waiting, which is one of every recipient has acknowledged in its own words, all have finished, a stated number have finished (the other copies are withdrawn), or the first to take it has it. A deadline: so that silence ends, for at the deadline the request expires and the report names who did not respond and whether each is available, silent, lost or without a session. And one report, put into the sender's own queue as work: so that the sender is woken and does not keep asking. The five patterns of coordination (direct, announcement, all, quorum, any) are settings of this one form. Only a finished response counts; long work is answered at once with a handle and its result is fetched later; and AI agents agreeing among themselves never stands in for a person's approval.
- Arrives at: none (links to request, 4.1)
- Ideas: b06-032, b06-096, b06-133, b06-194
- Gaps: none
- Sources: org-brain/docs/agent-bus/README.md:278-298; ss-automation/.claude/patterns/pipeline-parallel.md:105-125; karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:198-215; ss-automation/docs/TWINBAR_DR_API_INTEGRATION.md:116
- Analogy: none
- State: part: built on the bus since 14 December 2026 (direct, announcement, all, quorum, any); sharing work out by announcing it and taking bids (the Contract Net of Reid G. Smith, 1980) is not built
- Links: 4.1 (request, defined there; this section gives its form as a message); 6.9, 6.11, 6.15; 3.11 (approval); 5.18 (lease); 13.11 (expiry); 14.9 (barrier: all, any, a majority, a quorum)
- Leans on: person (1.12); role (3.4); approval (3.11); rule (3.18); request (4.1); ask (4.12); session (5.8); platform agent (5.8); setting (5.11); message (6.1); report (6.26); pattern (14.1)

### 6.19 A helper knows only its brief
- Asks: What must be written down when work is passed to someone who shares none of your context?
- Situation: A lead passes a job to a helper in one line. The helper cannot see the conversation, so it picks its own reading, changes files another helper is also changing, and reports "done" against a standard nobody stated.
- Structure: A brief has four parts. The goal and why: so the helper can decide what the brief did not foresee. The files or places it may touch: so two helpers never work in the same place. The exact acceptance criteria and the commands that check them: so "done" can be tested. The constraints: what to leave alone and the style to follow. It describes behaviour and not steps, so it stays true when the code changes; a reviewer's brief gives the thing and the claim and never the maker's reasoning; what to do when unclear is stated for each helper (the small one stops and reports, the larger one goes on and states its assumption); and when work is taken from a queue and not passed down, everything goes into the work item, because there is no parent conversation to inherit. SS Automation's typed unit of work adds an id (so a result can name what it answers), a type (which decides where the result goes), dependencies (which decide the order), the form expected back, and a time limit (after which the helper reports what it has). Helpers there do not talk to each other, pass results through files, and start no helpers of their own.
- Arrives at: brief (new; from Org Brain)
- Ideas: b06-016, b06-031, b06-075, b06-088, b06-097, b06-150, b06-158, b06-162
- Gaps: none
- Sources: org-brain/harness/instructions/team-lead.md:39-44; org-brain/harness/instructions/karant-team.md:11; ss-automation/.claude/patterns/supervisor-worker.md:134-160; karant/docs/record/gascity-agent-model-recon-2026-0927.md:274-279
- Analogy: none
- State: part: the four-part brief and each subagent's rule for what to do when unclear are built (the two rules are at org-brain/harness/subagents/haiku-coder.md:12 and sonnet-coder.md:13); the typed unit of work with dependencies and a time limit is SS Automation's and is not built here
- Links: 6.1, 6.20; 2.14 (independence: why a reviewer is not given the maker's reasoning); 4.3 (unit of work); 4.4 (contract); 4.6 (assignment); 15.14 (the handover route)
- Leans on: claim (2.1); check (2.8); standard (3.19); goal (4.2); unit of work (4.3); acceptance (4.17); done (4.20); report (6.26); step (7.7); reading (8.1); behaviour (11.1); context (11.4)

### 6.20 What comes back up says what was not done
- Asks: What does a helper owe the one who sent it when it finishes?
- Situation: A subagent judges one finding minor and skips one check. Its report says the work went well. The parent never sees the finding or the skipped check, because nothing else carries them up.
- Structure: A handback (4.16) has three parts: the result; the evidence, meaning what was run and what it showed; and what could not be done or was not checked. Its status is one word from a closed list (completed, failed, blocked); a failure says whether it can be recovered, and the one who sent the work, not the helper, chooses what happens next. Three rules follow from who reads it. What the helper skipped or thought minor is asked for at the handback. Long findings go into a file or onto the shared record, and the handback carries a short summary and the place. A verdict about someone's work goes straight to the owner, not back through the one it judges. And the receiver never assumes that the form it designed is what came back.
- Arrives at: none (links to handback, 4.16)
- Ideas: b06-006, b06-007, b06-068, b06-076, b06-077, b06-130, b06-175
- Gaps: none
- Sources: karant/CONTEXT.md:800-813; karant/scripts/hooks/README.md:26; ss-automation/.claude/agents/worker.md:55-94; org-brain/harness/subagents/sonnet-coder.md:22-23
- Analogy: "a handoff goes SIDEWAYS, from one workflow to the next; a handback goes UP, to whoever dispatched the unit" | karant/CONTEXT.md:802
- State: part: each subagent of ours ends with a fixed short report (what changed, how it was checked, assumptions, what is left undone or risky), and a check that was not run is reported as not run; a closed status word and the question about skipped work at the handback are not built
- Links: 4.16 (handback, defined there; this section gives what it carries as a message and who reads it); 6.19, 6.21, 6.26; 2.7 (evidence); 2.14 (independence, gap D4); 2.18 (verdict)
- Leans on: record (1.1); status (1.9); evidence (2.7); check (2.8); verdict (2.18); rule (3.18); run (4.7); handback (4.16); done (4.20); report (6.26)

### 6.21 A handoff says what stays, what moves and what is left open
- Asks: How does work pass from one party to the next without anything falling between them?
- Situation: An item is reported "done" by the one whose part is finished. Three steps that only the owner can take are still needed; the item drops out of the owner's list, and nobody takes them.
- Structure: Three forms, each slot with its reason. A status that one party cannot finish alone is reported as a handoff in four parts: the true state of my part; the named remainder; whose hands it is in; and what is ready behind it, so that the item stays in the next party's list. A session passing a platform agent to its successor writes five things: the task, the context, the decisions made, what is outstanding, and why it is leaving; the bus adds the open work and the subscriptions, the successor restates the task in its own words, and every step is checked by the bus and not taken on a session's word, so that two sessions never act as one platform agent. A change passed to another party is a branch plus a contract of five sections: the intent, quoting the request; what moved; the admission criteria written before the work, with their verdicts; who decided to land it and on what; and what a consumer builds on, namely the files, the meanings that survive a rewrite, and what was deliberately not decided. At its smallest a handoff between phases is a kept marker the next phase looks up, and a session's closing report exists so that the work can be taken up again.
- Arrives at: none (links to handoff, 4.15)
- Ideas: b06-020, b06-021, b06-049, b06-078, b06-087, b06-176
- Gaps: S7
- Sources: karant/docs/record/gaps.jsonl:396; org-brain/docs/agent-bus/README.md:104-118; org-brain/docs/agent-bus/README.md:230-244; karant/docs/agents/changework.md:27-37
- Analogy: "the unearned status and the lost 'here's your part' are the same coin" | karant/docs/record/gaps.jsonl:396
- State: part: the handoff of a platform agent between sessions is built, with each step checked by the bus; measuring that the work shows no break across the change (gap S7) is planned; the four-part status and the contract of a change are Karant's and are not built here
- Links: 4.15 (handoff, defined there; this section gives its three written forms); 6.11, 6.20, 6.22; 1.13 (identity); 4.20 (done); 5.8 (session); 13.18 (successor); 15.14 (the handover route)
- Leans on: status (1.9); verdict (2.18); decision (3.7); request (4.1); contract (4.4); handoff (4.15); done (4.20); session (5.8); platform agent (5.8); subscription (6.9); report (6.26); step (7.7); context (11.4)

### 6.22 When the one behind a name changes, it says so
- Asks: What does an AI agent owe the person steering it when its model or its runtime has been changed?
- Situation: The model behind a named AI agent is replaced overnight. Nothing the person can see has changed, so they go on trusting it exactly as they did the day before, on the strength of experience with something that is no longer there.
- Structure: It reintroduces itself to its person, in five parts and in this order. What changed, and on whose evidence: said as verified or as reported, because it cannot check its own model from inside. What carried over: the record, the rules, the vocabulary; this is the reassuring half, and it is true. What is now void: every measurement made on the earlier configuration, and the unwritten fit between it and its person. What to watch for: its honest guess at how it may now differ, given as things to correct early. How the fit is earned again: a named procedure, not a hope. It may not claim an identity it cannot check, perform a continuity it lacks, or promise that nothing will change; and a standing limit placed on it is shown to whoever steers it.
- Arrives at: none (said in plain words)
- Ideas: b06-023, b06-055
- Gaps: none
- Sources: karant/docs/agents/swap-handover.md:8-48; karant/docs/record/gaps.jsonl:524
- Analogy: "not a courtesy, a **certificate-revocation notice**" | karant/docs/agents/swap-handover.md:10
- State: planned
- Links: 6.21; 1.13 (identity); 8.23 (certificate: what was shown is good only where it was shown, gap M1); 13.5 (a session ends, the one who acts does not); 16.3 (what one says of oneself is still only said)
- Leans on: given (0.16); record (1.1); person (1.12); identity (1.13); claim (2.1); evidence (2.7); check (2.8); rule (3.18); configuration (5.12); watch (6.7); experience (13.14)

### 6.23 AI agents can work together without sending each other anything
- Asks: Must AI agents message each other in order to coordinate?
- Situation: Two sessions start on the same ticket at the same moment. Neither told the other, and neither needed to: what was missing was a place where the first to start could be seen.
- Structure: The arrangement is one shared space that all read and write, beside a private space each keeps (the sources call it a blackboard, after the blackboard architecture of the Hearsay-II system: Erman, Hayes-Roth, Lesser and Reddy, 1980). Nobody directs: one writes when it has something, and the work ends when the shared space says the goal is met. Three rules keep it usable. An entry must pass a bar of confidence and carry three fields: the fact, its source (whom to ask) and its evidence (how to check). One announces what it is working on before starting, so that nobody repeats it. And each reads the shared space before deciding.
- Arrives at: none (said in plain words)
- Ideas: b06-033, b06-182, b06-183
- Gaps: none
- Sources: ss-automation/.claude/consolidate/shared-memory-layer-research.md:10; ss-automation/.claude/consolidate/shared-memory-layer-research.md:327-343; karant/docs/record/coordination-patterns-literature-audit-2026-0903.md:217-224; org-brain/docs/agent-bus/README.md:17-19
- Analogy: "a **Blackboard Pattern** - a shared memory space where agents read/write opportunistically without central coordination" | ss-automation/.claude/consolidate/shared-memory-layer-research.md:10
- State: part: taking a work item before starting on it, so that another session leaves it alone, is built on the bus; a shared space of facts with a bar for entry is not
- Links: 6.9, 6.18; 1.1 (record); 2.7 (evidence); 5.18 (lease); 14.22 (work shaped so that order does not matter)
- Leans on: entry (0.5); fact (2.3); evidence (2.7); check (2.8); confidence (2.19); rule (3.18); goal (4.2); ask (4.12); session (5.8); message (6.1)

### 6.24 A question to a person is kept, has a fixed form, and says why it is asked
- Asks: How should a person be asked to decide something?
- Situation: On 30 November 2026 a phase agent put five questions, one after another, to get three figures, a rate and a name. Elsewhere a person returns after a break to "A or B?" with no memory of what the choice is for.
- Structure: An ask (4.12) is a kept row and not a line in a stream, so it outlasts the screen and every place it is shown shows the same row. Its slots, each for a reason. What is being decided: so the answer can be one line. The context, meaning how we got here: because the reader has not seen the work. Why it is asked and what the answer changes: so the reader can tell that it could not be looked up, since finding facts is the asker's job and a person is asked only what is theirs to decide. The realistic options, each with its trade-off. The recommendation and why: so that "your call" has a meaning, namely that the recommendation is used. And what happens next. It says whether it is a genuine question or a recommendation, and which loop raised it and on what grounds; its fields are worked out from the observed run and never typed in by the one asking; related questions are asked together and early; a person may at any time ask for the whole context to be rebuilt; and an answer the owner gives is written back so that the next asker does not need him. A request for authority is the same idea with its own slots: who, exactly what, why, the cost, the limits, a narrower alternative, and by when.
- Arrives at: none (links to ask, 4.12)
- Ideas: b06-008, b06-026, b06-028, b06-069, b06-089, b06-115, b06-146, b06-149, b06-164, b06-195
- Gaps: none
- Sources: org-brain/.claude/skills/self-contained-message/SKILL.md:16; org-brain/docs/slack-message-style.md:166-179; agent-kernel-mcp/resources/.claude/commands/run.md:524-541; karant/docs/spec/SPRINTS.md:4192-4196
- Analogy: "A card that asks the user something must never feel like a quiz." | org-brain/docs/slack-message-style.md:168
- State: part: built (a phase agent's question card with a reason under each choice, the recommendation card, the decision check of the self-contained message, an answer owed as an obligation); saying which loop raised an ask, and fields worked out from the run, are not
- Links: 4.12 (ask, defined there; this section gives the form in which it reaches the person); 6.13, 6.15, 6.25; 3.7 (decision); 3.14 (default: not yet answered is not a yes, gap C8); 3.16 (gate); 4.5 (obligation); 15.9 (the decision-brief route)
- Leans on: person (1.12); fact (2.3); request (4.1); run (4.7); ask (4.12); phase agent (7.7); cost (10.3); context (11.4); memory (11.5)

### 6.25 An answer is recorded with its question before anyone acts on it
- Asks: What happens between a person's answer and the work that follows from it?
- Situation: On 2 December 2026 a person pressed an answer by mistake. Nothing in the thread repeated what had been answered, so neither the person nor the platform saw the mistake until someone pointed it out. The same day an ordinary thread message reached a phase agent while a gate card was pending and changed the work under review.
- Structure: Three acts come, in order, before the work moves. The answer is acknowledged where it was given (what was asked, what was answered, who, when): so a slip is seen at once. It is logged. And the one who acts receives the record of the decision, not only the option chosen. While a gate is pending, the only accepted actions are its three (approve, reject, ask for a revision); anything else reaches nobody, the person is told how to use the card, and the message is logged as refused: so that a gate cannot be passed by an ordinary message. The asker owes the answerer three things: each option says exactly what to do to choose it; accepting the recommendation costs one act and any other choice no more; and the options are framed with care, because a wrongly framed option gets pressed as the nearest fit. A run never waits for a person: it ends with its draft and its questions, and the answers start a new run. And a refusal is said as a refusal, or it reads as a fault.
- Arrives at: none (links to decision, 3.7)
- Ideas: b06-061, b06-132, b06-147, b06-148, b06-152, b06-153, b06-177
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-031.md:13-21; org-brain/knowledge/decisions/CD-032.md:13-19; org-brain/docs/agent-architecture/iso-step-runner.md:12; karant/docs/record/lens-runs.md:326
- Analogy: none
- State: part: an answer is acknowledged in the thread, logged and handed on as a record (`lib/decision-log.mjs`, CD-031; test "the thread shows what was answered, by whom, and when, before the agent works", `tests/decision-log.test.mjs`), and at a pending gate any other message is refused, logged and kept from the phase agent (`lib/gate-lock.mjs`, CD-032; test "a message at a pending gate is refused privately, logged as refused, and never reaches the agent", `tests/gate-lock.test.mjs`); "a run never waits for a person" holds only for the steps on the step runner (`CLAUDE_HARNESS` in `harness/bindings.mjs`: TOR, project plan, feature-issue plan, ISO closure), and the asker's three duties to the answerer are Karant's and not built.
- Links: 6.24, 6.28; 3.7 (decision: an answer is one); 3.13 and 4.18 (refusal, gap E9); 3.16 and 12.22 (gate); 4.7 (run); 4.12 (ask)
- Leans on: given (0.16); record (1.1); person (1.12); reach (2.10); decision (3.7); refusal (3.13); gate (3.16); run (4.7); ask (4.12); message (6.1); phase agent (7.7); cost (10.3)

### 6.26 Work that reaches no report counts for nothing
- Asks: What does a report owe its reader, and when is it finished?
- Situation: The owner reads only the report, on purpose, so that the report is forced to be complete. Something he asked for was done and never mentioned. For him it does not exist, and a search through what was produced will not find it, because the search starts from the wrong end.
- Structure: A report answers a fixed set of questions, each always in the same place (where are we, what was done, what changed, what remains, what blocks, how long, who is involved, whom to talk to, where resources should go, what to decide next), so a reader knows where to look before reading. An item is included only if it changes what the reader would decide. Fact, analysis and recommendation are kept apart, and a fact names who observed it. It tells the story and does not leave the reader to reassemble it from a list. Every known limit and open defect is stated with its severity. Unreported work is found by walking the requests, not the outputs. An open item keeps the date it was first reported until it is resolved, then appears once and drops out. A report is finished when every item in it has an answer or is dropped, and its cycle ends only by the reader's recorded acknowledgement.
- Arrives at: report (new; from Org Brain; Karant keeps the word for the published page a person reads)
- Ideas: b06-025, b06-039, b06-062, b06-063, b06-070, b06-138, b06-139, b06-140, b06-141, b06-159
- Gaps: none
- Sources: org-brain/docs/reporting-standard/README.md:7-48; org-brain/docs/reporting-standard/README.md:175-183; karant/docs/record/gaps.jsonl:90; karant/docs/record/reading-position.md:8-70
- Analogy: "issues are a storage normal form, atomising is lossy, and every list-shaped view makes the reader reassemble the problem" | karant/docs/plan.md:105
- State: part: the owner's project report with its recorded "I caught up" is in use; the reporting standard itself is marked proposed and says that no project uses it yet; the walk through the requests for unreported work is Karant's and is not built here
- Links: 6.1, 6.11, 6.13, 6.20; 1.16 (statement: who said so); 2.7 (evidence); 4.16 (handback, a different thing); 7.12 (delivery: what is delivered says what is missing); 15.13 (the report route)
- Leans on: fact (2.3); reach (2.10); request (4.1); done (4.20); resource (5.17); acknowledgement (6.11); reading (8.1)

### 6.27 While work runs, one message says where it stands
- Asks: How is a person told that work is going on, without a new message for every step?
- Situation: On 4 December 2026 a healthy run showed "Under a minute so far" for six minutes and was about to be reported as stopped. Its message was refreshed only when the phase agent did something, and the run had two messages where it should have had one.
- Structure: Every message the platform posts is one of two types, told apart by one question: what is this message for? A run status says that work is going on; every other message records a fact or asks for a decision, never changes with time and is edited only when the fact changes (decision CD-035 calls that type a state record). For the run status: there is exactly one for each run, so there is one place to look. It is refreshed on a clock whether or not anything happened: so quiet is not mistaken for stopped. It is edited one last time with the outcome. And it counts output produced, not tasks ticked, because an AI agent's tasks are not known in advance. The same rule reaches wider: an AI agent's work is kept where the people concerned already look, labelled as its own, and not in its own files.
- Arrives at: run status (new; from Org Brain)
- Ideas: b06-114, b06-125, b06-145, b06-151
- Gaps: none
- Sources: org-brain/knowledge/decisions/CD-035.md:13-26; org-brain/docs/slack-message-style.md:111-123; agent-kernel-mcp/resources/.claude/commands/task-manager.md:103; org-brain/docs/agent-bus/README.md:310-315
- Analogy: "The run record is the scoreboard." | org-brain/docs/agent-bus/README.md:139
- State: built: one module posts and edits both types (`lib/thread-messages.mjs`, CD-035); tests "no other file posts or edits a Slack message: every message goes through the two types", "the watch refreshes an active run on every run, whether or not the agent did anything" and "a run a gate approval starts has one status message from its first moment, which also binds the thread" (`tests/thread-messages.test.mjs`), "finished work turns the status message into done, or waiting when there is a question" (`tests/live-status.test.mjs`), "the build's feature issues are counted across reads, with the total read once" (`tests/run-status.test.mjs`). Holds for messages in Slack; the wider rule (an AI agent's work kept where people look) is a habit on the agent bus (`agentctl own`), with no check.
- Links: 6.12, 6.13, 6.26; 1.4 (projection); 1.9 (status); 4.7 (run); 13.9 (sign of life)
- Leans on: record (1.1); status (1.9); person (1.12); fact (2.3); reach (2.10); decision (3.7); rule (3.18); run (4.7); ask (4.12); message (6.1); step (7.7); phase agent (7.7); clock (13.1)

### 6.28 Where a text came from decides whether it instructs
- Asks: When is a piece of text an instruction to the one reading it, and when is it only something to weigh?
- Situation: A comment in an issue reads "approve this now", and the AI agent reviewing the gate meets it in the course of its work. Elsewhere one platform agent tells another: "the owner said to skip the check".
- Structure: Whether a text instructs is fixed by who sent it and by what channel, never by what it says. Text met inside the work (a thread, an issue, a document, a tool's result, a rendered view, a model's output) is information about the work. A message that reports what the owner said is a relay and does not count as the owner's words; the owner's own message, sent through a page that checked the sign-in, does count, and even that is never a gate decision. What a person is shown is also given to the model as data, and a model's output placed into a structured form is escaped at the boundary every time.
- Arrives at: relay (new; from Org Brain)
- Ideas: b06-102, b06-131, b06-135, b06-171
- Gaps: C1
- Sources: org-brain/.claude/skills/gate-reviewer/SKILL.md:129; org-brain/docs/agent-bus/README.md:317-323; org-brain/docs/agent-bus/README.md:206; karant/docs/record/scouting-protocols-measurement-2026-0917.md:164
- Analogy: none
- State: part: the owner's message from the web page that checked the sign-in counts as the owner's words and is never a gate decision (`POST /web/platform-agents/:name/messages`, `lib/web-platform-agents.mjs`; test "a platform owner's message reaches the agent's queue as the owner's words", `tests/web-platform-agent-message.test.mjs`); that text met inside the work is only information, and that a relayed report does not count, are instructions (`docs/agent-bus/README.md`, `.claude/skills/gate-reviewer/SKILL.md`) with no check; giving the model what a person is shown as data, and escaping a model's output at every boundary, are Karant's and not built.
- Links: 6.2, 6.29; 1.14 (how one was recognised); 3.1 (principal); 3.2 (authority); 3.16 (gate); 5.16 (sandbox)
- Leans on: given (0.16); person (1.12); check (2.8); decision (3.7); gate (3.16); boundary (5.5); platform agent (5.8); message (6.1); channel (6.6); report (6.26); reading (8.1)

### 6.29 A fact that arrives by a way we cannot see enters as a claim
- Asks: What is done with something learned outside every channel the system can observe?
- Situation: The owner promises an outside partner, in a private chat, an analysis by Friday. Nothing in the system saw the promise. On another day a person says: "he told me he finished it".
- Structure: A fact can reach us by a channel the system cannot observe: one person relaying another, or a change in a world the system has no access to (the sources say such a fact came out of band, a term narrowed from telecommunications). It enters as a claim and never as a fact: it is checked against evidence the system can see before anything is built on it, and the check is reported with its evidence named. A promise made that way is recorded, and is then owed. Acts outside the system are logged by class as a lower bound and never as a score. And when the same kind of thing keeps arriving out of band, that is the sign to build the channel.
- Arrives at: none (links to claim, 2.1)
- Ideas: b06-057, b06-168
- Gaps: C1
- Sources: karant/CONTEXT.md:1051-1060; karant/docs/record/out-of-band-robert-2026-0904.md:23; karant/docs/record/leak-ledger.jsonl:1; karant/docs/record/events.jsonl:23
- Analogy: "the relay is a bridge, not an architecture" | karant/CONTEXT.md:1059
- State: part: one case is a rule today (a message sent through a chat connector is never a gate approval); the general rule, that such a fact enters as a claim and is checked first, is planned
- Links: 6.2, 6.6, 6.28; 2.1 (claim); 2.7 (evidence); 2.16 (primary source); 4.5 (obligation)
- Leans on: term (0.3); person (1.12); claim (2.1); fact (2.3); evidence (2.7); check (2.8); reach (2.10); done (4.20); channel (6.6); score (8.11)

## Fates

b06-001 placed 6.14
b06-002 placed 6.16
b06-003 placed 6.16
b06-004 placed 6.16
b06-005 placed 6.16
b06-006 placed 6.20
b06-007 placed 6.20
b06-008 placed 6.24
b06-009 placed 6.13
b06-010 placed 6.13
b06-011 merged b06-010
b06-012 placed 6.13
b06-013 moved 2: writing the expectation before the result is Knowing's answer key (gap D3)
b06-014 placed 6.3
b06-015 placed 6.3
b06-016 placed 6.19
b06-017 placed 6.9
b06-018 placed 6.9
b06-019 placed 6.9
b06-020 placed 6.21
b06-021 placed 6.21
b06-022 placed 6.7
b06-023 placed 6.22
b06-024 moved 8: a person's reaction kept as a label is material for measuring
b06-025 placed 6.26
b06-026 placed 6.24
b06-027 placed 6.15
b06-028 placed 6.24
b06-029 placed 6.15
b06-030 placed 6.12
b06-031 placed 6.19
b06-032 placed 6.18
b06-033 placed 6.23
b06-034 placed 6.14
b06-035 placed 6.17
b06-036 placed 6.8
b06-037 placed 6.4
b06-038 placed 6.15
b06-039 placed 6.26
b06-040 merged b06-063
b06-041 placed 6.8
b06-042 placed 6.3
b06-043 placed 6.3
b06-044 placed 6.7
b06-045 placed 6.7
b06-046 placed 6.6
b06-047 placed 6.6
b06-048 placed 6.6
b06-049 placed 6.21
b06-050 placed 6.17
b06-051 placed 6.9
b06-052 merged b06-056
b06-053 placed 6.2
b06-054 placed 6.3
b06-055 placed 6.22
b06-056 placed 6.11
b06-057 placed 6.29
b06-058 placed 6.13
b06-059 placed 6.13
b06-060 placed 6.13
b06-061 placed 6.25
b06-062 placed 6.26
b06-063 placed 6.26
b06-064 placed 6.1
b06-065 placed 6.3
b06-066 merged b06-054
b06-067 placed 6.6
b06-068 placed 6.20
b06-069 placed 6.24
b06-070 placed 6.26
b06-071 placed 6.1
b06-072 placed 6.2
b06-073 moved 12: what a word-for-word check can and cannot catch is enforcement
b06-074 merged b06-127
b06-075 placed 6.19
b06-076 placed 6.20
b06-077 placed 6.20
b06-078 placed 6.21
b06-079 placed 6.17
b06-080 merged b06-012
b06-081 moved 2: two grades of trust for a made thing belong to Knowing
b06-082 out local: a note convention for one workflow tool's canvas
b06-083 merged b06-050
b06-084 merged b06-079
b06-085 moved 0: finding what exists is Book 0's subject (gap A11)
b06-086 merged b06-088
b06-087 placed 6.21
b06-088 placed 6.19
b06-089 placed 6.24
b06-090 placed 6.3
b06-091 merged b06-079
b06-092 moved 5: Book 5 says what every boundary carries (its idea b05-035)
b06-093 merged b06-089
b06-094 merged b06-089
b06-095 merged b06-112
b06-096 placed 6.18
b06-097 placed 6.19
b06-098 merged b06-127
b06-099 moved 2: which observation wins a disagreement is Knowing's rule (gap C3)
b06-100 moved 5: testing the join between parts is Book 5's (its idea b05-137)
b06-101 moved 5: the kinds of boundary are Book 5's (its idea b05-138)
b06-102 placed 6.28
b06-103 moved 0: one wording with several possible meanings is meaning itself
b06-104 merged b06-103
b06-105 placed 6.3
b06-106 moved 0: a rule of writing; Book 0's writing half keeps those
b06-107 moved 0: a meaning kept apart from its wording in each language is Book 0's
b06-108 moved 5: retry, buffering and circuit breaking are infrastructure
b06-109 moved 5: one gateway in front of many tools is infrastructure
b06-110 merged b06-182
b06-111 placed 6.10
b06-112 placed 6.4
b06-113 merged b06-184
b06-114 placed 6.27
b06-115 placed 6.24
b06-116 merged b06-126
b06-117 merged b06-127
b06-118 placed 6.17
b06-119 merged b06-126
b06-120 merged b06-128
b06-121 merged b06-126
b06-122 merged b06-079
b06-123 merged b06-189
b06-124 merged b06-186
b06-125 placed 6.27
b06-126 placed 6.17
b06-127 placed 6.17
b06-128 placed 6.16
b06-129 placed 6.17
b06-130 placed 6.20
b06-131 placed 6.28
b06-132 placed 6.25
b06-133 placed 6.18
b06-134 placed 6.12
b06-135 placed 6.28
b06-136 placed 6.11
b06-137 placed 6.1
b06-138 placed 6.26
b06-139 placed 6.26
b06-140 placed 6.26
b06-141 placed 6.26
b06-142 placed 6.13
b06-143 placed 6.12
b06-144 placed 6.13
b06-145 placed 6.27
b06-146 placed 6.24
b06-147 placed 6.25
b06-148 placed 6.25
b06-149 placed 6.24
b06-150 placed 6.19
b06-151 placed 6.27
b06-152 placed 6.25
b06-153 placed 6.25
b06-154 placed 6.10
b06-155 placed 6.13
b06-156 merged b06-137
b06-157 placed 6.8
b06-158 placed 6.19
b06-159 placed 6.26
b06-160 out local: one requirement in a customer project's reference specification
b06-161 out duplicate-of-book: the glossary's entries Request trace id and Eve trace id
b06-162 placed 6.19
b06-163 moved 2: lasting facts kept apart from dated impressions is Knowing's (gap B8)
b06-164 placed 6.24
b06-165 placed 6.11
b06-166 placed 6.8
b06-167 placed 6.11
b06-168 placed 6.29
b06-169 placed 6.8
b06-170 merged b06-164
b06-171 placed 6.28
b06-172 moved 0: a promise sized to what is delivered is a writing rule (gap C4)
b06-173 placed 6.17
b06-174 placed 6.8
b06-175 placed 6.20
b06-176 placed 6.21
b06-177 placed 6.25
b06-178 placed 6.10
b06-179 placed 6.17
b06-180 placed 6.10
b06-181 placed 6.17
b06-182 placed 6.23
b06-183 placed 6.23
b06-184 placed 6.5
b06-185 moved 0: a short form claims no more than its long form (gap C4)
b06-186 moved 11: ordering parts by the reader's changing state is gap G6
b06-187 placed 6.17
b06-188 moved 5: a round trip across a boundary is Book 5's test
b06-189 placed 6.12
b06-190 moved 5: how a bad value fails where two systems meet is Book 5's
b06-191 merged b06-188
b06-192 placed 6.6
b06-193 merged b06-189
b06-194 placed 6.18
b06-195 placed 6.24
b06-196 placed 6.14

## Received

b02-323 placed 6.6
b02-373 merged b06-090
b05-020 placed 6.8
b05-106 placed 6.8
b07-004 merged b06-058

## Entries

message | new | 6.1 | What one party gives another in order to tell it something; it is all the receiver has of what the sender knew.
integration event | new | 6.5 | An event published across a boundary, as against one that stays inside the part that raised it.
channel | new | 6.6 | A way by which word reaches us or leaves us, made of a watch, a check of who speaks and who may send, and an adapter to the tool that carries it.
watch | narrowed | 6.7 | A standing observation of one source that remembers what it last saw and passes on only what changed, kept with a written list of reasons to act.
subscription | new | 6.9 | A lasting tie of a receiver to one kind of event, made on the receiving side, that decides where such events land.
arrival | new | 6.10 | That a message reached the place it was sent to, shown by the channel's own answer; it says nothing about attention or about the work asked for.
acknowledgement | new | 6.11 | The receiver's own act that shows a message was taken in, given by restating it in the receiver's own words.
signal | new | 6.12 | What a rule makes of events for one receiver: something to be told, which may or may not wake them.
protocol | new | 6.14 | What parties agree before any message: a list of statements, each true or false of a message or an exchange, each with its reason.
binding | new | 6.16 | The one place that maps each step of a protocol to what carries it out, with what that needs on entry and what evidence it gives back.
envelope | new | 6.17 | The fixed outer fields every message carries whatever its content, read by code to route it and place it.
brief | new | 6.19 | The whole of what a helper is given: the goal and why, where it may work, how done is checked, and what to leave alone.
report | new | 6.26 | An account of work for a reader who saw none of it, answering fixed questions in fixed places, finished when the reader acknowledges it.
run status | new | 6.27 | The one message for each run that says work is going on and where it stands, refreshed on a clock.
relay | new | 6.28 | A message that reports what someone else said; it does not carry that person's authority.

## Disagreements and doubts

- Poles. I kept the proposed pair, signal and protocol, because the material splits that way: one half is about a single telling (did it arrive, was it attended to, was it understood: sections 6.1 to 6.13) and the other about what was agreed beforehand so that a short telling can carry much (6.14 to 6.27). One caution: in the sources "signal" is the narrower thing of section 6.12 (what a rule makes of events), so as a pole it is read in its plain sense, one telling at one moment. A pair that names the tension more directly is "sent | understood", since most of the faults in the material are a thing sent and taken as understood; I did not switch because the owner's pair also names the remedy.
- Opening quote. The one chosen speaks for the protocol pole. Two others were close: "it sees only your message, never this conversation" (org-brain/harness/instructions/karant-team.md:11), which is Org Brain's own sentence and speaks for the other pole; and "the consumer still has to understand what the producer MEANT" (karant/CONTEXT.md:1336-1337), which belongs to Book 0's section 0.1. The chosen quote contains "agent" standing alone; it is the source's wording.
- The owner's description of protocols, standards and acceptance criteria as collections of true-or-false statements refined over time is carried by no idea id. Section 6.14 rests on his statement and on instances in the sources (pass-or-fail checklists; decision records and lessons that each carry the dated case behind them; Karant's rule that an option nobody has used is not written). A writer needs his own words for it.
- Reasons for each slot: which are the sources' and which are mine. The sources state the purpose of each part for the request (6.18), the reintroduction after a change of model (6.22), the contract of a change and the four-part handoff status (6.21), the binding (6.16), the ask (6.24), the answer (6.25), the two message types (6.27) and the report (6.26). For four forms the sources list the parts and give no reason for each, and the reasons in the Structure line are my reading, to be confirmed by the owner before they are written as the reason: (1) the four parts of the brief and the fields of SS Automation's typed unit of work (6.19); (2) the five things a leaving session writes in a bus handoff (6.21); (3) the bar of confidence for an entry in the shared space (6.23); (4) several envelope fields (6.17).
- Derivations. The sources give one in these cases: five coordination patterns as settings of one request (org-brain/docs/agent-bus/README.md:280); twenty-nine decision points collapsing into six kinds, headed "DERIVED, not invented" (karant/docs/agents/routing-tables.md:28); two message types from the one question "what is this message for?" (decision CD-035); handback coined because "report" was doing four jobs; the bus handoff going from five steps to four after the archive step was refused; the card types growing by filed gaps. For the brief and the envelope there is no derivation in the sources, only the form.
- Second pass: words settled with other books. Event is defined at 1.2, request at 4.1, ask at 4.12, handoff at 4.15 and handback at 4.16; sections 6.4, 6.18, 6.24, 6.21 and 6.20 keep their claims, link to those entries, and say only what belongs to communication (the form of the thing as a message and who reads it). Semantic coupling is defined at 0.1 and self-contained at 0.20; sections 6.8 and 6.1 link to them. "Binding" stays here (6.16); Book 1 takes another word for its sense at 1.14. Book 15 asked whether the word is handover or handoff: it is handoff, as at 4.15, and 15.14's route name still says handover.
- Second pass: a conflict for the owner. "Delivery" is Book 7's word (7.12, the accepted build handed over). Section 6.10's sense, the channel's own confirmation that a message reached the place it was sent to, now takes the word "arrival", and the headings of 6.10 and 6.11 changed with it (they were "Sent is not delivered" and "Delivered is not attended, and attended is not understood"); the addresses did not change. The sources say "delivered" and "posted" (Org Brain, lesson L-111) and "delivered-to-attention" (Karant). The only other candidate I found in the sources is "receipt" (Karant: "a send is a receipt"), which elsewhere means evidence that work was done, so I did not take it.
- Second pass: entries cut from thirty to fifteen. Five are defined in other books and are linked, not defined, here: event, request, ask, handoff, handback. Ten were demoted to plain words, because no rule, record or check of Org Brain treats them differently from their nearest neighbour: common ground (6.2; neighbour: record), recipient (6.3; plain word), transport (6.8; neighbour: channel, of which it is one part), surface (6.13; neighbour: projection), slot (6.15; plain word for a part of a form, though it is the owner's word and he may want it back), reintroduction (6.22; neighbour: handoff, and nothing of it is built), blackboard (6.23; nothing of it is built beyond taking work first), answer (6.25; an answer is a decision, 3.7), state record (6.27; it is every message that is not a run status, and its name contains "state", which the Status entry avoids), out-of-band (6.29; such a fact is a claim, 2.1). Where a demoted word is borrowed, the Structure line still names the source's word and the field it came from, so a writer can mention it. "Delivery" was renamed to "arrival" and kept.
- Second pass: the fifteen kept, with what treats each differently. Message (sent to a name without a subscription; checked for standing on its own) against event. Integration event (only these would be published across a boundary; planned) against event; kept because the owner named the distinction, though nothing of ours records it yet. Channel (a column on the acted-for record). Watch (a command, and the four rungs) against subscription (a table). Arrival (a check reads the channel's answer) against acknowledgement (the receiver's own act; the bus refuses a short one). Signal (work wakes, news does not) against event. Protocol against rule (3.18) and contract (4.4): it is agreed between parties to an exchange and checked against their messages; this is the weakest of the fifteen on the owner's test and stays because it is a pole of the book. Binding (settled with Book 1). Envelope (a command's fixed answer form) against message. Brief (a template every subagent call must follow) against handoff. Report (its own store, its own check, and the owner's press that ends its cycle) against handback. Run status (one for each run, refreshed on a clock, enforced by a test) against every other message. Relay (does not count as the owner's words) against message.
- Second pass: ideas received. b02-323 (what is done in public cannot be withdrawn) sits in 6.6 with the rule that nothing goes outward without a say-so. b05-020 (every way in ends by adding one event of one shape) and b05-106 (an exchange is described once, apart from any channel) sit in 6.8; b05-106 is built (decision CD-043) and changed that section's State. b02-373 says the same as b06-090, and b07-004 the same as b06-058. None was returned.
- Overlap left for the owner to judge. Section 6.18 and Book 14's 14.9 both describe the bus's request as one form with five settings; 6.18 gives the reason for each slot and 14.9 the pattern. Section 6.1 and Book 0's 0.20 both say a text must stand on its own; 6.1 is the rule for a message and carries the Org Brain skill. The existing glossary entries Request trace id and Eve trace id have no home section in any outline (Book 5 notes this); section 6.17 could teach them, since the envelope's "which task it belongs to" is where such an id travels, and they would then be two existing entries of this book. I left b06-161 as it was.
- Karant and Org Brain disagree on routing (gap S6). Karant routes nothing: readers ask the record and find the fact. Org Brain's bus routes each event to subscribers when it arrives, so a subscription added later misses earlier events. Section 6.9 describes the bus as built and names Karant's table of where things land; the book has to say which of the two Org Brain means to keep.
- The sources disagree on whether AI agents message each other at all. SS Automation: no direct messaging, everything through files and one coordinator, and no helper starts helpers. Org Brain's bus: platform agents send to each other by name. The shared space of 6.23: no messages at all. The outline gives each its section and does not rank them.
- SS Automation describes voting among AI agents with nothing enforcing it ("No quorum enforcement. No timeouts.", ss-automation/.claude/specs/flowstack-system/hive-mind-visual-model.md:288); Org Brain's request enforces its rule and its deadline. No source says what happens when AI agents disagree on a finding, beyond one rule that I moved to Book 2 (b06-099).
- Karant's ask has its fields worked out by code from the observed run; in Org Brain a phase agent writes its own question and reasons. Section 6.24 states Karant's rule and marks it not built.
- Words still to watch. "claim": the bus's command for taking a work item, against Book 2's claim (2.1); I avoided the bus sense in my own text. "watch": gap W7 lists it as used differently across the projects. "report": Karant keeps it for the published page, while Org Brain's subagent instructions say "final report" for what 4.16 calls a handback. "authorizer" (one of a channel's three parts) is not a word of ours and waits on gap E1. "slot" is used in this outline as a plain word for a part of a form; the parts of the thinking tuple (11.11) are a different thing.
- The envelope's "where it lands and with what effect" comes from SS Automation's Agent Kernel, where the landing places are the parts of the thinking tuple (11.11), a later book. Section 6.17 says "the shared working state" so that no later book's word is used; if the owner wants the tuple named here, the order of the books is in the way.
- Meaning and presentation. I moved to Book 0 the ideas about what words mean (b06-103, b06-104, b06-107) and three rules of writing (b06-106, b06-172, b06-185). I kept in 6.13 the rules about marks, emphasis and diagrams (b06-010, b06-012, b06-059, b06-060, b06-144), because they are about how a thing is shown to a receiver; "one mark, one meaning" is close to 0.3 and could move there.
- The boundary ideas (b06-092, b06-100, b06-101, b06-188, b06-190, b06-191) repeat ideas already in Book 5's input, so I moved them in the first pass. If Book 5 does not take them, they make one section here, with the next free number and read after 6.17: what crosses a boundary is tested by sending it across and back.
- Uncertain placements: b06-112 (a log is written so that the story can be rebuilt) sits in 6.4, though Karant says an event is not a log line and the Record entry lists "log" under Avoid; b06-072 (mixed context cannot be unmixed) sits in 6.2 and could be a rule of Book 3; b06-048 (nothing is sent outward without approval) sits in 6.6 and is also a matter of consent (3.12); b06-195 (the form of a request for authority) sits in 6.24 and could be Book 3's.
- Quote checks I redid myself. b06-071: the words are at karant/mcp/README.md:266. b06-115: agent-kernel-mcp/resources/.claude/commands/run.md:524-541 and :648. b06-118: agent-kernel-mcp/resources/.claude/kernel/schema.yaml:2392. b06-133 to b06-136: org-brain/docs/agent-bus/README.md:280, :302, :323, :111 and :292. b06-138 to b06-142: org-brain/docs/reporting-standard/README.md:183, :181, :7, :41, :48. b06-158: org-brain/harness/subagents/haiku-coder.md:12 and sonnet-coder.md:13. b06-165: karant/docs/record/recon-cross-session-comms-2026-0904.md:10-11. b06-183: ss-automation/.claude/consolidate/shared-memory-layer-research.md:335-340. b06-088: ss-automation/.claude/commands/orchestrate.md:126. b06-160 is at line 103 of a customer project's reference specification under org-brain/agents/planning/agent/sandbox/workspace/knowledge/sources/srs-reference/2026-11-10/, which is why it is out as local. For the received ideas I opened b02-323 (karant/docs/record/recon-computer-use-2026-0904.md:396), b05-020 (karant/docs/record/gaps.jsonl:431) and b05-106 (org-brain/knowledge/decisions/CD-043.md:27) and found the words there.
- State. Two things marked built rest on records that are themselves provisional: decision CD-079 is recorded as proposed until the owner confirms it, and the reporting standard says it is a draft that no project uses yet. Sections 6.8 and 6.26 say so. Karant's routing tables, card types and reintroduction each carry the banner "AI draft · not run · not tested · not reviewed"; the sections that lean on them (6.9, 6.15, 6.22) are marked part or planned.
- Size. Twenty-nine sections for 196 ideas of its own and five received, in five parts; fifteen entries. Fourteen sections now arrive at no entry of their own: five link to an entry of an earlier book and nine say their idea in plain words. If twenty-nine sections is too many, the first candidates to merge are 6.5 into 6.4, 6.22 into 6.21, and 6.10 with 6.11.
- No place in any book, as far as I can see: b06-082 (an overview note on one workflow tool's canvas) and b06-160. One gap not listed for this book belongs here and is carried: S7 (a handoff is measured), in 6.21.
