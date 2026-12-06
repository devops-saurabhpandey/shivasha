# Shivasha AI/ML — Infrastructure Audit (Repository Evidence)

**Audit date:** 2026-12-06
**Scope:** GitHub-visible documentation and manifests only.
**Status:** Preliminary repository audit; physical host and live services have not been inspected.

## Executive result

The AI/ML architecture can proceed as a design and synthetic-data prototype, but production data pipelines, model training services and application integrations are **blocked** until Shivasha-owned infrastructure and the database contract are verified.

## Evidence reviewed

### 1. Shivasha Cloud — `devops-saurabhpandey/shivasha-secure-cloud-server`
The README describes a Node.js built-in-modules API and an early single-process prototype using the Shivasha Lite JSONL document store. It explicitly states that the service is not a production cloud/customer-hosting service and currently lacks tenant isolation, per-app authorization, rate limiting, TLS termination, multi-node replication and production deployment workflow. The default API binding is loopback-only.

The Cloud architecture describes a target single-node layout, not a verified deployed environment. Its security baseline says all host checklist items remain pending until the actual host is inspected. The roadmap also lists Ubuntu/Docker host inspection and secure single-node controls as pending.

### 2. Shivasha Master Dashboard — `devops-saurabhpandey/shivasha-master-dashboard`
The README defines:
- **Shivasha DB** as the database service/API.
- **Shivasha Lite v1** as its append-only JSON Lines journal storage engine.
- No SQLite, MongoDB, PostgreSQL or other database package as the v1 storage engine.
- Single-process/single-node limitations; no replication, distributed transactions or multi-user RBAC.
- Optional AES-256-GCM encryption and protected backup/restore APIs.

The package manifest confirms a Node/Express application with a test script. The reviewed documentation does **not** establish that a relational/query-language implementation called Shivasha SQL exists yet. Therefore AI/ML production persistence must not claim SQL support or silently substitute an external database.

### 3. Main Shivasha application — `devops-saurabhpandey/shivasha`
The README describes a React/Vite frontend and a Node/Express API with MongoDB/Mongoose as the existing legacy application stack. It also documents a GitHub Pages frontend and backend configuration requirements. This is a mismatch with the current owner requirement that all applications move to Shivasha-owned infrastructure and Shivasha SQL. Do not connect AI/ML production pipelines to the legacy external/third-party database configuration until a reviewed migration plan is approved and completed.

## Readiness matrix

| Area | Repository evidence | AI/ML decision |
|---|---|---|
| Shivasha Cloud compute | Single-node prototype; live host not verified | Block production workloads |
| Network/TLS/gateway | Hardened public gateway not established | Keep private/loopback |
| Identity/RBAC | Cloud API uses one global owner token; no multi-user RBAC | Define Shivasha Identity integration first |
| Shivasha DB | JSONL document-store API exists in project documentation | Suitable only for constrained prototype metadata, not assumed high-volume analytics |
| Shivasha SQL | No verified SQL engine/interface in reviewed files | Treat as not yet implemented/verified |
| Data storage | Local journal and Docker volume described | Need capacity, durability and backup/restore evidence |
| Backups | Protected backup/restore endpoints; off-host schedule and restore validation pending | Test before storing important datasets |
| ML compute | No verified GPU/CPU capacity inventory | Select model sizes only after hardware inventory |
| Deployment | GitHub Actions tests exist; production deployment not established | CI is not proof of production hosting |
| Multi-region | Long-term direction only | Not in current implementation scope |

## Required next work (in order)

1. **Host inventory:** record actual Shivasha-owned host, OS, CPU, RAM, disk/free space, power, internet, firewall, Docker/Compose versions and uptime constraints.
2. **Identity contract:** identify the authoritative Shivasha Identity/CIAM service and document service-to-service auth, user identity, roles, tenant boundaries and audit events.
3. **Shivasha SQL decision:** locate an existing implementation if present; otherwise design and implement a Shivasha-owned SQL engine/API as a separate reviewed project. Define supported SQL subset, transactions, indexing, concurrency, backup, recovery, migrations and compatibility tests before production use.
4. **Storage and backup:** define approved dataset/model-artifact storage, encryption/key handling, retention/deletion, off-host backup and restore drills.
5. **Synthetic Data Intelligence prototype:** only after the interfaces above are agreed, build source registry, schema validation, lineage and pipeline-run metadata using synthetic/non-sensitive fixtures.
6. **Capacity test:** benchmark representative ingestion, query and model workloads on the actual host; publish measured limits rather than promising arbitrary record counts.
7. **Security gate:** no public exposure, customer data or automated high-impact decisions until authentication, authorization, tenant isolation, monitoring, recovery and independent review pass.

## Explicit exclusions

- No paid cloud or hosted AI provider.
- No external database or external data warehouse.
- No production customer data in prototypes.
- No public endpoint or customer onboarding.
- No claim that Shivasha SQL, a GPU cluster, multi-region cloud or production AI platform is already operational.

## Acceptance evidence for closing this audit

Attach dated host inventory, network diagram, identity contract, Shivasha SQL status/design, storage/backup restore test, CI results and a security review. Update this report only from observed evidence.
