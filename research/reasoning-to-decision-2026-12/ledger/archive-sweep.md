# Sweep of the archive for ideas not yet named

Coverage: 213 posts. 48 were set aside before reading (cited in `out/` as `text/posts/...`, or starting posts of the three readers working now). I read 87 in full. 78 were not read beyond the digest. The search given to me misses posts cited in the short form `posts/<slug>`: 12 of my 87 and 3 of the 78 turned out to be cited that way. They are marked below.

"Read in full" means the article text. I left out bare line numbers and the share links after each article, and very long single lines were cut. Recordings linked from the posts could not be seen. Paths are relative to `/home/user/research-corpus/`. "Demonstrated" means the post prints a result or the author reports a working demonstration; no post here measures anything beyond a handful of cases.

## Ideas found

### Each missing input names the judgment that supplies it
- Post: `text/posts/using-emacs-prompt-functions-inside-other-prompt-functions.txt:14-22, 193-203`: "FROM is automatically detected by the pf-get-language prompt function." Also `text/posts/pen-tutorial.txt:617-625, 825-928`: "to acquire the values of optional parameters that were left out".
- What the author wrote: A translation operation needs a source language, a target language and a phrase. Its definition says, for each input, how to get the value if the caller left it out: run another prompt that detects the language, take the selected text, or ask the person. The first expression tries the model and falls back to asking the person when it returns nothing.
- Generalized idea: An operation declares its inputs and, for each, an ordered list of ways to obtain it, so composition follows from what is missing rather than from a workflow written in advance.
- Evidence: demonstrated (working definitions and a demo; one chain of two prompts).
- Bearing on us: A direct way for decision gates to compose into a decision circuit: a gate that lacks an input opens the gate that supplies it, and a person is the last resort. It adds what our gate text leaves open, namely where "the present state and context" comes from.
- Worth a closer look: yes, it is the smallest composition rule in the archive. What needs study is what it lacks: the detected value is passed on with no confidence and no mark that it was guessed.

### Break a passage into parts joined by a closed list of relations
- Post: `text/posts/discourse-analysis-with-codex.txt:24-34, 112-146, 172-194`: "it understands how to break down language into those relations".
- What the author wrote: The author puts one published theory of coherence (Wolf and Gibson) into a prompt as a table of ten relations, each with its signal words: cause-effect, violated expectation, condition, similarity, contrast, temporal sequence, attribution, example, elaboration, generalization. The model splits a text into segments and names the relation between them. The one printed result labels two sentences as a temporal sequence.
- Generalized idea: The step from free text to structure can be a series of choices from a small published list of relations between parts, instead of one open request to "decompose".
- Evidence: prototype (one printed example, an easy one; the theory is the book's, not the author's).
- Bearing on us: Our conclusion, not the author's: "condition", "cause-effect" and "violated expectation" are the marks in a stated intent that point to a gate, a dependency and an exception. Each label is a fixed choice, so it is a question Jev could answer, and the relation names belong in the curated vocabulary.
- Worth a closer look: yes, it addresses the piece we lack most, a mechanism from intent to a circuit, and it is cheap to test on real requests with known decompositions.

### A translated intent can pick up limits nobody stated
- Post: `text/posts/generate-sourcegraph-queries-with-pen-el.txt:80-117, 135-143`: "Recent changes to readme files".
- What the author wrote: A prompt with worked examples turns a plain request into a query that a code search engine can run. For the request quoted, all three printed results are well formed, and all three contain `repo:^github\.com/sourcegraph/sourcegraph$` and `after:"1 week ago"`. The author does not comment on this.
- Generalized idea: When intent is translated into something executable, compare every condition in the result with the request; a condition with no source in the request was added by the translator.
- Evidence: demonstrated for the translation (one request, results not run). The added limit is our reading of the printed output: the request names no repository, and the worked examples do.
- Bearing on us: Checking an intent against its executable form needs two questions: is everything asked for present, and was anything added. "Recent" becoming one week may be a fair reading; the repository is not. The second question suits a validator, one condition at a time.
- Worth a closer look: yes, it is a concrete failure of the very step we are after, and the check is simple.

