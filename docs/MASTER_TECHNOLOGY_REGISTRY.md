# Master Technology Registry — Shivasha Global & KTL

**Status:** Initial GitHub-first audit and proposed technology mapping.  
**Canonical repository:** `devops-saurabhpandey/shivasha`  
**Registry branch:** `architecture/master-technology-registry`  
**Audit date:** 2026-12-15

> This registry records observed repository evidence separately from target decisions. A technology listed under "target" is not installed or deployed unless explicitly marked verified in a repository manifest. The audit is based on accessible README and package manifests; repositories without readable manifests, nested packages, lockfiles, or complete source trees still require deeper inspection.

## 1. Non-negotiable architecture

- Shivasha applications must ultimately run on Shivasha-controlled compute, network, storage, identity, security and control plane.
- Shivasha SQL is the approved long-term database platform. Rust is the documented initial engine direction. The SQL engine is currently at architecture/foundation stage and is **not production-ready**.
- Do not substitute PostgreSQL, MongoDB, MySQL, SQLite, Firebase or an external hosted database as the canonical Shivasha persistence platform.
- KTL remains logically separate even if hosted on Shivasha infrastructure: separate database/schema boundary, identities/access controls, backups, audit and retention. Do not copy or migrate company data without KTL authorization.
- No paid cloud provisioning, public exposure or production deployment without explicit approval and security validation.
- Preserve existing working React + Vite applications. Do not migrate to Next.js solely to standardize frameworks.
- Do not install all AI frameworks together. Select the smallest suitable framework per bounded use case.
- GitHub is for source control, code review, CI and automation—not production customer data storage.

## 2. Seven-app canonical product map

The canonical seven-app and 47-module ownership map remains in [SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md](./SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md).

| App | Repository | Observed package baseline | Technology direction |
|---|---|---|---|
| Social & Community | `shivasha-social` | React 19 + Vite 6; OIDC client library listed | Keep React/Vite; consider TypeScript gradually |
| Business Suite | `shivasha-business` | React 19 + Vite 6; OIDC client library listed | React/Vite + typed API contracts |
| Marketing | `shivasha-marketing` | React 19 + Vite 6; OIDC client library listed | React/Vite; Python AI services only where needed |
| Edutech | `shivasha-edutech` | React 19 + Vite 6; OIDC client library listed | React/Vite; typed learning APIs |
| Finance & Enterprise | `shivasha-enterprise` | React 19 + Vite 6; OIDC client library listed | React/Vite; decimal-safe financial domain services |
| AI & Wellness | `shivasha-ai-wellness` | React 19 + Vite 6; OIDC client library listed | React/Vite frontend + Python AI service boundary |
| Spiritual | `shivasha-spiritual` | React 19 + Vite 6; OIDC client library listed | React/Vite; multilingual content services |

The existing root `shivasha` repository is a legacy social application and shared codebase, not the complete seven-app platform. Its root package manifest shows React 19, Vite 7, Node.js runtime code, Socket.IO client and Capacitor dependencies.

## 3. Framework and technology registry

| Technology | Status from inspected evidence | Approved use / decision |
|---|---|---|
| React | Existing | Continue for current app frontends |
| Vite | Existing | Continue for current app build/dev pipeline |
| Node.js | Existing | Continue for suitable API and infrastructure services |
| Express.js | Existing | Continue where current API design warrants it |
| Python | Existing in legacy EOSS FastAPI project; target capability | Use for data, AI/ML and selected backend services |
| FastAPI | Existing in legacy EOSS README; not assumed to be the new canonical stack | Use for typed Python APIs where justified |
| Flask | Existing roadmap/context capability | Use only for small/simple Python services where appropriate |
| TypeScript | Verified in `sarkari-yojana-video-app/apps/web` and `apps/api`; not seen in package manifests inspected for the seven app repos | Adopt incrementally for new/changed services and high-risk domains; do not rewrite everything |
| Next.js | Not seen in inspected app manifests | Optional for SEO/SSR or a genuine Next.js-specific need; not a default migration target |
| LangChain | Not verified in inspected Shivasha main-repo code search | Candidate for LLM integrations and tool/RAG adapters |
| LangGraph | Not verified in inspected Shivasha main-repo code search | Candidate for stateful, resumable agent workflows |
| CrewAI | Not verified in inspected Shivasha main-repo code search | Candidate for bounded role-based multi-agent workflows |
| Microsoft AutoGen | Not verified in inspected Shivasha main-repo code search | Candidate for research/prototyping and multi-agent collaboration |
| Rust | Verified as Shivasha SQL's documented engine direction | Continue for database engine and performance-sensitive systems |
| Capacitor | Existing in Atmabodh, Live Movies and TV Serials manifests | Continue for mobile packaging where appropriate |
| OIDC / PKCE | OIDC client dependency and CIAM prototype documentation found | Use only with validated identity endpoints, app-specific authorization and server-side checks |
| MongoDB | Legacy KTL, Shivasha and platform-template references found | Not approved as final Shivasha/KTL target database; migration requires a tested plan |
| PostgreSQL | Existing CIAM prototype Compose dependency | Legacy prototype only; not approved as final Shivasha persistence |

