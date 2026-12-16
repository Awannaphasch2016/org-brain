# Connectivity and permissions map

Status, 16 Dec 2026. What talks to what, with which credential, and where that credential is managed. It is the picture behind [operations-analysis.md](operations-analysis.md) and [credential-architecture.md](credential-architecture.md).

Sources: the code and workflow files of both repositories, the Vercel variable names, the `org-brain` cloud environment's settings and the list of scheduled tasks, read on 16 Dec. Names only. **Scopes are marked "not known" where only the owner can see them on the vendor's side.** The table at the end is the full list; the diagrams leave out detail to stay readable.

How to read the diagrams: an arrow points from the caller to what it calls. The label is the credential used. A dotted arrow means no stored secret is used.

## 1. Today: who calls what, with which credential

One diagram for each caller, because a single one has too many lines to read. Colours: blue is ours, orange is a vendor reached with a stored secret, green is a vendor reached with no stored secret, red is a vendor reached with a copy of a credential that is also stored somewhere else.

### 1a. The product

```mermaid
flowchart LR
  PRODUCT["<b>Product</b><br/>karant.ai on Vercel<br/>credentials in Vercel variables"]
  PRODUCT -->|"SLACK_BOT_TOKEN<br/>SLACK_SIGNING_SECRET"| SLACK["Slack<br/>post and read as the app"]
  PRODUCT -->|"GitHub App: id, key,<br/>2 installation ids"| GITHUB["GitHub<br/>repositories, pull requests, checks"]
  PRODUCT -->|"DATABASE_URL"| NEONDB[("Neon<br/>product database")]
  PRODUCT -->|"AGENT_BUS_DATABASE_URL"| BUSDB[("Neon<br/>agent bus database")]
  PRODUCT -->|"FACTORY_NEON_API_KEY"| NEONAPI["Neon API<br/>create customer databases"]
  PRODUCT -->|"FACTORY_VERCEL_TOKEN"| VERCELAPI["Vercel API<br/>create customer projects"]
  PRODUCT -->|"OPENROUTER_API_KEY"| OPENROUTER["OpenRouter<br/>call models"]
  PRODUCT -->|"FIGMA_TOKEN"| FIGMA["Figma<br/>read design files"]
  PRODUCT -->|"GOOGLE_SERVICE_ACCOUNT_KEY"| GOOGLE["Google Drive<br/>read knowledge folders"]
  PRODUCT -->|"KARANT_DESIGNER_TOKEN<br/>KARANT_STEP_RUNNER_TOKEN"| CLAUDE["Claude scheduled tasks<br/>start the designer and the runners"]
  PRODUCT -.->|"Vercel's own identity"| GATEWAY["Vercel AI Gateway<br/>call models"]
  PRODUCT -.->|"checks against CLERK_ISSUER"| CLERK["Clerk<br/>verify a sign-in"]
  RUNNERS["<b>Runners</b><br/>step runner, code runner"] -.->|"a key for one run,<br/>given by the product"| PRODUCT
  SITE["<b>Site</b><br/>org-brain-ui"] -.->|"the signed-in user's<br/>Clerk session"| PRODUCT

  classDef ours fill:#e8f0fe,stroke:#3b5bdb,color:#111
  classDef vendor fill:#fff4e6,stroke:#e8590c,color:#111
  classDef copy fill:#ffe3e3,stroke:#c92a2a,color:#111
  classDef nokey fill:#ebfbee,stroke:#2f9e44,color:#111
  class PRODUCT,RUNNERS,SITE ours
  class SLACK,GITHUB,NEONDB,BUSDB,NEONAPI,VERCELAPI,OPENROUTER,FIGMA,GOOGLE,CLAUDE vendor
  class GATEWAY,CLERK nokey
```

### 1b. Workflows and the site

