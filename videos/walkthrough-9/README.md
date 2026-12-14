# Walkthrough 9 video

A 90-second narrated video of walkthrough 9 (issue #542): a UI/UX v1 run on project `nrct-ecert-agent-check`, 14 Dec 2026, where the owner's delegate agent decided every approval card.

- **Style B**, owner's choice (15 Dec 2026): on the left, a LINE-style chat between the owner and the client; on the right, the real karant.ai Slack thread. The delegate agent appears only on the Slack side. The left side is dramatized from the run's real events; only the client's words are written.
- **Published** as a private artifact with the MP4: https://claude.ai/artifact/WTgrM2fzSRYRT4fZT2Vorf. The MP4 is not kept here.
- **Evidence** in `data/`, with the company name replaced by `<company>` (the repository keeps it only in `knowledge/company.json`): the Slack thread timeline (`slack-thread.md`), issue #542 (`issue542*.md`) and zane's fact table (`zane-facts.md`).
- `chat-style-comparison.html` is the A/B/C storyboard the owner chose from (also in Figma).

## Build

Needs Python 3, Node with Playwright and Chromium, ffmpeg, and the Thai font files `noto-sans-thai-thai-400-normal.woff2` and `noto-sans-thai-thai-700-normal.woff2` from the npm package `@fontsource/noto-sans-thai` in `fonts/`.

1. `python3 narr.py`: Thai narration with ElevenLabs (voice Ohm, `eleven_v4`), into `audio/`. It prints each line's timing: check that every line says OK. Skip it to reuse the committed audio.
2. `python3 gen.py`: builds `index.html` from `scenes.py`.
3. `node snap.js 3 17 33 48 61 78 86`: still frames to review.
4. `node render.js`: 25 fps, 1920×1080, into `video.mp4` (about 2 minutes).
5. `python3 mix.py`: adds the narration, loudness-normalised, into `walkthrough9.mp4`.