### Infer the subject first, then define the word
- Post: `text/posts/arbitrary-keyword-extraction-with-gpt-3-pen-el-and-emacs.txt:14-20, 126-136`: "defining a word with the context which is given by the keyword extractor". The contrast is `text/posts/an-lsp-server-for-codex.txt:77-111`, where hovering over "The Anatomy of a Monad" gives "The smallest unit of matter that exists."
- What the author wrote: In the August post the surrounding text is spell-corrected, keywords are drawn from it, and they become the topic handed to the definition prompt. In the October post each word is defined alone, and "Monad" and "Anatomy" get senses that do not fit the title. The author prints that output without criticizing it.
- Generalized idea: Looking up a meaning is two decisions, which subject we are in and which sense applies there, and skipping the first gives a confident wrong sense.
- Evidence: prototype for the topic step (code shown, no definition printed with it); demonstrated for the failure without it.
- Bearing on us: Bears on the curated dictionary and the book of questions: the first question to a reader should settle the setting, and an entry's examples in several contexts are what the second choice picks from.
- Worth a closer look: yes, it can be tested on our own words that carry several senses.

### What guards a boundary must stand inside it
- Post: `text/posts/a-prompting-lsp-server-for-any-language-or-context-using-large-language-models.txt:27-53`: "does not obscure it before sending to the server". Related: `text/posts/hiding-personal-information-with-openai-codex.txt:14-16, 65-86`; `text/posts/pen-el-for-privacy.txt:16-36`.
- What the author wrote: The person should control what is sent to a model, how much, and to which model, with a preprocessor that can hide or falsify parts. The author then admits that the prompt for hiding personal details sends those details to the remote model in order to have them hidden.
- Generalized idea: A check on whether something may pass a boundary must run on the near side of it, so the choice of judge is limited by what the judge is allowed to see.
- Evidence: prototype (the preprocessor hook and the hiding prompt exist; the flaw is stated by the author, no safe version is shown).
- Bearing on us: Adds a condition to the validator's order of code, Jev, model, AI agent, person: "cheapest thing that suffices" must also mean "permitted to see this input".
- Worth a closer look: yes, as one rule in the validator's design rather than as a research topic.

### Later steps see only the previous step, and drift from the source
- Post: `text/posts/spelling-correction-on-ocr-results-of-historical-documents.txt:134, 139-221`: "habits that fill what they supposed are their basic needs".
- What the author wrote: One prompt repairs badly scanned text and a second corrects its spelling or grammar. The printed results after the second step are fluent, and contain "basic needs", which is in neither the scanned text nor the printed results of the first step alone. The author presents them as results and does not discuss the drift.
- Generalized idea: In a chain of judgments, each step can improve the form while losing the content, unless a later step is given the original and not only its predecessor's output.
- Evidence: demonstrated (one text). The cause is not settled: the first step's output for those runs is not shown, so the first step may have introduced the phrase.
- Bearing on us: A warning for composing gates into circuits and for the grade-and-revise loop: the checker needs the original input beside the final result.
- Worth a closer look: yes, a small experiment (checker with and without the original) would show how much it matters for us.

### Replace a repeated judgment by a script made from one worked pair
- Post: `text/posts/codex-for-generating-textual-transformations.txt:14-22, 108-115, 183-204`: "it's wasteful to continually prompt for the same transformation". Also `text/posts/generate-transformative-code-with-codex.txt:14-19, 102-128, 175-217`.
- What the author wrote: If you expect to run a formatting change many times, ask once for a script instead of asking each time for the result. The prompt holds an input, the wanted output, instructions and a language. In the second post a before-and-after pair yields four candidate `jq` programs; the author marks one as bad and shows another working on real input.
- Generalized idea: Expected repetition decides whether to infer an answer or build the thing that gives answers, and the worked pair that specified the thing can also test it.
- Evidence: demonstrated for the second post; prototype for the first (demo not visible). The line "Test the program" is text inside the prompt: nothing runs the candidate against the pair automatically.
- Bearing on us: Close to ideas 3 (imaginary macros) and 19 (interchangeable mechanisms). It adds the trigger, the expected number of uses, and fits the maturity ladder and "never spend an LLM where a script suffices".
- Worth a closer look: yes, but as an addition to ideas 3 and 19, not as a separate study.

