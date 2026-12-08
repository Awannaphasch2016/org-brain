---
id: DS-company
title: The company design system
class: design-system
status: approved
audience: delivery
phases: [srs, architecture, implementation, testing, uat]
sources: [CD-016]
files: [design-system.json]
---

The default design system for every project with a user interface (CD-016). The source of truth is the owner's Figma file `yIl12IFrLKh7T89RNHJYvl`: the "Design System" page (node `86:2811`) and the components on its "Foundations & Components" page. `design-system.json` is a read-only export of it, so an agent without Figma access can still follow it.

- **Colors**: 19 tokens in one Light mode (background, surface, foreground, primary, muted, accent, border, input, destructive, success, warning, info, and their foreground or soft variants). Use the tokens by name; do not invent colors.
- **Type**: Geist for text and Geist Mono for code, in 11 text styles from `Heading/Page` (24/32) to `Micro` (11/14).
- **Components**: Button, Status Badge, Pill, Avatar, Stage Step, Reference Chip, Option Row, Tree Row, Workspace Tab, Verification Row, Deliverable Row, Top Bar, Sidebar Project Item, Project Sidebar, AI Message, Status Line, User Instruction, each with the variants listed in the export, and 38 icons.

The architecture records the design system a project uses (open item `design-system`). A project that chooses another, or none because it has no interface, says so there. The UI/UX workflow has no architecture step: there the web design specification, the workflow's SRS, records it. Build the interface from these tokens, styles, and components, and follow `DS-ux-baseline`.
