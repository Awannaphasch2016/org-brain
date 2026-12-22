Paths: `posts/` = `/home/user/research-corpus/text/posts/`; `prompts/` = `/home/user/research-corpus/gobbletown_prompts/prompts/`; `new/` = `/home/user/research-corpus/semiosis_pen.el_latest/` (commit b43ef4f, 22 Dec 2026); `old/` = `/home/user/research-corpus/semiosis__pen.el/` (commit 0a6279e, 1 Dec 2021); `thesis` = `/home/user/research-corpus/gobbletown_imaginary-programming-thesis/thesis.org`.

The latest Pen.el contains a source earlier readers lacked: the author's own call history, `new/config/pen/prompt-hist.el` (15,094 lines, one record per prompt call, 27 Nov 2021 to 8 Aug 2025). Counts below are mine, by function name. They include repeats and tests, so they show use, not success. Dates are UTC. No code was run. Demonstration recordings linked from posts were not seen.

# Topic: Natural-language shells
- Posts and code read:
  - `posts/nlsh-natural-language-shell.txt:1-961`: "The prompt is reset every iteration." (30)
  - `posts/nlsh-upgrades.txt:1-229`: "I just demonstrate my latest nlsh script." (14)
  - `posts/pen-s-nlsh-for-codex.txt:1-128`: "It's still very important to build tools to normalise imaginary code and languages onto the real axis." (23-25)
  - `posts/demo-of-pen-el-s-nlsh-for-working-with-aws.txt:1-76`: "NLSH for Pen.el is a great tool for working with AWS." (14-15)
  - `posts/explainshell-with-gpt-3.txt:1-358`: "it's able to also describe the purpose of commands with syntax and those that are semi-baked or pseudocode" (18-20)
  - `posts/iman-imaginary-man-pages.txt:1-203`: "Imagine man pages when the page doesn't exist." (16)
  - `thesis:113-260, 405-440`: "The above function creates a NL shell." (413)
  - `prompts/nlsh-2.prompt:1-38`: "List of one-liner shell commands for <Operating System>."
  - `new/scripts/prompting/nlsh:1-267`, `new/src/pen-nlsh.el:1-39`: "Enter your commands in natural language." (script, 132)
  - `new/scripts/iman:1-19`: "iman disabled" (15)
- What the author actually wrote: nlsh is a prompt loop. The person names an operating system and types a wish in English; the model, shown three worked pairs, returns a one-line command. **It suggests and does not execute**: the 2021 and the latest script both print the answer and read the next line (`new/scripts/prompting/nlsh:234-267`). It also keeps no memory between lines, which the first post says openly. The explain post is the reverse direction, command to English. The man-page post puts the real thing first: the key opens the real page if there is one and only otherwise an imagined one, which he calls "very accurate and useful" for shell builtins, without a test. The AWS and "upgrades" posts are thin (41 words of text, and a script plus a recording).
- Generalized idea: State the wish and the environment; get a command *proposed*, never run. The pair "propose the command" and "explain the command" gives a person a way to check one against the other (the pairing as a check is my reading; he never joins them). Second idea: imagine only where the real source is missing.
- Evidence: Demonstrated, and in personal use. 139 recorded `pf-nlsh/2` calls, 5 Dec 2021 to 30 Aug 2023; 125 of the man-page function, to Dec 2023. The thesis prints six suggestions for one wish. No accuracy measured. Failures are visible: "Windows 95" / "shutdown computer" gave `shutdown -h now` (history line 887), a Unix command. The latest `iman` script exits before it calls the model; the reason is not stated.
- Limits of 2021 that shaped it, and which remain: Gone: one line only, 60 tokens, no memory, the operating system typed by hand, no way to see the result of a command. Remaining: a plausible command can be wrong or destructive, and a person who needed the translation is badly placed to notice.
- How it could be realized today: An AI agent harness with a shell tool, real environment facts, and a permission step before effects. This is an ordinary product feature now.
- Where we already have it, and what it would add: Our AI agents already work through a shell and Org Brain has the Guarded write and the Control record (`/home/user/org-brain/GLOSSARY.md`). It would add one small thing we do not state as a rule: look for the real source first, and mark an answer as imagined when there was none. His code does the first half and not the second.
- A small experiment that would show its use: not worth one.
- Recommended disposition: Superseded by today's technology, because current harnesses do all of it and also run and observe the command; keep "real source first, imagined only if absent, and marked" as a line of knowledge.