```mermaid
flowchart LR
  WF1["<b>Workflows</b><br/>GitHub Actions, org-brain<br/>credentials in its Actions secrets"]
  WF2["<b>Workflows</b><br/>GitHub Actions, org-brain-ui<br/>credentials in its Actions secrets"]
  SITE["<b>Site</b><br/>org-brain-ui on Vercel<br/>credentials in Vercel variables"]
  WF1 -->|"ORG_BRAIN_APP_ID<br/>ORG_BRAIN_APP_PRIVATE_KEY"| GITHUB["GitHub<br/>check project repositories<br/><i>copy of the product's GitHub App</i>"]
  WF1 -->|"AGENT_BUS_DATABASE_URL"| BUSDB[("Neon agent bus database<br/>write events<br/><i>copy</i>")]
  WF2 -->|"AGENT_BUS_DATABASE_URL"| BUSDB
  WF2 -->|"FIGMA_TOKEN"| FIGMA["Figma<br/>read one design file<br/><i>copy of the product's token</i>"]
  WF2 -->|"CLAUDE_ROUTINE_TOKEN_<br/>ORG_BRAIN_UI_TESTER"| CLAUDE["Claude scheduled tasks<br/>wake one tester"]
  SITE -->|"CLERK_SECRET_KEY"| CLERK["Clerk<br/>sign users in"]

  classDef ours fill:#e8f0fe,stroke:#3b5bdb,color:#111
  classDef vendor fill:#fff4e6,stroke:#e8590c,color:#111
  classDef copy fill:#ffe3e3,stroke:#c92a2a,color:#111
  classDef nokey fill:#ebfbee,stroke:#2f9e44,color:#111
  class WF1,WF2,SITE ours
  class CLAUDE,CLERK vendor
  class GITHUB,BUSDB,FIGMA copy
```

### 1c. Platform agents

```mermaid
flowchart LR
  AGENTS["<b>Platform agents</b><br/>and the delegate agent<br/>cloud environment org-brain<br/>credentials in its network secrets"]
  AGENTS -->|"network secret"| VERCELAPI["Vercel API<br/>read deployments and logs"]
  AGENTS -->|"network secret"| GATEWAY["Vercel AI Gateway<br/>call models"]
  AGENTS -->|"network secret"| ELEVEN["ElevenLabs<br/>make speech"]
  AGENTS -->|"network secret"| MAIL["AgentMail<br/>mail for agents"]
  AGENTS -->|"network secret:<br/>agent key"| PRODUCT["<b>Product</b><br/>decide gate cards"]
  AGENTS -->|"network secret:<br/>setup token, can write"| DOPPLER["Doppler<br/>read the agents environment"]
  AGENTS -->|"network secret"| FIGMA["Figma<br/>read and edit design files<br/><i>copy of the product's token</i>"]
  AGENTS -->|"AGENT_BUS_DATABASE_URL,<br/>a variable"| BUSDB[("Neon agent bus database<br/>read and write events<br/><i>copy</i>")]
  AGENTS -.->|"Claude GitHub App"| GITHUB["GitHub<br/>the two repositories"]
  AGENTS -.->|"the owner's connectors<br/>on claude.ai"| CONN["Slack, Neon, Drive, Figma<br/>mostly read, as the owner"]

  classDef ours fill:#e8f0fe,stroke:#3b5bdb,color:#111
  classDef vendor fill:#fff4e6,stroke:#e8590c,color:#111
  classDef copy fill:#ffe3e3,stroke:#c92a2a,color:#111
  classDef nokey fill:#ebfbee,stroke:#2f9e44,color:#111
  class AGENTS,PRODUCT ours
  class VERCELAPI,GATEWAY,ELEVEN,MAIL,DOPPLER vendor
  class FIGMA,BUSDB copy
  class GITHUB,CONN nokey
```

What the pictures show:

- **The product is the hub.** It holds 12 of the 22 secrets and reaches 11 vendors. That is correct for what it does, and it is why its secrets must not be readable from anywhere else.
- **Six red boxes are copies**: the agent bus database three times beyond the original, the Figma token twice, the GitHub App once under other names. Each copy is a place to update at rotation.
- **Dotted arrows need no stored secret.** There are six, and they are the pattern to prefer.
- **GitHub is reached three ways**: as the GitHub App (product, workflows), as the Claude GitHub App (platform agents), and by a personal token, `GITHUB_TOKEN`, that the product holds but does not use. The third is not drawn because nothing calls with it.

## 2. Today: where each credential is typed in

