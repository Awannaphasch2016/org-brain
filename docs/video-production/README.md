# Video production for marketing campaigns: proposal

Status: a proposal for the owner, written 15 Dec 2026. Nothing here is built, no paid generation was run, and no service was provisioned.

The goal is a capability that platform agents reuse for every campaign, with the owner approving at three gates. It is not one video.

## Recommendation

Use two existing providers and two local tools:

| Job | Tool | Why |
|---|---|---|
| Images, video clips, music | **OpenRouter** | One key and one bill for 78 image models, 33 video models and Lyria music. First and last frame control, reference images and seeds are in its video API. Each call returns its cost. |
| Narration and sound effects | **ElevenLabs**, directly | Already paid for (Starter plan) and already connected. The owner's chosen voice is a voice of this account. OpenRouter lists ElevenLabs speech models, but not sound effects. |
| Composition, titles, product screens, animatic, final edit | **HyperFrames** | Open source (Apache-2.0), HTML in and MP4 out, made for coding agents. Deterministic: the same files render the same video. |
| Joins, frame extraction, loudness, checks | **FFmpeg** | Already installed. |

Everything else stays out: no fal.ai, no Runway account, no Remotion, no new service. Creative direction, script, shot planning and visual checks are done by the platform agent itself in Claude Code, so they need no tool.

Generated media and composition are kept apart. Models make raw stills, clips and audio, which cost money and differ on every call. HyperFrames and FFmpeg assemble them, which is free and repeatable. A change to a title, a cut or the music level never causes a new model call.

## What I verified on 15 Dec 2026

From a Claude Code cloud session in the Brain environment, using only free, read-only requests.

| Check | Result |
|---|---|
| OpenRouter image models | 78 listed, among them `google/gemini-nano-banana-3`, `google/gemini-3-pro-image`, `openai/gpt-image-2.6-*`, `bytedance-seed/seedream-5-5`, `black-forest-labs/flux-3-image`, `recraft/*`. Most accept images as input, which is how edits and reference sheets work. |
| OpenRouter video models | 33 listed at `/api/v1/videos/models`: Veo 3.1 (three tiers), Seedance 2.0 and 2.5, Wan 3.0, Hailuo 3, Flux 3 Video, Grok Imagine Video 1.5, Runway Gen-4.5 and Aleph 2, Gemini Omni, HeyGen. |
| First and last frame control | 18 of the 33 accept both `first_frame` and `last_frame`; 9 more accept the first frame only. Runway Gen-4.5 is first frame only. |
| Seeds | 20 of the 33 declare a seed. Veo, Seedance and Wan do. A seed makes results closer, not identical. |
| OpenRouter speech and music | 50 speech models at `/api/v1/audio/speech/models`, ElevenLabs v3 and v4 among them. Music: `google/lyria-3-pro-preview` ($0.08 a request) and `lyria-3-clip-preview` ($0.04). No sound-effects model. |
| OpenRouter key in this environment | **Missing.** `/api/v1/key` answers 401 and no secret is saved for `openrouter.ai`. The product's key lives in Vercel, which I do not read. |
| ElevenLabs | Connected. Starter plan, 4,906 of 36,276 characters used this period. Models `eleven_v3` and `eleven_v4` available. |
| Vercel AI Gateway | Connected, and it lists the same kinds of media models (44 image, 42 video, 30 speech, plus Kling 4.0, ElevenLabs music and sound effects, Topaz upscaling). **Its balance is −$0.05**, so it cannot generate anything today. |
| HyperFrames | `npx hyperframes@0.10.45 doctor` passes every required check here: Node 24, Chrome, FFmpeg 6.1.1, fonts. Not yet used in either repository. It sends usage telemetry unless turned off. |
| FFmpeg, ffprobe | Installed. |
| Figma | Connected (the connector platform agents already use for storyboards). |
| Doppler | Not referenced in `org-brain` or `org-brain-ui`, no CLI here, and `api.doppler.com` is blocked by this environment's network rules. |
| fal.ai, Runway | Hosts blocked by this environment's network rules, no keys. Not needed. |

What I did not verify: output quality, since judging it needs paid generation. The quality notes below come from the providers' descriptions and general knowledge, and the pilot is where they get tested.