# Topic: Prompt templating and composition
- Posts and code read:
  - `posts/improved-templating-for-prompt-description-files-in-pen-el.txt:1-342`: "enable other prompts to inherit from a prompt the subsections without redefining them" (76-78)
  - `posts/d-ni-a-prompt-programming-templating-language.txt:1-129`: "dni-let creates scope around your code" (36)
  - `posts/using-emacs-prompt-functions-inside-other-prompt-functions.txt:1-262`: "I demonstrate chaining together prompt functions." (14)
  - `posts/yasnippet-combined-with-pen-el-controllable-prompt-generation.txt:1-185`: "the prompt is over-specified"
  - `posts/prompt-design-with-yasnippet.txt:1-235`: "a .prompt file was created from the selection of a raw prompt"
  - Prompt files read whole: `prompts/ada-1.prompt:1-5` ("include: Generic completion 50 tokens/1"), `generic-completion-50-tokens-1.prompt:1-20` ("prompt: \"<1>\""), `transform-code-3.prompt:1-44` ("subprompts:"), `add-comments-to-code-2.prompt:1-25` ("include: Transform code/3"), `generic-tutor-for-any-topic-2.prompt:1-42` ("metaprompt: |"), `invent-a-new-word-1.prompt:1-51` ("defs:")
  - `/home/user/research-corpus/gobbletown_prompts/README.org:34-260`: "It is =yaml= with a schema which is being actively developed."
  - `new/src/pen.el:1049-1100, 1470-1490`: "The last is overriding"; `new/src/pen-dni.el:1-108`; `new/src/pen-define-prompt-function.el:1336-1366`: "Combine the dni script with the prompt"
- What the author actually wrote: A prompt is a data file with named slots, and four ways to build one from others. `include` copies every key of a parent file and lets the child override. `subprompts` gives names to parts of the text so that a child can reuse the parts and change only the rest. A slot's default may itself be a call to another prompt, so the language of a text is detected before it is translated. D'ni is an ordered list of named values in which each may use the earlier ones and call prompts. The August post shows one inherited prompt working and says the link the model gave was "incorrect".
- Generalized idea: Keep a prompt as data with named parts; make variants by stating only what differs; compute a missing slot by another call.
- Evidence: Demonstrated, and in personal use: in the 254 files of our copy, 42 use `include`, 23 `subprompts`, 9 `defs`, 226 give examples. D'ni alone: prototype. No `.prompt` file in either copy has a `dni:` key; the only such uses I found are a draft in his notes and one sample file.
- Limits of 2021 that shaped it, and which remain: Gone: exact wording, delimiters and stop sequences chosen per model, which fill much of these files. Remaining: a change in a parent changes every child silently, and text from one slot is pasted in with no mark of where it came from. In his design slots and file fields are also evaluated as code, so a prompt file is a program with full rights.
- How it could be realized today: Plain functions or data files that fill typed slots, structured output between calls, and a hash of the *resolved* text.
- Where we already have it, and what it would add: The harness layers (`/home/user/org-brain/harness/README.md`, "How a step's harness is resolved"): components written once, reused by name, later layers adding, replacing or removing. We go further: `remove` exists, the resolved result is written to `harness/resolved.json` for review, and a grader prompt is named by its hash (`GLOSSARY.md`, Grader prompt). It would add slots with declared names, an example value each, and a default that says how to compute them; our instruction files are whole fragments without slots.
- A small experiment that would show its use: not worth one until two decision circuits share a shape; then write the second as "the first, except…" and count the lines restated and the slips a reader finds.
- Recommended disposition: Already covered by what we have, because the harness layers do inheritance and override with a reviewable result that Pen.el lacks; slots with an example value are worth remembering when circuits are written.

# Topic: Imaginary code sandboxes
- Posts and code read:
  - `posts/imaginary-code-sandbox-in-pen-el.txt:1-151`: "The imaginary sandbox doesn't care if it doesn't make pedantic sense. Most likely it will just do what you mean." (20-22)
  - `posts/purity-and-reality.txt:160-190` (part only): "imaginarily evaluating text in an imaginary coding playground" (175)
  - `new/src/pen-sandbox.el:1-4`: ";; pf-imaginary-code-sandbox/1" (two comments, no code); `new/src/pen-menu-bar.el:627`: "Run selection"
  - `new/config/pen/prompt-hist.el:12196-12200, 12721, 12743`: all seven recorded calls
  - The prompt file itself is in neither copy; its text is in the post (56-62) and in the call records.
- What the author actually wrote: The post is short and shows one thing. While reading a Haskell tutorial he selects a snippet, changes it, and asks the model what it would print, using the frame "Here's my code … I then ran it and it returned this". **Nothing is isolated or executed**; "sandbox" here means a place to play, not a safety boundary. He claims usefulness for experimenting while learning. The later philosophical post cites it as an example of prototyping without caring about the machine.
- Generalized idea: Ask for the *intended* result of code that cannot or need not run. The answer shows what the text suggests, not what a machine would do.
- Evidence: Prototype, lightly used: seven calls between 6 and 9 April 2022. The records are the best evidence on the idea and cut against relying on it (my checking):
  - `putStr "Shane"` gave "Shane": right.
  - A version joining an action to a string with `++`, which Haskell rejects as a type error, gave "Shane is cool" (12199). "Do what you mean" hides the very mistake a learner needs to see.
  - "area of circle where circumference = 20" gave 12.566 (12721). The true value is about 31.83.
  - An instance definition with nothing to print gave an invented value (12200), and one call rambled into a made-up forum post (12196).
