# Organisation layers

A file here named after an organisation's key (`<org-key>.mjs`, the `key` in
the platform's `organizations` table) layers that organisation's own harness
over the platform's bindings, for its projects only. It has the same shape as
`harness/bindings.mjs` (`all`, `workflows`, `steps`, `workflowSteps`), and its
layers apply after all of the platform's. See `harness/README.md`.

```js
// harness/organizations/acme.mjs
export default {
  steps: {
    srs: { instructions: ["acme-house-style"] },
  },
  workflowSteps: {
    "uiux/uiux": { model: { id: "sonnet" }, remove: { subagents: ["haiku-coder"] } },
  },
};
```

After adding or changing a file, run `pnpm prepare:harness` and commit what it
writes.