## Tool survey

Scores are 1 (poor) to 5 (good). "Pieces" counts what must be added to what we have.

| Candidate | Covers | Quality | Integration | Agent access | Interface | Cost per asset | Consistency | Repeatable, editable | Commercial use | Credentials | Pieces |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **OpenRouter** | image, edit, image to video, first and last frame, music, speech | 5: carries the leading models | 5: the product already calls it | 5: plain HTTPS, an official `openrouter-video` skill | REST, SDKs for TypeScript, Python, Go | image about $0.01–0.15; video $0.03–0.40 a second (table below) | 4: reference images, frame control, seeds | 4: request saved, seed where supported | Follows each model's terms; paid API output of the models named here is generally usable commercially. Confirm per model before a paid campaign. | one key; a per-key spending limit works as a hard cap | 0 new (one key to add here) |
| **Vercel AI Gateway** | the same, plus Kling 4.0, sound effects, upscaling | 5 | 5: connected here | 5 | REST, AI SDK | similar list prices | 4 | 4 | as above | already injected by the session proxy | 0, but no credit |
| **ElevenLabs** | narration, sound effects, music | 5 for voice, Thai included | 5: connected | 5 | REST, SDK, MCP server | narration inside the plan; music about $0.0025 a second | 5: the same voice every time | 4: text in, audio out; small differences between takes | Paid plans include a commercial licence | already injected | 0 |
| **HyperFrames** | animatic, titles, product screens, edit, render, layout and audio checks | 5 for anything drawn; it does not generate footage | 4: one `npx` command | 5: built for coding agents, ships skills | CLI, skills | free locally | 5: code | 5: text files in git | Apache-2.0 | none for local rendering | 1 dev dependency |
| **FFmpeg** | concat, frame extraction, loudness, black and freeze detection | 5 | 5 | 5 | CLI | free | n/a | 5 | LGPL/GPL tool; no claim on output | none | 0 |
| **Figma** | moodboard and storyboard boards for review | 4 | 5: connected | 4: through the connector in Claude Code | MCP connector, REST for reading | inside the plan | n/a | 4 | yes | connected | 0 |
| **Unsplash** | reference photos for moodboards | 4 | 5: connected | 5 | MCP connector | free | n/a | 5 | Unsplash licence allows commercial use | connected | 0 |
| fal.ai | image, video, audio; very wide model list, LoRA training | 5 | 3 | 5 | REST, SDK, MCP | similar per second | 5 with trained LoRAs | 4 | per model | new key, new bill | 2 (account, key, network rule) |
| Runway (direct) | Gen-4.5, Aleph editing, Act-Two performance | 5 | 3 | 4 | REST, SDK | Gen-4.5 is $0.12 a second through OpenRouter | 4 | 3 | yes on paid plans | new key, new bill | 2 |
| Remotion | composition in React | 5 | 3: React project, licence | 4 | CLI, Lambda | free to render; a company licence is required above three employees | 5 | 5 | paid licence for companies | licence key | 2 |
| Local models (ComfyUI, Wan open weights) | image, video | 3–4 | 1: needs a GPU | 3 | API | GPU time | 5 with own LoRAs | 5 | per model licence | none | 3 or more |

Where each stage gets its tool:

| Stage need | Tool |
|---|---|
| Creative direction, script, shot planning | The platform agent in Claude Code, with the `marketing` skills for briefs and brand review. No model service. |
| Moodboard | Unsplash references plus a few OpenRouter image generations, laid out on a Figma board. |
| Storyboard | One still per shot from an OpenRouter image model, with the reference sheets attached, on a Figma board. |
| Character and environment consistency | A reference sheet per character and place, generated once and approved at the first gate, then attached to every still and passed to video models as `input_references`. Shots that must join use the previous shot's last frame as their first frame. |
| Image generation and editing | OpenRouter: `gemini-nano-banana-3` by default (cheap, takes several reference images), `gemini-3-pro-image` or `gpt-image-2.6` for hero stills. |
| Image to video, first and last frame | OpenRouter `/api/v1/videos` with `frame_images`. |
| Animatic | HyperFrames: storyboard stills on a timeline with scratch narration and music. No video model. |
| Voice-over | ElevenLabs directly. |
| Music | OpenRouter Lyria 3, or ElevenLabs Music when a longer or more exact track is needed. |
| Sound effects | ElevenLabs sound effects; or the video model's own audio for ambience. |
| Compositing, rendering, editing | HyperFrames, with FFmpeg for joins and loudness. |
| Automated quality checks | `ffprobe` and FFmpeg filters, `hyperframes check`, a transcript of the final audio compared with the script, and the platform agent looking at sampled frames. |