### The state of the thing decides which choices are offered
- Post: `text/posts/context-menus-based-on-gpt-3.txt:14-16, 23-33, 220`: "use it as a test inside emacs to suggest further functions". Also `text/posts/auto-suggest-tooling-to-handle-ports-on-a-network.txt:14-20, 383-432, 470-480`.
- What the author wrote: The menu entry "Convert Haskell to Clojure" appears only if a prompt judges the selected text to be Haskell. The author then shows a "faster and more impressive version" that makes the same test with an ordinary language-detection package. In the second post, open ports on a host are looked up in a table and only the matching programs are offered for the person to pick.
- Generalized idea: Each choice carries its own condition of eligibility, tested against the present state before anyone is asked to choose.
- Evidence: demonstrated (code for both; recordings not seen).
- Bearing on us: The narrowing step before a gate: a few eligible options reach Jev or a person, not all of them. It also shows one judgment moving from model to code behind the same condition.
- Worth a closer look: yes, together with idea 17 (capability discovery), which finds candidates but says less about eligibility.

### Generate freely, then keep only what exists
- Post: `text/posts/search-the-web-with-codex.txt:25-41, 93-119, 134-166`: "then validating those URLs by pinging the server". Also `text/posts/the-imaginary-web-with-codex.txt:60-68`.
- What the author wrote: The model proposes web addresses for a passage, a tool extracts them, and a script keeps those that answer. The author notes that this check makes it slow. Taking out that one check, with the prompt otherwise the same in purpose, gives the "imaginary web", where addresses need not exist.
- Generalized idea: Let a model propose from memory and let the world refuse; whether a result is real or imagined then depends on one named check.
- Evidence: prototype (the script is shown, no list of results before and after).
- Bearing on us: Fits "candidate capabilities must be checked against actual ones" and the graded rules. Its limit matters more: the check shows that an address exists, not that it is about the passage.
- Worth a closer look: no, the principle is already in ideas 13 and 17; keep the existence-is-not-relevance example.

### A definition that carries its own quality measure and reference program
- Post: `text/posts/fictional-statements-of-remorse-with-gpt-3.txt:215-233`: "returns a 0-1 decimal value representing the quality of the generated output".
- What the author wrote: Comments in a prompt file describe fields for an outside command that "may be used to perform the same task" and "can be used to train the prompt", a script that scores output from 0 to 1, a script that decides whether output is valid and receives the quality script as an argument, and a number of test runs.
- Generalized idea: What an operation means, how good a result is, when it is acceptable, and an independent program that does the same job are all kept with the definition.
- Evidence: proposed. The script names are placeholders ("my-quality-checker-for-this-prompt.sh"), and I found neither script field in the source, scripts or docs of our Pen.el snapshot. `external` commands do appear in prompt files.
- Bearing on us: Grader, threshold, known verdicts and calibration already exist with us, but apart from the definition they serve. The new part is the bundle, and scoring kept separate from accepting.
- Worth a closer look: yes, as a checklist of what a decision gate's definition should hold; it extends idea 8.

### Turn work done by hand into a callable operation as it happens
- Post: `text/posts/create-external-prompt-commands-with-pen-el-interactively.txt:14-16, 104-117`: "The function is automatically recorded after performing some interactive editing".
- What the author wrote: While a person works in the editor, each prompt they run is recorded as a command line with its function name and arguments. The same operation can later be run outside the editor, with other arguments, or to get all candidate results as data.
- Generalized idea: Reusable operations can be collected from the record of actual use instead of being designed first.
- Evidence: demonstrated (the recorded command and its reruns are printed).
- Bearing on us: Bears on the maturity ladder (ad hoc, then skill) and on our records and runs: judgments that recur in the record are candidates for a gate. What the post records is one call, not a sequence or the reason for it.
- Worth a closer look: yes, because we already keep the records it would draw on.