```mermaid
flowchart LR
  OWNER(["Owner"])

  subgraph STORES["Places edited by hand today"]
    direction TB
    V1["Vercel variables<br/>product: 38"]
    V2["Vercel variables<br/>org-brain-ui: 3"]
    G1["GitHub Actions secrets<br/>org-brain: 3"]
    G2["GitHub Actions secrets<br/>org-brain-ui: 3"]
    CE["Cloud environment org-brain<br/>7 network secrets, 3 variables"]
    RT["Each scheduled task<br/>its start token: 3"]
  end

  OWNER --> V1
  OWNER --> V2
  OWNER --> G1
  OWNER --> G2
  OWNER --> CE
  OWNER --> RT

  V1 --> PRODUCT["Product"]
  V2 --> SITE["Site"]
  G1 --> WF1["Workflows, org-brain"]
  G2 --> WF2["Workflows, org-brain-ui"]
  CE --> AGENTS["Platform agents"]
  RT --> V1
  RT --> G2

  classDef store fill:#fff4e6,stroke:#e8590c,color:#111
  classDef ours fill:#e8f0fe,stroke:#3b5bdb,color:#111
  class V1,V2,G1,G2,CE,RT store
  class PRODUCT,SITE,WF1,WF2,AGENTS ours
```

## 3. Target: one source, five groups

```mermaid
flowchart LR
  OWNER(["Owner"])
  REC["Record in the repository<br/>secrets/registry.json<br/>purpose, owner, scope, rotation"]

  subgraph DOPPLER["Doppler project karant"]
    direction TB
    PRD["prd<br/>12 product secrets"]
    GH["github<br/>1 secret, 4 references"]
    UI["ui<br/>1 secret"]
    AG["agents<br/>agent bus database"]
  end

  CE["Cloud environment org-brain<br/>6 network secrets for platform agents<br/>and the Doppler read token"]

  OWNER -->|"types a value once"| DOPPLER
  OWNER -->|"types the platform agents'<br/>own read-only keys"| CE
  REC -.->|"a check fails when the record<br/>and Doppler disagree"| DOPPLER

  PRD -->|"sync"| PRODUCT["<b>Product</b>"]
  UI -->|"sync"| SITE["<b>Site</b>"]
  GH -->|"sync"| WF["<b>Workflows</b><br/>both repositories"]
  AG -->|"read at run time"| AGENTS["<b>Platform agents</b>"]
  CE --> AGENTS
  PRD -.->|"referenced by"| GH
  AG -.->|"referenced by"| PRD
  AG -.->|"referenced by"| GH
  PRODUCT -.->|"a key for one run"| RUNNERS["<b>Runners</b><br/>nothing stored"]

  classDef store fill:#ebfbee,stroke:#2f9e44,color:#111
  classDef ours fill:#e8f0fe,stroke:#3b5bdb,color:#111
  classDef hand fill:#fff4e6,stroke:#e8590c,color:#111
  class PRD,GH,UI,AG store
  class PRODUCT,SITE,WF,AGENTS,RUNNERS ours
  class CE,REC hand
```

## Every connection

"Managed" is where the value is typed in today. "Scope" is what the credential is allowed to do on the vendor's side.

