# Winnow with Jev through OpenRouter

[Winnow](https://github.com/GhalebDweikat/winnow) (MIT) is a Claude Code plugin that judges large tool output (Read, Bash, Grep) before it enters the session's context, and hides blocks the session does not need behind a recall key. Its judge asks Jev one yes/no question per block. Upstream it calls Jev only through TypeSafe directly (`TYPESAFE_API_KEY`) or Claude Haiku through Anthropic. We have neither for this, so this folder adds a third judge.

## What the patch adds

`openrouter-judge.patch` applies to upstream commit `4547a81b88ac59a902bad7b0006137c7d4147aeb` (Winnow 0.5.2):

- `WINNOW_JUDGE=openrouter`: sends Winnow's own questions to OpenRouter's `/api/v1/decisions` with `OPENROUTER_API_KEY`, model `WINNOW_OPENROUTER_MODEL` (default `typesafe/jev-1.16`). Python standard library only; one retry; a failed call raises, so Winnow keeps the block (it never reads a failure as "not needed").
- `winnow replay judge --judge openrouter` and `winnow replay run --judge openrouter`, for scoring past session records.
- `winnow doctor` says whether `OPENROUTER_API_KEY` is set, never any part of its value.
- `tests/test_openrouter_judge.py`: the request it sends, the answers it reads, failure and missing key. No network.

```bash
git clone https://github.com/GhalebDweikat/winnow.git && cd winnow
git checkout 4547a81b88ac59a902bad7b0006137c7d4147aeb
git apply /path/to/org-brain/cloud-env/winnow/openrouter-judge.patch
cd sidecar && uv sync && uv run --group dev pytest tests/test_openrouter_judge.py
```

## Evidence so far

Experiment `winnow-jev-replay-2026-12` in the experiments database (`experiments/README.md`): 300 cases from one platform-agent session, Jev AUC 0.65 against 0.52 for Winnow's keyless baseline, but up to 17.3% of needed blocks hidden at the safest threshold. Not ready for active mode. The patched judge, run on 20 of the same cases, gave answers within 0.023 on average of the first run's.

## Not done

Running Winnow live is not set up here. A live trial runs one session in shadow mode (`WINNOW_MODE=shadow`: judged and logged, nothing hidden) and needs Claude Code function hooks (`CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`), `uv`, and the plugin installed from this patched copy. That is an environment update for the owner to approve first.
