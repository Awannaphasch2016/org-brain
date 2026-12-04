---
description: Revise a TOR by opening a new stamped pull request.
---

# Revise the TOR

Load the previous `tor/<id>/` pull request head with `load_tor_workspace`. Apply the human comments. Call `validate_intake`. Then call `create_tor_pull_request` again: the workflow adds the revision as a new commit to the open `tor/<id>/` pull request, so it stays the same pull request (CD-029). Never close or replace a pull request yourself. Do not edit the merged TOR.