- Limits of 2021 that shaped it, and which remain: Gone: running code in a real, isolated place was awkward inside an editor and is now routine for AI agents. Remaining: a predicted output looks exactly like a real one.
- How it could be realized today: Run the code. Predict only what cannot be run yet (a missing service, a step not built), mark each predicted value, and compare with the real run later.
- Where we already have it, and what it would add: Karant's `scenario-test` skill already walks a design "on reading and reasoning, not execution" and says it never replaces dry runs (`/home/user/awannaphasch2016/karant/.claude/skills/scenario-test/SKILL.md`). For real isolation, our step runners use a sandbox (`/home/user/org-brain/lib/graded-step.mjs`). It adds a clear counterexample: an imagined run repairs errors silently.
- A small experiment that would show its use: Give a current model 40 snippets, 20 with one planted error, and ask for the output; compare with real runs. Count planted errors reported as errors. Our hypothesis is that it repairs some silently. If it reports nearly all, the warning is out of date. Worth doing only if someone proposes to rely on predicted runs.
- Recommended disposition: Superseded by today's technology for code, because real isolated execution is cheap; the hazard it shows belongs beside the simulation idea (ideas-07-10.md, simulating before running).

# Topic: Universal file parsing
- Posts and code read:
  - `posts/universal-file-parser-in-emacs.txt:1-587`: "antlr seems to be fairly unreliable at parsing, or at least is too pedantic for this purpose." (50-51)
  - `posts/a-codex-unparser.txt:1-260`: "Far from perfect. But cool proof of concept." (192-193)
  - `posts/tree-sitter.txt:1-92`: "use tree-sitter to parse LMs, lazily/generatively" (29-30)
  - `posts/codex-is-reversible-computing-exemplified.txt:1-170` (in part): "Codex is non-deterministic forward and backward inference." (29-30)
  - `posts/explain-the-grammar-of-prolog-or-any-bnf.txt`, opening to first result: "I use Codex to explain a language's grammar."
  - `new/config/pen/prompts/prompts/nlp-unparser-generate-text-using-pos-tags-1.prompt:1-62`: "validator: \"grep -qP …\"" (56)
  - `new/scripts/semantic-parse:1-54` ("semantic \ parse"); `new/src/pen-tree-sitter.el:1-30` ("Install Tree-sitter grammars if they are absent.")
- What the author actually wrote: The parser post of April 2021 uses **no language model**, though the title sounds as if it might. It is a table that maps file type to an existing parser (GitHub Semantic, ANTLR grammars, converters for data files), taking the first that applies. One key press gives "a more abstract representation of what you are looking at", and pressing again goes a step further, for example from data to its schema. He wanted queries over code and prose too; the post shows no query, and prose is only wished for. The unparser post is a different thing: a prompt that writes a sentence from a list of word classes. He wishes for "a universal unparser" (19) and shows none.
- Generalized idea: Pick the right deterministic reader by file type and offer one command to go up a level of abstraction. For the way back, let a model generate and let code derive a check of the form from the input: the unparser's validator is a pattern built from the requested tags.
- Evidence: Parser: prototype with code, tied to his machine; the dispatch table is not in the latest Pen.el, only the one parser script and a tree-sitter set-up. Unparser: demonstrated with printed results, 41 calls, all on 23 Dec 2021 (UTC). The results show the check's limit: "(V)John (CC)and (NNS)Mary (VP)walked" (200) passes the form check with "John" tagged as a verb.
- Limits of 2021 that shaped it, and which remain: Gone: models were not used for this, and grammars were hard to obtain. Remaining: strict grammars fail on broken or mixed input, and a check of form says nothing about meaning.
- How it could be realized today: A grammar where one exists; a model with a stated output schema where none does; code to check form; Jev or a grader for meaning. Order: cheapest that suffices.
- Where we already have it, and what it would add: Our documents are read by code written for each kind (`/home/user/org-brain/lib/front-matter.mjs`, `lib/intake-validate.mjs`, `lib/architecture-validate.mjs`), and the planned validator's order (code, then Jev, then a model, an AI agent, a person) is the same dispatch. It would add only the trick of deriving the check from the request itself, which our structure checks already do in part: required sections are taken from the guideline text (`torSectionsFromGuideline`).
- A small experiment that would show its use: not worth one.
- Recommended disposition: Retain as knowledge, for two lessons: a table of exact readers beats one universal reader, and a check built from the request catches form and not meaning. The tool itself is superseded.

