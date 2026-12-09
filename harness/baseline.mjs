// The company's baseline (harness/README.md, "Standards and output formats").
//   standard  the standard every workflow is measured against, from
//             harness/standards/. Replacing it is this one line, then
//             closing the gaps pnpm check lists.
//   claims    the workflows that claim full coverage of it. pnpm check fails
//             while a claiming workflow has a requirement no step answers
//             for, or an output requirement its step's format has no section
//             for. tailoring excludes a requirement, by the owner's decision:
//             { "<requirement id>": { decision: "CD-nnn", reason } }.
// Owner, 2026-12-09: only the ISO workflow claims ISO/IEC 29110; the other
// workflows are reported in harness/standards-resolved.md, not enforced.
export default {
  standard: "iso-29110-basic",
  claims: {
    iso: { tailoring: {} },
  },
};