### Video prices on OpenRouter, 15 Dec 2026

| Model | Per second | Frames | Use |
|---|---|---|---|
| `google/veo-3.1-lite` | $0.03 (720p, silent) to $0.08 | first and last | drafts |
| `google/veo-3.1-fast` | $0.08 (720p) to $0.12; $0.10 at 1080p silent | first and last | default for final shots |
| `google/veo-3.1` | $0.20 silent, $0.40 with audio | first and last | hero shots |
| `alibaba/wan-3.0` | $0.05 (480p), $0.10 (720p), $0.20 (1080p) | first and last | long shots, up to 30 s |
| `minimax/hailuo-3` | $0.13 at 2K with audio | first and last | alternative look |
| `black-forest-labs/flux-3-video` | $0.15 (720p), $0.24 (1080p) | first and last | alternative look |
| `runway/gen-4.5` | $0.12 at 720p | first only | when Runway's look is wanted |
| `bytedance/seedance-2.5` | priced per video token | first and last | motion-heavy shots; estimate before use |

## Can OpenRouter be the primary provider?

Yes for images, video and music. Yes technically for speech, but I recommend ElevenLabs directly for narration: the plan is already paid, the account's own voices are there, and sound effects are only there. So the stack is OpenRouter plus ElevenLabs, with HyperFrames and FFmpeg for the final composition, as you proposed.

Three limits to know:

- **No zero data retention for video.** OpenRouter says video providers keep the output for a short time so it can be downloaded. Do not put confidential material in prompts or reference images.
- **Results expire.** The download link of a finished job stops working after `expires_at`. Each stage downloads its file at once and stores it.
- **A balance can still refuse a job.** OpenRouter holds each running video job's estimated cost against the account, so several jobs at once can return 402. The stage runs a few jobs at a time and waits.

The owner's rule of 10 Dec 2026 holds here too: a production uses one model platform, set in `video.json`. If its credit runs out the stage fails and says so. Nothing switches to the other platform by itself.

## Workflow

Each stage reads `video.json` and files from earlier stages, and writes files of its own. A stage can be run again alone.

| # | Stage | Made by | Output | Model cost |
|---|---|---|---|---|
| 1 | Creative brief | platform agent with the owner | `brief.md` | none |
| 2 | Script | platform agent | `script` in `video.json` | none |
| 3 | Moodboard | Unsplash, image model | `moodboard/`, Figma board | under $1 |
| 4 | Storyboard and art direction | image model | reference sheets, one still per shot, Figma board | $1–3 |
| | **Gate 1: storyboard and art direction** | owner | `gates/storyboard.json` | |
| 5 | Animatic | HyperFrames, ElevenLabs scratch voice | `animatic.mp4`, cost estimate | cents |
| | **Gate 2: animatic and production budget** | owner | `gates/animatic.json`, sets `budget.approvedAtGate` | |
| 6 | Asset generation | image model, ElevenLabs, music model | first and last frames, narration, music, sound effects | $1–4 |
| 7 | Shot generation | video model | `clips/s03.take1.mp4` and so on | most of the budget |
| 8 | Post-production | HyperFrames, FFmpeg | `out/final.mp4` | none |
| 9 | Quality assurance | code and the platform agent | `qa/report.json` | none |
| | **Gate 3: final video** | owner | `gates/final.json` | |
| 10 | Delivery | FFmpeg | the cuts for each channel (16:9, 9:16, 1:1), captions, a delivery note | none |

### Gates

A gate is a file, `gates/<name>.json`, that records who approved, when, and the sha256 of exactly what they saw (the `video.json` at that moment and the reviewed files). Code enforces three rules:

