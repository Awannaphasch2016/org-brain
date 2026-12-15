# Walkthrough video template (style B)

Builds a narrated walkthrough video of a real karant.ai run from one run file. Style B is the owner's choice (15 Dec 2026):
- On the left, a LINE-style chat between the client and Anak, dramatized from the run's real events.
- On the right, the real Slack thread. The delegate agent appears only there.

## Run file

Each run is one file, `runs/<name>.json`. `runs/w9-test.json` is walkthrough 9, kept as the test.

- `title`, `client`, `thread` and `date` fill the header, the chat title and the Slack thread title.
- `scenes` holds the scenes in order, each with `dur` in seconds and `narr`, the Thai narration.
  - A `title` scene has `title`, `sub` and `meta`.
  - An `end` scene has `big` and `stats`.
  - Any other scene has `chap`, `clock` and `events`.
- Every event has `t`, its seconds from the scene start.
  - A chat event has `pane: "L"`, `side` (`c` for the client, `me` for Anak) and `text`.
  - A Slack event has `pane: "S"`, `clock` and `kind`:
    - `step` or `plain`: `text`.
    - `chapter`: `text` and `it`.
    - `gap`: a video note, not a Slack message.
    - `card`: `color`, `title`, `rows`, an optional bold `waiting` row, and `approved` (`true`, or the approver's text).
    - `shot`: `file`, a real screenshot (put it in `shots/`, which is not committed), and `caption`.
- Two events with the same `link` glow together, with an arrow, for 3.2 s after the later one.
- Write `<company>` for the company name. `gen.py` fills it in from `knowledge/company.json`.

## Build

Needs Python 3, Node with Playwright and Chromium, and ffmpeg. Copy `noto-sans-thai-thai-400-normal.woff2` and `noto-sans-thai-thai-700-normal.woff2` from the npm package `@fontsource/noto-sans-thai` into `fonts/`.

1. `python3 narr.py runs/<name>.json` writes Thai narration with ElevenLabs (voice Ohm, `eleven_v4`) into `audio/<name>/`. Check that every line it prints says OK. `ONLY=2,5` redoes only those scenes, and missing files are always made.
2. `python3 gen.py runs/<name>.json` builds `index.html`.
3. `node snap.js 3 17 33` saves still frames to review.
4. `node render.js <name>-video.mp4` records 25 fps at 1920×1080, about 2 minutes for 90 s of video.
5. `python3 mix.py runs/<name>.json` adds the narration, loudness-normalised, into `<name>.mp4`.

Publish the MP4 with `index.html` as a private artifact. Don't commit the video or audio.