### AI framework selection rules

- **LangChain:** prefer when the main need is model/provider integration, retrieval and reusable tool adapters.
- **LangGraph:** prefer when an agent needs explicit state, branching, retries, human approval or resumable workflows.
- **CrewAI:** evaluate for clear role/task-oriented agent teams; avoid using it if a simple workflow is enough.
- **AutoGen:** evaluate for multi-agent experimentation or conversation-driven collaboration; compare operational complexity before selection.
- Do not use multiple orchestration frameworks in one service without a documented interoperability requirement.
- Every agent must have bounded tools, least privilege, audit logs, cost/usage limits, safe failure behavior and human approval for consequential actions.

## 4. Other audited repositories and observed status

| Repository | Observed evidence / status | Follow-up |
|---|---|---|
| `shivasha` | React 19 + Vite 7; legacy Node/Express/MongoDB/JWT/Socket.IO stack documented | Preserve and map legacy modules to seven-app owners |
| `shivasha-master-dashboard` | React 18 + Vite 6 + Express | Confirm its future role; avoid duplicate control planes |
| `shivasha-secure-cloud-server` | Node built-ins + Shivasha Lite append-only JSONL prototype; single-process, not production cloud | Continue security, tenant isolation, replication and recovery gates |
| `shivasha-sql` | Rust engine direction; architecture/foundation only | Build and verify SQL correctness, durability, recovery and security before app integration |
| `shivasha-ciam-cloud-security` | Four-app/legacy Keycloak prototype; PostgreSQL Compose persistence | Follow the seven-app CIAM migration plan; do not claim Shivasha SQL compatibility without a supported, tested adapter |
| `shivasha-power-bi` | React 18 + Vite 6 | Integrate through approved Shivasha APIs and SQL when ready |
| `shivasha-erp` | Product docs and integration audit; runtime/schema not implemented | Keep modular monolith and Shivasha SQL target |
| `shivasha-global-projects-leads` | Shivasha SQL/API target documented; proposed endpoints, not implemented | Align contracts with Core and SQL adapter |
| `shivasha-money-balance` | Static JavaScript; local browser storage | Treat as prototype until secure server-side persistence exists |
| `shivasha-seva` | Static website; forms do not submit to a backend | Keep public info site distinct from future case-management backend |
| `shivasha-live-movies` | React 18 + Vite 6 + Capacitor | Preserve provider/copyright restrictions; server-side API boundary |
| `shivasha-tv-serials` | React 19 + Vite 6 + Capacitor | Preserve attribution and licensed-source rules |
| `atmabodh` | HTML/PWA + Capacitor | Keep as top-level governance/spiritual product as separately defined |
| `sarkari-yojana-video-app` | React + TypeScript + Vite 7 web; Node/TypeScript API; tests/typecheck scripts | Reuse TypeScript patterns as a reference; app is separate from the seven-app list unless architecture is revised |
| `eoss---my-website` | README documents React + FastAPI + MongoDB + Stripe legacy setup | Do not reuse external DB/payment dependencies as Shivasha defaults |
| `KTL-Daily-Tasks` | Node.js + Express + MongoDB; README describes Render; no authentication in documented initial version | High-priority security and hosting/data architecture remediation |
| `KTL-PVT-LTD-` | Static PWA; localStorage; README says no shared database, login or server backups | Keep separate from KTL Daily Tasks; design secure multi-user storage before sensitive records |
| `github-server-platform` | Self-hosting foundation; includes MongoDB Community template not connected to live Shivasha backend | Retire/contain legacy template from canonical Shivasha SQL architecture |
| `shivasha-banking-enterprise-system` | Banking simulation concept; synthetic data only; Shivasha SQL target | Keep synthetic data and strict authorization/regulatory gates |
| `shivasha-exam-prep`, `sarkari-yojana-video-app`, `My-portfolio-`, `-it-support-engineer`, `shivasha-live-news`, `local-repo`, `shivasha-demo` | Readme/documentation inspected; several are static or documentation-first | Inspect source and manifests before assigning deeper framework status |