1. Stage 5 refuses to start without gate 1, stages 6 and 7 without gate 2, stage 10 without gate 3.
2. A gate goes stale when what it approved changes. Editing a shot's description after gate 1 means gate 1 must be asked again for that shot, and only for that shot.
3. Gate 2 fixes the budget. Stages 6 and 7 stop before a call whose estimate would take the ledger past it. Raising the budget is a new approval.

How the owner gives the approval is open (question 2 below).

### Running one stage again

Every generated file has a key: the sha256 of its prompt with the style added, its model, its parameters, its seed, and the sha256 of each input file. Before a call, the stage looks the key up in `manifest.json`. If the key is there and the file matches its recorded sha256, nothing is generated.

So a change costs only what depends on it:

- A new prompt for shot `s03` regenerates `s03` only. Post-production renders again for free.
- A new last frame for `s02` regenerates `s02`, and `s03` only if `s03` starts from `s02`'s last frame.
- A new narration line regenerates that line's audio and nothing visual.
- A change to a title, a cut or the music level regenerates nothing.

A new take never overwrites an old one. Takes are numbered, and `selectedTake` in the shot says which one the edit uses.

### Quality checks

Checked by code, each with a pass or fail in `qa/report.json`:

- Container: resolution, frame rate, duration within half a second of the target, audio stream present (`ffprobe`).
- Picture: no black frames, no frozen stretches (`blackdetect`, `freezedetect`); each shot's first frame compared with its intended first frame.
- Sound: integrated loudness −16 LUFS for web or −14 for social, true peak under −1.5 dB (`ebur128`).
- Words: the final audio transcribed and compared with the script.
- Composition: `hyperframes check` for layout faults, text overflow and missing media.

Checked by the platform agent looking at frames sampled from every shot: characters and places match their reference sheets, no malformed hands or faces, no stray text or watermark, brand colours and logo correct, captions readable. Each finding names the shot and the time, so the fix is one shot.

The owner's eyes at gate 3 remain the final check.

## Folder structure

```
videos/
  <campaign>/
    <video-id>/
      brief.md
      video.json          the spec: format, budget, art direction, script, shots
      manifest.json       every generated file: key, model, request, cost, sha256
      ledger.jsonl        one line per paid call, append only
      gates/              storyboard.json, animatic.json, final.json
      composition/        the HyperFrames project: HTML, CSS, captions
      qa/report.json
      moodboard/  refs/  storyboard/  frames/  clips/  audio/  out/     media, not in git
```

Text is committed. Media is not: the repository does not take binaries, and one production is a few hundred megabytes. Media goes to durable storage and `manifest.json` records each file's address and sha256, so a new Claude Code session can fetch exactly the files it needs. Where that storage is, is question 3 below.

The schemas are in this folder:

- [`schemas/video-spec.schema.json`](schemas/video-spec.schema.json): `video.json`, with the shot specification.
- [`schemas/asset-manifest.schema.json`](schemas/asset-manifest.schema.json): `manifest.json`.
- [`example/video.json`](example/video.json): a 30-second example that validates against the schema.

A shot has one of three kinds. `generated` is made by a video model. `composed` is drawn by HyperFrames, which is right for product screens, charts and end cards: it is exact, free and never garbles text. `footage` is a supplied file. A good marketing video mixes them; the example uses three generated and two composed shots.

## Cost tracking

- **Before spending:** `estimate` reads live prices from OpenRouter's model lists, multiplies by each planned asset and by `maxTakesPerShot`, and prints a table per stage. Gate 2 shows this table.
- **While spending:** each paid call appends one line to `ledger.jsonl`: time, stage, asset id, model, estimate, and the cost the provider reported (`usage.cost` on OpenRouter; characters used on ElevenLabs). A failed call that was still charged is recorded too.
- **Hard stops:** the budget in `video.json`, checked before every call, and a spending limit on the OpenRouter key itself, so a fault in our code cannot overspend.
- **Reporting:** `status` prints spend per stage against the approved budget. The same lines can later feed the owner-only spend page.

A worked estimate for the 30-second example at today's prices:

| Item | Count | Estimate |
|---|---|---|
| Moodboard, reference sheets, storyboard stills, first and last frames | about 30 images | $1.50–4.50 |
| Draft clips, `veo-3.1-lite`, 720p | 16 s, one take | $0.50 |
| Final clips, `veo-3.1-fast`, 1080p silent | 16 s, up to 3 takes | $1.60–4.80 |
| Narration | about 70 characters | inside the ElevenLabs plan |
| Music, Lyria 3 Pro | up to 3 tries | $0.24 |
| Composed shots, animatic, renders | | none |
| **Total** | | **about $4–10**, with a limit of $40 |

A fully generated 30 seconds on `veo-3.1` with audio and three takes per shot would be about $36.

## Alternatives

- **A. OpenRouter plus ElevenLabs (recommended).** Fewest pieces. Needs one key added to this environment.
- **B. Vercel AI Gateway plus ElevenLabs.** Works from this environment today with no new key, and adds Kling 4.0, sound effects and upscaling under one bill. Needs credit added, since the balance is negative. Choose this if you would rather keep media spend on the Vercel bill.
- **C. Add fal.ai.** Worth it only if a campaign needs a recurring character held exactly across many videos, which a trained LoRA does better than reference images. Revisit after the pilot.
- **D. Remotion in place of HyperFrames.** Mature and precise, but it needs a React project and a paid company licence. No reason to choose it while HyperFrames meets the need.
- **E. The existing Playwright and FFmpeg method** used for the walkthrough videos. It works and has no dependency, but HyperFrames gives the same deterministic result with a timeline, checks, captions and audio tools already built.

## Setup

Each step needs the owner's approval, and none has been done.

1. **OpenRouter key for the Brain environment.** Create a key at OpenRouter for video production only, with a credit limit (I suggest $50). I then open the secure form for `openrouter.ai`; you paste the key there, never in chat.
2. **HyperFrames.** Add `hyperframes` as a pinned dev dependency, and run `hyperframes telemetry disable` in the environment's setup so no usage data leaves.
3. **Media storage.** Create the store chosen in question 3.
4. **Skills.** Add a `video-production` skill under `.claude/skills/` that carries this workflow, and install the HyperFrames and `openrouter-video` skills after reading them.
5. **Doppler.** No step. I found no use of Doppler in either repository, so the key goes where the other platform secrets go. Tell me if Doppler should be the source of truth.

## Proposed implementation

Four pull requests, each small enough to review.

1. **Spec and state, no paid calls.** `scripts/video.mjs` with `init`, `validate`, `estimate`, `status` and `gate`; the two schemas; key hashing and the skip rule; the ledger; tests. `estimate` uses only the free price lists.
2. **Generators.** OpenRouter images and video (submit, poll, download, record cost), ElevenLabs narration and sound effects, music. Every paid call goes through one function that checks the gate, the budget and the manifest first. Tests use recorded responses, so the test suite spends nothing.
3. **Composition and checks.** A HyperFrames project template with animatic and final timelines, the join and loudness steps, and `qa`.
4. **Pilot.** One real 30-second video through all three gates, with a budget you approve at gate 2. The pilot is where model choices and the quality claims above get tested, and the skill is corrected from what it shows.

New terms this would add to `GLOSSARY.md`, to settle before anything is named in code: **video production** (one video's folder and its run through the stages), **stage**, **shot**, **take**, and **production gate** (to keep it apart from the product's gate cards).

## Questions for the owner

1. **Which platform agent owns this?** Mei holds the video-editor role and is live in another Claude Code session. Recommended: Mei takes it on, since the role and the lessons are hers. The other choice is a new platform agent for marketing video.
2. **How do you approve a gate?** Recommended to start: you answer in the Claude Code session after opening a review page (Figma board for gate 1, the animatic and cost table for gate 2, the video and QA report for gate 3), and code writes the gate file. Later choice: karant.ai gate cards in Slack, which is product work and, under the working rules, needs your go-ahead as approval infrastructure.
3. **Where does media live?** Recommended: a private Vercel Blob store, since Vercel is already in use. Other choices: Git LFS in a separate repository, or Google Drive.
4. **Where does the code live?** Recommended: a new private repository, `karant-video`, so that marketing media work stays apart from the product and its deploys. The other choice is a `videos/` folder in `org-brain`.
5. **Route.** A (OpenRouter, recommended) or B (Vercel AI Gateway)?