# Topic: Human-generated examples and prompt programming
- Posts and code read:
  - `posts/human-engine-for-training-pen-el.txt:1-94`: "The human engine substitutes a prompting API such as the OpenAI API with an actual human." (22-23)
  - `posts/combining-humans-with-ais-to-prompt-lms-with-pen-el.txt:1-80`: "This way, a human knows what they are trying to complete." (16)
  - `posts/pen-human-the-macro-to-run-code-with-a-human-prompter.txt:1-179`: "force Pen.el to use a human promptee instead of a LM" (14-15)
  - `posts/consistency-in-imaginary-programming-functions.txt:1-200`: "remembering the previous output" (15)
  - `posts/constraint-variables-for-imaginary-programming.txt:1-96`: "assertions on a 'partial function basis'" (21)
  - `posts/healthy-habbits-for-prompt-programming.txt:1-105`: "Train yourself, not just the AI" (a list of attitudes; nothing on examples)
  - `thesis:634-655`: "The third argument (if supplied) should be incorrect output (a counterexample)." (645)
  - `/home/user/research-corpus/gobbletown_examplary/README.org:1-120`: "Each line is a training example." (46); `new/src/pen-examplary.el:1-170`: "This is just generating training examples." (7)
  - `new/src/ilambda.el:447-459`: "Add examples to a prompt function"; `new/src/pen.el:1979-2005`; `new/src/pen-define-prompt-function.el:1515-1558, 1817-1841`: "add previous - used as an example"
- What the author actually wrote: The post titled "for training" **never explains any training**: in 47 words by its own count it says a person can answer in place of the model. The macro post gives the reasons as being offline or debugging. Examples are treated elsewhere. The consistency post puts the previous question and answer before the next question, so that a colour comes back in the same format. The Examplary language declares a function by input and output pairs and lets an external tool supply correct outputs. "Training" in his vocabulary mostly means putting examples into the prompt, not changing a model.
- Generalized idea: An accepted answer becomes the example for the next call of the same kind. Who wrote it, a person, a tool or a model, does not matter to the mechanism, but matters to its worth.
- Evidence, claim by claim:
  - A person answering through the ordinary call: demonstrated, and in personal use (544 records with the engine "Human", 12 Dec 2021 to 8 Aug 2025; some will be the automatic fallback when offline).
  - Reusing the previous answer: demonstrated, in personal use. 55 stored histories hold 239 saved prompts.
  - Stating a right answer by hand (`iassert`, `pen-train-function`): prototype, unfinished. His notes say "TODO Finish =iassert=" (`new/config/pen/documents/todo.org:10693`). See missing-code.md, item 5.
  - A person's answers as training: proposed. By reading, a person's answer would be saved like any other where `prepend-previous` is on, because the saving code does not look at the engine. I found no such run and no statement that he meant it.
- Limits of 2021 that shaped it, and which remain: Gone: examples were the main way to fix a *format*. Remaining: an example carries judgement that is hard to state, and a wrong one is copied. His own store shows it: "Toyota Tarago costs $3000", a made-up price, stands as the pattern for the next question. The mechanism keeps whatever came last, right or wrong.
- How it could be realized today: Keep examples with who confirmed them; show a judge a few confirmed ones that match the case; use others only to test. Never feed back an unconfirmed answer.
- Where we already have it, and what it would add: Known verdict, Rater, Grounded case and Calibrate (`/home/user/org-brain/GLOSSARY.md`; `lib/known-verdicts.mjs`). Ours is stricter: only a person allowed to confirm makes a known verdict, and every rater's kind is kept. We use confirmed examples to *test* a grader, not to *show* it. It would add the second use, which needs separate items for each, or the test is spoiled.
- A small experiment that would show its use: One grader, three arms: no examples; four confirmed verdicts of the same kind shown; four of the grader's own unconfirmed past verdicts shown. Test on known verdicts held out from all arms, three runs each. Against the idea: confirmed examples do no better than none. Against his mechanism: unconfirmed ones do worse. Our calibration set is six items and six traps today, too small, so it must grow first.
- Recommended disposition: Incorporate into an existing mechanism (the calibration set and its known verdicts), because we already hold confirmed examples with their authors; showing them to a grader should wait for the experiment above.

## What I am least sure of
- Recordings: every "demonstrated" rests on printed text, code or the call history, never on a recording.
- Records with the engine "Human" do not say whether a person typed an answer or cancelled.
- The `.prompt` counts come from the January 2022 copy; the copy inside the latest Pen.el gives nearly the same (45 `include`, 26 `subprompts`, 10 `defs`).