### Stop inside an inference and let a person choose the next part
- Post: `text/posts/multi-part-prompts.txt:22-49`: "the line will be completed and you will be able to select from some possible completions there". Used in `text/posts/chatting-about-code-snippets-with-imaginary-helpers-in-emacs.txt:354-361`.
- What the author wrote: A mark inside a prompt makes the model propose several completions for that line. The person picks one, and generation goes on with the pick as part of the text. In the example the person settles the topic before the model names experts on it.
- Generalized idea: Put the person at the one point where a choice steers everything after it, instead of asking them to judge the finished result.
- Evidence: prototype (format and prompts shown; the chats are in recordings).
- Bearing on us: A finer placement of a person than idea 12, where a person supplies the whole answer, and than our gate at the end of a step. Relates to "narrowed step by step".
- Worth a closer look: yes, briefly: which early choice in a step most often causes a later "revise" can be read from our own gate records.

### A subject is given by its place in the map
- Post: `text/posts/gpt-3-for-building-mind-maps-with-an-ai-tutor-for-any-topic.txt:27-31, 332-377, 438-493`: "answer questions within that context". Also `text/posts/gpt-3-assistants-for-emacs-modes.txt:138-139`: "We supply the parent node as the context to the function."
- What the author wrote: In a mind map, the chain of parent topics is passed with the current topic when asking a question or asking for subtopics. The names of subtopics already present are passed too. Suggestions become children only when the person picks them.
- Generalized idea: Position in a structure is ready-made context, and what is already there limits what may be added.
- Evidence: demonstrated (code shown; recordings not seen).
- Bearing on us: A cheap way to supply context when proposing a new word for the vocabulary: its parents, its siblings, and a person who admits it.
- Worth a closer look: no, useful practice rather than a principle to study; ideas 6 and 16 cover context for a definition.

### A map in which interchangeable operations become visible
- Post: `text/posts/gpt-3-for-building-mind-maps-with-an-ai-tutor-for-any-topic.txt:495-497`: "a graph format where fungible prompts can be noticed". Also `text/posts/an-operating-system-based-on-gpt-3.txt:21-25, 50-56, 65-67`: "recall exactly where I am substituting GPT-3 within my scripts".
- What the author wrote: The plan is to link prompt files into a graph so that ones able to replace each other stand out. Separately, the author keeps a map of every place in their scripts where the model does a job, and one setting turns the model off, whereupon the summarizer uses an ordinary program.
- Generalized idea: Keep one register of every point where something is inferred, what else could do that job, and what happens when the inference is unavailable.
- Evidence: proposed for the graph; demonstrated for one switch (summarizing).
- Bearing on us: Idea 19 covers the exchange itself. The inventory is the added part, and we have no registry of capabilities or of judgment points.
- Worth a closer look: yes, since listing where judgments are made today would have to come before replacing any of them.

### Repair from a real checker's report
- Post: `text/posts/autofix-code-with-codex.txt:14-18, 105-115, 119-182, 248-269`: "the error messages are automatically taken from the running LSP server".
- What the author wrote: The errors found by an ordinary language server are put beside the code in a prompt that asks for the fix. Two printed fixes remove the syntax error and differ from each other in the start number of a count. The author heads the second "Fixed?".
- Generalized idea: Let a dependable mechanism find the fault and a flexible one propose the repair.
- Evidence: demonstrated (one broken function; the post does not show the checker being run again on the result).
- Bearing on us: The same division as the grade-and-revise loop, with code as the grader. It shows why passing the checker is weaker than meeting the intent.
- Worth a closer look: no, already covered by what we have.

### A model will define a word that nobody uses
- Post: `text/posts/define-made-up-words-with-davinci.txt:62-64, 103-202`: "Given a word, even a fake one, come up with a definition".
- What the author wrote: For the invented word "surrealeptitious" the model gives several dictionary-style definitions with example sentences. The author sorts them into "correct" ones and ones with "Too much surreptitious; Not enough surreal", judging by whether both source words are present.
- Generalized idea: A fluent definition is no evidence that a word has a shared meaning, and several fluent definitions that disagree are evidence that it has not. (Our conclusion; the author treats it as play.)
- Evidence: demonstrated (one word, several outputs).
- Bearing on us: A cheap probe for the curated vocabulary: ask for a definition several times without our entry and compare. Close agreement suggests the word needs no entry of ours; scatter suggests it does. Related to Karant's semantic conformance.
- Worth a closer look: yes, as a small test for choosing entries, with an invented word as the control.