| From | To | Credential | Needs to | Scope today | Managed today | Managed in the target |
|---|---|---|---|---|---|---|
| Product | Slack | `SLACK_BOT_TOKEN` | post, read and update messages as the app | not known | Vercel | Doppler `prd` |
| Product | Slack | `SLACK_SIGNING_SECRET` | prove that an incoming request is from Slack | fixed by Slack | Vercel | Doppler `prd` |
| Product | GitHub | GitHub App: `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY`, `GITHUB_APP_INSTALLATION_ID`, `GITHUB_PROJECTS_INSTALLATION_ID` | read and write repositories, pull requests, checks; create project repositories | the App's permissions, not known from here. Each call uses a token that lasts one hour. | Vercel | Doppler `prd` |
| Product | Neon, product database | `DATABASE_URL` | read and write the product's data | owner of the database, most likely | Vercel | Doppler `prd` |
| Product | Neon, agent bus database | `AGENT_BUS_DATABASE_URL` | write events | not known | Vercel | Doppler `agents`, referenced |
| Product | Neon API | `FACTORY_NEON_API_KEY` | create a database for a customer's project | not known; probably the whole organization | Vercel | Doppler `prd` |
| Product | Vercel API | `FACTORY_VERCEL_TOKEN` | create and read a customer's project | not known; probably the whole team | Vercel | Doppler `prd` |
| Product | Vercel AI Gateway | none; Vercel's own identity | call models | the team's gateway | nowhere | nowhere |
| Product | OpenRouter | `OPENROUTER_API_KEY` | call models | one key with a spending limit | Vercel | Doppler `prd` |
| Product | Figma | `FIGMA_TOKEN` | read design files | a personal token of the owner; scopes not known | Vercel | Doppler `prd` |
| Product | Google Drive | `GOOGLE_SERVICE_ACCOUNT_KEY` | read the knowledge folders | the folders shared with that account | Vercel | Doppler `prd` |
| Product | Claude scheduled tasks | `KARANT_DESIGNER_TOKEN`, `KARANT_STEP_RUNNER_TOKEN` | start one task each | one task each | the task, then Vercel | the task, then Doppler `prd` |
| Product | Clerk | none; checks against `CLERK_ISSUER` | verify a sign-in | read-only, public keys | Vercel (a setting) | Doppler `prd` (a setting) |
| Site | Clerk | `CLERK_SECRET_KEY` | sign users in | the Clerk application | Vercel | Doppler `ui` |
| Site | Product | the user's Clerk session | call the product for the signed-in user | that user | nowhere | nowhere |
| Workflows, `org-brain` | GitHub | `ORG_BRAIN_APP_ID`, `ORG_BRAIN_APP_PRIVATE_KEY` | check project repositories as the App | same as the product's App | GitHub | Doppler `github`, referencing `prd`, renamed to `GITHUB_APP_*` |
| Workflows, both | Neon, agent bus database | `AGENT_BUS_DATABASE_URL` | write events | not known | GitHub, twice | Doppler `github`, referencing `agents` |
| Workflows, `org-brain-ui` | Figma | `FIGMA_TOKEN` | read one design file and its versions | same token as the product | GitHub | Doppler `github`, referencing `prd` |
| Workflows, `org-brain-ui` | Claude scheduled tasks | `CLAUDE_ROUTINE_TOKEN_ORG_BRAIN_UI_TESTER` | start one task | one task | the task, then GitHub | the task, then Doppler `github` |
| Platform agents | Vercel API | network secret | read deployments, logs and variable names | not known | cloud environment | cloud environment; own read-only token |
| Platform agents | Vercel AI Gateway | network secret | call models | not known | cloud environment | cloud environment |
| Platform agents | Figma | network secret | read and edit design files | same token as the product | cloud environment | cloud environment; own token |
| Platform agents | ElevenLabs | network secret | make speech | the account | cloud environment | cloud environment |
| Platform agents | AgentMail | network secret | read and send mail for agents | the account | cloud environment | cloud environment |
| Platform agents | Doppler | network secret | read `agents` | today a setup token that can write to the whole project | cloud environment | cloud environment; read-only, `agents` only |
| Platform agents | Neon, agent bus database | `AGENT_BUS_DATABASE_URL` | read and write events | not known | cloud environment, a variable | Doppler `agents` |
| Delegate agent | Product | network secret, the agent key | decide gate cards | what the product grants that agent | cloud environment | cloud environment |
| Platform agents | GitHub | none stored; Claude GitHub App | read and write the two repositories | the repositories chosen for the session | GitHub App settings | the same |
| Platform agents | Slack, Neon, Drive, Figma and others | none stored; the owner's connectors on claude.ai | mostly read | the owner's own account | claude.ai | the same |
| Runners | Product | a key for one run | fetch inputs, report results | one step run | nowhere; made for each run | the same |
| Doppler | Vercel | Doppler's Vercel integration | write variables | all projects of the team | Vercel integrations | the same; could be narrowed to two projects |
| Doppler | GitHub | Doppler's GitHub App | write Actions secrets | the repositories selected | GitHub App settings | the same; two repositories |

## What to look at

1. **Copies** (the word "copy" or "same token" in the table): four credentials account for nine stored values.
2. **"Not known" in the scope column**: nine credentials. Until the owner reads these off each vendor, we cannot say what a leak would cost.
3. **The owner's personal accounts**: the Figma token, the task start tokens and the connectors all act as the owner. Figma and Claude offer nothing else today; the record should say so.
4. **Doppler's own reach**: its Vercel integration can write to every project of the team, not only ours.
5. **One token that can write**: the Doppler setup token on the cloud environment, until it is swapped.

## Pictures

GitHub draws the diagrams above. The same diagrams as images, for reading elsewhere, are in [diagrams/](diagrams/). They are made from this file and must be made again when it changes.
