# Skills

Class `skill`, ids `SK-name`. See `../README.md`.

- Audience `delivery`: agent skills shared by more than one phase agent. They are packaged into the phase agents' sandboxes for the phases they name.
- Audience `platform`: skills for the agents that build and run karant.ai itself, such as reporting to the owner. They have `phases: []` and are never packaged into a phase agent. The skill's text lives in `.claude/skills/<name>/`; the entry here records it as company knowledge.