## 5. KTL data isolation requirements

KTL may be hosted on Shivasha-controlled infrastructure, but must retain:
- A separate KTL database boundary and service identity.
- Separate employee/customer roles and server-side authorization.
- Encryption in transit and at rest, key separation and secrets management.
- Independent backup schedule, restore tests, retention and audit trails.
- Export/migration capability for KTL if it later moves to KTL-owned servers.
- Company authorization before any real KTL data is copied, migrated or processed.

The README's MongoDB/Render setup is recorded as legacy repository documentation, not as an approved future architecture.

## 6. Recommended implementation sequence

1. **Inventory and evidence:** inspect every relevant repository's full dependency manifests, lockfiles, nested packages, source imports, workflows and deployment files.
2. **Security and data boundaries:** resolve KTL isolation, legacy MongoDB/PostgreSQL references, CIAM and Shivasha SQL integration constraints.
3. **TypeScript foundation:** select one low-risk service or app module for a pilot; define strict compiler settings and shared API types.
4. **AI service foundation:** define one Python service boundary and select one framework for one real use case; compare alternatives before adoption.
5. **Next.js evaluation:** use only when SEO/SSR or another measurable requirement justifies it.
6. **Testing and rollout:** add unit, integration, security, migration, performance and rollback tests; deploy only to Shivasha-controlled infrastructure after approval.

## 7. Audit limitations and next checks

- The initial inventory found 33 repositories in the connected GitHub account search. The audit inspected selected manifests and README/architecture files, not every file in every repository.
- GitHub code search indexing was available for the main `shivasha` repository only in the inventory result. No LangChain, LangGraph, CrewAI, AutoGen, Next.js or TypeScript matches were returned by the searches run against that indexed repository; this does not prove those dependencies are absent from every repository.
- A missing root `package.json` does not mean a repository has no nested package or framework.
- Before changing dependencies, run a complete repository-by-repository manifest/source audit and verify current branches and build workflows.

## 8. Change log

- 2026-12-15: Initial registry created from GitHub repository inventory, selected package manifests and README/architecture evidence.
- No dependencies were installed, no application code was migrated, and no deployment was performed as part of this registry update.


## 9. Additional source and CI verification — 2026-12-15

A follow-up inspection fetched the current default-branch source files for the main architecture, SQL, CIAM, cloud prototype, Power BI and ExamPrep repositories.

### Verified findings

- **Main Shivasha CI:** `.github/workflows/docker-validation.yml` runs on pushes, pull requests and manual dispatch when relevant Docker/app files change. It validates Compose configuration and builds backend/frontend Docker images. It does not deploy to production.
- **Seven-app map:** the canonical architecture document explicitly defines seven independent apps and 47 menu entries. The planned hostnames are not evidence of DNS or live production hosting. Shared identity/SSO is optional; apps should not depend on a central login service to remain available.
- **Shivasha SQL:** `Cargo.toml` defines a Rust workspace with `shivasha-sql-core` and `shivasha-sql-cli`, Rust edition 2024, minimum Rust 1.85, and `unsafe_code = "forbid"`. The README explicitly states architecture/foundation stage and not production-ready. Do not connect production app data yet.
- **CIAM:** the checked-in CIAM README confirms a legacy four-client Keycloak prototype backed by PostgreSQL Compose. The migration plan confirms the additional three app clients are not present in the current realm export and the seven-app migration is optional/unimplemented. Shivasha SQL compatibility is an open engineering investigation, not a completed integration.
- **Cloud:** the secure-cloud-server README explicitly labels Shivasha Lite as a single-process JSONL prototype with a global owner token, no tenant isolation, no per-app authorization, no multi-node replication and no production deployment. Do not call it production cloud or onboard customers.
- **Power BI:** the package manifest verifies React 18.3 + Vite 6.0; the manifest alone does not prove a working connection to Shivasha SQL or production data services.
- **ExamPrep:** the README describes a static PWA and explicitly says the YouTube video catalogue is not live-synced; a YouTube Data API key is not configured.
- **Physics app:** no standalone repository with an unambiguous Physics-app name was present in the 33-repository inventory. Science Learning is already a module in the canonical Edutech app map. Treat Physics as an Edutech module unless a separate repository is identified and approved; do not create a duplicate app.

### Important separation of evidence

The source-level checks above confirm repository configuration and documented design only. They do not prove successful production deployment, real data capacity, multi-region operation, SQL engine correctness, or secure multi-tenant operation. Those require executable tests and infrastructure evidence.