### A definition states how it is to be translated
- Post: `text/posts/translating-prompts-i-e-nlp-tasks-with-gpt-3-and-pen-el.txt:14-20, 55-59, 93-123, 337-378`: "encode into your prompts information on how to translate it".
- What the author wrote: A prompt file names its language, its topic and the translator to use. A function then translates the prompt, title, documentation, variable names and examples, and leaves the other fields alone. The two printed French versions word the same definition differently.
- Generalized idea: Separate what may change with language from what must stay fixed, and record the rule for changing it with the thing itself.
- Evidence: prototype (one prompt, English to French; no check that the translated prompt behaves the same).
- Bearing on us: Bears on vocabulary entries used in more than one language: the entry's identity stays and its wording varies, which is SS Automation's sameness testing.
- Worth a closer look: no, unless we decide to keep the vocabulary in several languages.

## Read in full and found to hold no idea for us

Already used by another reader, found only after I had read them (cited as `posts/<slug>`); nothing to add:
- `codex-is-reversible-computing-exemplified`: ideas 2 and 7.
- `ink-el-a-file-format-to-encode-provenance-for-intelligibility`: idea 11.
- `select-function-with-signature-help-from-nl-using-codex`: idea 17.
- `prompts-to-search-for-functions-in-pen-el`: idea 17.
- `inquiring-codex-about-pharaohs`: idea 5, including its failure.
- `an-exposition-of-pen-el-s-imaginary-interpreter`: idea 10.
- `an-imaginary-linter-with-codex`: idea 10, including its counts.
- `comparing-imaginary-prolog-interpreters`: idea 10.
- `imaginary-prolog-interpreter-with-codex`: idea 10; 35 words.
- `imaginary-interpreter-from-complex-term`: idea 10.
- `imaginary-code-sandbox-in-pen-el`: idea 10.
- `pen`: introduction and journal of the tool; cited under idea 10.

Not cited by anyone when I checked:
- `a-conversable-subject-matter-expert-for-whatever-you-re-looking-at`: role play with an expert the model names; no check of expertise.
- `a-prompt-to-christen-name-things`: nicknames for a car.
- `a-suite-of-default-functions-for-pen-el`: key bindings and settings.
- `autocompleting-anything-with-gpt-3-in-emacs`: completion tool; mentions a shared prompt server only in passing.
- `beyond-the-boundaries-of-paradigms`: speculation on kinds of language and on acting from a simulated future; nothing worked out beyond ideas 7 and 10.
- `book-review-with-codex`: fluent invented synopses of an unread book; a known failure, no method.
- `complete-cloze-prose-and-cloze-code-with-openai-and-pen-el`: filling a gap between two texts; a model feature.
- `continuum`: imagined continuations of a terminal; two sections contain only "…".
- `creating-a-playground-for-gpt-3-in-emacs`: first version of the tool, marked outdated by the author.
- `cterm`: 28 words pointing to another post.
- `demo-of-explain-a-file-4-prompt-explain-any-file`: demo; the explanation it prints is doubtful.
- `describe-haskell-types-with-codex`: demo of describing a signature.
- `emacsconf-2021-imaginary-programming`: talk proposal; the talk itself is already covered.
- `explain-a-file-s-contents-with-codex`: demo.
- `exploring-neuralink-concepts-with-gpt-3`: notes on another subject.
- `generate-yasnippet-templates-with-codex`: demo.
- `generating-grammars-with-codex`: demo; the grammars are unfinished and untested.
- `generating-perl-one-liners-using-gpt-3-and-pen-el`: explains prompt fields; the author says none of the outputs did the job.
- `gpt-3-like-the-thing`: a novel compared with GPT-3; prerequisites ("critical path") appear only as a quotation.
- `guess-the-function-name-with-codex`: demo of naming code; one of four guesses is wrong.
- `healthy-habbits-for-prompt-programming`: personal advice, 143 words.
- `how-to-use-with-codex`: demo of usage examples.
- `imaginary-chimera-languages-with-codex`: mixing two languages; a curiosity with a guess about delimiters.
- `imagine-a-project-with-codex`: scaffolding demo; ideas 13 and 15 cover its parts.
- `language-agnostic-code-generator-in-pen-el`: templating; idea 14.
- `math-to-natural-language-with-codex`: demo; its four readings of one formula differ, without comment.
- `multiple-pen-el-daemons-for-asynchronous-llm-prompting-from-an-lsp-server`: running requests in parallel.
- `nix-hydra-ci`: 2020 notes from another project's manual.
- `nlq-information-queries-in-pen-el`: question-and-answer demo; some answers are wrong.
- `nlsh-upgrades`: script listing.
- `parallelization-for-pen-el-exuberant-completions`: a setting for parallel requests.
- `pen-el-for-vim-and-the-bash-interop-selecting-candidates-with-fzf`: picking a completion in another editor.
- `pen-el-host-interop-and-client-server`: calling prompts from the shell; caching is idea 18.
- `pen-el-tutorial`: set-up guide.
- `pipify`: shell utility without a model.
- `prompt-design-with-yasnippet`: how to write a prompt file.
- `proxying-with-pen-el`: network setting.
- `quick-fix-code-with-codex`: demo.
- `simply-complete-selection`: the model decides when it is finished; our ruling that the doer does not accept its own work speaks against it.
- `tcl-expect-for-pen-el-automating-complex-terminals`: terminal scripting; generated expectations are a plan in one sentence.
- `the-codex-quine`: a program that rewrites itself in another language; marked unfinished, mostly a code listing.
- `tmux-for-pen-el`: reading text off the screen.
- `tmux-integrated-gpt-3-stack-exchange-and-google-code-help`: opens several sources of help side by side; answers are not compared.
- `transforming-prose-and-code-in-a-generic-way`: one prompt that takes the change as an argument; idea 4 already uses its prompt.
- `tree-sitter`: learning notes; one sentence on parsing a model's output as it is generated.
- `trying-bigscience-t0pp-with-pen-el`: trial of one model.
- `universal-syntax-highlighting-for-pen-el-nlsh-and-imaginary-interpreter`: colours.
- `yasnippet-combined-with-pen-el-controllable-prompt-generation`: code fills in details a prompt should not fix ("over-specified"); idea 14.
- `zero-shot-nlp-in-clojure`: classification among given labels with scores, from another author's article; Jev already does this for us.

