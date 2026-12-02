<!-- sources: tor-reference, srs-reference -->
<!-- priority: 100 -->

# Architecture design

An architecture design elaborates an approved SRS. It does not replace the frozen TOR or the approved SRS.

## Required sections

1. Introduction
2. Constraints
3. Components, each with a stable `C-001` identifier and a `Source` citing an `FR-nnn` or `NFR-nnn` from the approved SRS
4. Interfaces
5. Data
6. Decisions and deferrals
7. Candidates: for each key design decision, a `### D-nnn` entry that compares at least two options and names the chosen one with a reason
8. Prototype and proof: for each risky claim, a `### P-nnn` entry with claim, method, result, and evidence. Evidence is a link or path to work a person produced or attached. Pending evidence is shown on the gate card for the owner to judge.
9. Traceability: every `FR-nnn` and `NFR-nnn` in the approved SRS maps to a `C-nnn`, or is marked `N/A` with a reason

Cite the SRS baseline hash in the form `SRS baseline: <64 hex characters>`.

## Structure 2: technology decisions

An architecture in structure 2 says `Architecture structure: 2` in its Introduction. Its Decisions and deferrals section has a `### Technology decisions` table with the columns `Decision | Choice | Decided by` and one row for each of:

- Runtime: the language runtime and its version, for example `Node.js 24`
- Framework: the application framework, or `none`
- Storage: where the product keeps its data in UAT and in production. The default is Neon Postgres in Singapore, in a Neon project that ISO Workflows creates for this project when the feature-issue plan is approved: a production branch for production, and a preview branch, copied from it, for the build, test, and UAT previews. ISO Workflows sets `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct) on the project's Vercel project for each. The product reads them and creates no database itself; migrations and other session-level work such as advisory locks use `DATABASE_URL_UNPOOLED`, not the pooled one
- Production sign-in: how real users sign in, or `none` when the product has no sign-in
- UAT hosting, UAT sign-in, Release hosting
- Install command: `pnpm install --frozen-lockfile` or `npm ci`, or `none` when the product has no packages
- Build command: the command that builds the product for a deployment, or `none`
- Start command: the command that starts the product so a browser can open it, or `none` when it is not a web application
- Test command: the command that runs the project's unit tests: `node --test` (optionally with one path), `pnpm test`, or `npm test`

Each row is decided by a person: `Decided by` gives their Slack user id and the date. A default is a proposal until the person confirms it. No row may be deferred, left to the build, or marked to be decided.

Packages are allowed. The build sandbox has no network except during an install, when only the registries of the decided stack are open (npm for Node.js, PyPI for Python): it installs the project's packages, commits the lockfile, and runs the unit tests with them. It cannot reach a database or any other service, so unit tests that need one use a stand-in. The project check on GitHub installs the packages, runs the build command against a Postgres when the storage is Postgres, starts the product with the start command, and walks the SRS scenarios through it in real browsers. Say this when you ask about the framework and the storage.

The project's `ci.json` is written from these rows, so the build and the project check run what the architecture decided. The same rows decide how the project is deployed: UAT hosting and Release hosting are this project's choice (Vercel is the company default, CD-004, and any other host is allowed), and when either is Vercel the project's `vercel.json` is written from the Framework, Install command, and Build command rows. When a host is not one ISO Workflows deploys to, the thread says so and the team deploys it.

## Rules

- Precedence stays: frozen TOR, then approved human decisions, then these guidelines, then model suggestions.
- Do not reintroduce an exclusion from the TOR or SRS. In particular, do not add external customer access as a component obligation.
- Do not prescribe a vendor, framework, or host unless the approved SRS or an approved decision requires it. In structure 2 the Technology decisions table records those approved decisions.
- A fixture under `fixtures/test/` is test input. It is not a project baseline and cannot be approved onto a project.
- The agent opens a pull request for a real project and never merges it. The owner approves it on the Slack gate card, and the gate merges that exact commit. The baseline commit is recorded only after that merge.
