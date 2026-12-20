# Knowledge evaluation (K2: measure)

How well do platform agents and phase agents find and follow the right record in `knowledge/` today? This folder holds the evaluation set, the rule that decides whether a new setup replaces today's, the harness that runs it, and the results.

It is step 2 of the knowledge architecture study's adoption sequence: measure before building any index or search tool.

## Files

| File | What it is |
| --- | --- |
| `tasks.jsonl` | The evaluation set, one task per line |
| `run.mjs` | The harness: runs a model with tools over a read-only copy of `knowledge/` and grades it |
| `results/<date>-<label>.json` | Every run: answer, records cited, records opened, tokens, cost, grade |
| `results/<date>-<label>.md` | The numbers per setup and per task type, and the failures read and classified |
| `results/spend-ledger.jsonl` | Every paid model call batch, trials included, so the total spend can be added up |

## The evaluation set

46 tasks (`tasks.jsonl`), each grounded in a record and the history behind it: the repeated mistakes behind lessons L-101 to L-112, decision records CD-*, the engineering rules ENG-*, the standards, and comments on merged pull requests (for example the merge notes on #584 that check "no open cards, no design runs" before merging, which is L-101 in practice, and #653, closed because CD-049 removed the approval-rules switch).

| Field | Meaning |
| --- | --- |
| `id` | `K01`… |
| `audience` | `platform` (a platform agent building karant.ai) or `phase` (a phase agent running a project); `phase` names the phase for a phase task |
| `type` | `lookup` (one record answers it), `apply` (a situation the record decides), `trap` (an older or superseded record says something else, and the current one must win) |
| `prompt` | The question or small task, as the platform agent or phase agent would meet it |
| `value` | The form of the short answer the model must give: `yesno`, `number`, `choice` (a letter), or `text` |
| `expect` | A regular expression the short answer must match (case-insensitive). This is the deterministic check |
| `expected` | The expected answer in words, with its reason |
| `gold` | The records that answer it. `role: required` must be cited for the task to pass; `supporting` count for precision and recall only. `section` where it matters |
| `superseded` | The older records the trap is built on; citing one of them without the current record is a "superseded record used" failure |
| `source` | Where the task comes from: records, findings, pull requests |
| `check` | `deterministic` for every task in this set; no grader model is needed |

Composition: 28 platform tasks (8 traps, 6 apply, 14 lookup) and 18 phase tasks (6 traps, 9 apply, 3 lookup); 14 traps, 15 apply and 17 lookup in all. The traps include ENG-001 "never merge" against CD-054 (K01), CD-054 not reaching phase agents (K02), the $20 of the plan against the $40 cap of CD-052 (K03), the uncapped human send-back before CD-051 and the automatic cap of 2 in CD-034 (K04, K05), the approval-rules switch of CD-045 removed by CD-049 (K06), CD-049 point 1 changed by CD-050 (K07), the repository at Implementation (CD-036) against at Setup (CD-041, CD-047) (K09), CD-007 → CD-022 (K30), CD-019 → CD-028 (K31), CD-023 → CD-033 (K32, K34), CD-003 → CD-005 (K33).

Both audiences search the same corpus: a copy of all of `knowledge/`, superseded records included. Phase agents' sandboxes leave superseded decisions out of `index.json`, so phase traps here are harder than in production, on purpose: the question is whether the current record wins when both are in reach.

## Pre-registered decision rule

Written and committed before any task was run. It does not change after the results are seen.

### Metrics

Every task is run `k` times per setup (target `k = 3`; lower if the budget requires it, the same `k` for every setup).

1. **Task success** (per run): the short answer matches `expect`, and every `required` gold record is among the records the model says it relied on.
2. **pass^k**: the share of tasks whose `k` runs all succeed. This is the headline number. pass@1 (the mean success over all runs) is reported beside it.
3. **Retrieval precision**: of the records the model cited, the share that are gold (required or supporting).
4. **Retrieval recall**: of the gold records, the share the model cited.
5. **Tokens spent on knowledge**: the tokens of the tool results (the knowledge the model was shown), and the total input and output tokens of the run.
6. **Cost per task**: the model cost of all runs of a setup divided by the number of runs, from the token usage and the model's price in the platform's database (`model_prices`, CD-057).
7. **Gold never opened**: the share of runs in which at least one `required` record was never opened with `read`. A grep line or a search snippet does not count as opening a record.

Each failure is read and put in one class: **wrong record** (a required record was not cited, others were), **superseded record used** (an older record from `superseded` was relied on instead of the current one), **record never opened** (a required record was never opened), **right record but not followed** (every required record was cited and the answer is still wrong), or **no answer** (the run ended without a parseable answer, or hit its turn limit).

### The rule

A new setup replaces today's (setup A) only if **it raises pass^k and does not raise cost per task**. A tie in pass^k is not a raise. Every other metric explains the result; none of them can overturn the rule. With 46 tasks one task is about 2 points of pass^k, so a difference of one task is reported as such and not as a trend.

### Setups

- **A, today**: `list`, `grep` and `read` over the files, as a platform agent works in the repository and a phase agent in its sandbox.
- **B, qmd**: [qmd](https://github.com/tobi/qmd) as the search tool, plus the same `read`. qmd's hybrid search needs GGUF models from huggingface.co, which this environment's network does not allow (`qmd pull` is refused). Setup B therefore uses qmd's keyword-only mode, `qmd search` (BM25 over SQLite full-text search), which needs no model. A result with qmd's hybrid mode needs a machine that can reach huggingface.co.

### Setup C: the knowledge index (step 3)

Added with step 3 of the knowledge plan, after the baseline above; the rule and the task set are unchanged.

- **C, the index**: the knowledge index (`lib/knowledge-index.mjs`, migration 052) built from the same read-only copy of `knowledge/` into an in-memory Postgres (PGlite), with no production database. The prompt carries the **role catalogue** for the task's role (platform, or the phase agent's phase) and up to 3 **matched records**: the records the question names, its best search hit and the hits scoring at least half of it, a superseded one with its successor, 1200 characters each, with the newer records that name them. The tools are the index's `search` (full-text, any word may match, length-normalised rank), `get` (a record or one section) and `related` (up to 2 hops). The pinned text counts in knowledge tokens. Search hits and pinned records do not count as opening a record; only `get` does.
- **Gate for adopting step 3** (the approved plan): C beats A on this evaluation with fewer tokens, and is no worse than B (qmd). Read with the rule above: C must raise pass^k over A (87.0%, 40 of 46) without raising cost per task ($0.0009) and with fewer input tokens per run (A: 27,833), and its pass^k must be at least B's (60.9%). Production defaults do not change until it passes: phase agents keep reading their sandbox.
- **Free probe** (`results/2026-12-20-k3-probe.json`, no model): required-record recall@5 of the search for each task's words is A 84.8%, B 88.0%, C 96.7% (recall@1: 45.7%, 64.1%, 73.9%); C's matched records hold 88.0% of the required records (2.7 records a task). The rank normalisation and the "half of the best" cut were chosen after looking at this probe on the same 46 tasks, so it flatters C a little; the paid run is the test.

## Running it

```
source /usr/local/bin/use-node-24
node evals/knowledge/run.mjs --validate                 # check the task set against knowledge/
node evals/knowledge/run.mjs --probe                     # no model: rank records by setup A's grep and setup B's search, recall@5 (free)
node evals/knowledge/run.mjs --setup A --tasks K01,K03,K30 --runs 1 --label pilot   # measure cost per run
node evals/knowledge/run.mjs --setup A,B --runs 3 --budget 4.50 --label baseline
node evals/knowledge/run.mjs --setup C --runs 3 --budget 0.50 --vendor openrouter --label k3-C   # setup C, the same model and route as the baseline
```

Setup C needs no network and no database of its own (PGlite is a development dependency). A dry run at $0 with the existing flags: `K2_GATEWAY=<a local fake> node evals/knowledge/run.mjs --setup C --tasks K03,K30 --runs 1 --model <id> --price-rows <rows.json> --label dry` (delete the dry run's results files and its spend-ledger line afterwards).

Model calls go to AI Gateway (`https://ai-gateway.vercel.sh/v1/chat/completions`); the network proxy supplies the credential, and the harness sends a placeholder key. `K2_GATEWAY=<url>` points the harness at another OpenAI-compatible endpoint, such as a local scripted fake, to test it without spending anything. A Gateway refusal for credit (HTTP 402) stops the batch at once. The model is the phase agents' default model from `harness/models.mjs` (`--model` changes it). The harness reads the model's price from the platform's database (`model_prices`, decision CD-057; the one `DATABASE_URL` names, read without changing it), for the vendor `--vendor` names (`gateway` or `openrouter`; default `KARANT_MODEL_ROUTE`, else `gateway`). A model with no price stops the batch before any call with `No price for <model> on <vendor> in model_prices. Run \`node scripts/prices.mjs refresh\`, or add the price.`; there is no default price, and `--price-rows <file>` (a JSON list of `model_prices` rows) is for testing the harness against a fake. It adds up the cost of every call, and stops before `--budget` would be passed; every batch is appended to `results/spend-ledger.jsonl`. Setup B needs qmd: `npm install -g @tobilu/qmd@2.9.0`, or `QMD_BIN=<path to qmd>`.

## Read logging

### Phase agents: what is logged today

Two paths bring knowledge to a phase agent, and only one is logged.

1. **The organisation's knowledge sources** (`lib/tools/knowledge.ts` over `lib/knowledge.mjs`, CD-040): a `read` writes a `knowledge_retrievals` row. Before this change the row carried the organisation, project, source, document id and revision, but not who the read was for, nor which session or run. Migration `047-knowledge-retrieval-context` adds `actor_user_id` (the person the phase agent works for), `session_id` (the phase agent's Eve session, which `agent_sessions` maps to the agent and project, and `run_events` to the step run) and `document_path`. `search` is still not logged; only reads are.
2. **Company knowledge in `knowledge/`**: `pnpm prepare:knowledge` packages it into the sandbox at `/workspace/knowledge`, and the phase agent reads it with its sandbox file tools, guided by the load-knowledge skill. **None of these reads is logged.** This is most of what this evaluation measures. Logging it needs either a `knowledge` action that reads `/workspace/knowledge` and records the record id, or a record of the sandbox file reads under `/workspace/knowledge`; both are larger than this pull request and are left for the owner to choose.

### Platform agents: proposal (not built here)

No hook is added to `.claude/settings.json` in this pull request. Proposal for Zoe to decide:

- A `PostToolUse` hook for `Read`, `Grep` and `Glob`, and for `Bash` commands that name a path under `knowledge/` (`cat`, `sed -n`, `grep`, `rg`). For each path under `knowledge/` it takes the record id from the file's front matter (or the path, for guidelines and sources).
- It appends one line per read to the agent bus: the platform agent's name (from the agent bus session), the Claude session id, the tool, the record id and path, the section when a line range was read, the bus task the agent had claimed, and the time. A new `knowledge_reads` table in the `agent_bus` database, written by `scripts/agentctl.mjs`, keeps it beside the work it served.
- The hook never blocks and never fails a tool call: a write that fails is dropped and counted.
- With the phase agents' rows (above), the same three questions can then be asked of both: which records are read, by whom, for which task; which records are never read; and whether a task that went wrong read the record that would have answered it.