## Not read beyond the digest

78 posts. The kinds are judged from the digest's first lines only, so an idea further down any of them would have been missed. Three are cited by another reader in the short form: `alephalpha-for-alttext` (ideas 11 and 17 file), `an-emacs-imaginary-interpreter-with-history-completion-and-evaluation` and `demo-of-imaginary-interpreters-with-pen-el` (ideas 7 and 10 file).

- Demos of a single prompt or of code help: `a-git-commit-message-generator-with-codex`, `a-syntax-corrector-with-codex`, `equations-with-codex`, `explain-solidity-code`, `translating-haskell-to-clojure-with-gpt-3`.
- Set-up, support and release notes for Pen.el and its engines: `pen-el-installation-from-scratch`, `gui-support-for-pen-el-docker`, `goose-support-for-pen-el`, `pen-vim-improvements`, `feedback-from-testing-aix-gpt-j-api-in-pen-el`.
- Tours and recordings of features described elsewhere: `gpt-3-codex-for-everything-using-pen-el`, `demo-of-lookingglass-v1-0i`, `pen-el-v2-0`, `demo-of-org-brain-with-pen-el`, `pen-el-has-a-demo-menu-for-learning-its-usage`.
- Play, chat with characters, images and art: `generating-pickup-lines-with-gpt-3`, `trying-out-the-grand-mac-but-talking-to-imaginary-ronald-mcdonald`, `more-interactive-imaginary-infocom-games`, `describing-melee-s-paintings-with-alephalpha`, `who-s-line-is-it-anyway-with-gpt-3`.
- Religious, literary and personal writing: `spiritual-warfare`, `the-eight-beatitudes`, `astral-projection`, `a-mad-tea-party`, `exterminating-angel`.
- General programming and reading notes, some from before 2021: `setting-up-lsp-with-emacs-attempt-2`, `creating-a-clojure-app-with-terraform-and-aws-cloud`, `network-exploration-with-nmap-and-emacs`, `ryan-ong-nlp-365`, `openai-api-for-nlp`.
