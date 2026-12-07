# SHIVASHA GLOBAL — Master Architecture

**Status:** Architecture baseline / planning document  
**Priority:** Infrastructure first  
**Goal:** Build a Shivasha-owned technology ecosystem that can expand from an initial private, single-node foundation to a secure multi-region platform.

## 1. Mission and non-negotiable principles

1. Shivasha owns and controls its production infrastructure, workloads, data, identity, network policies, and operational decisions.
2. GitHub is used for source control, review, issue tracking, and CI automation; GitHub is not the production runtime or customer-data store.
3. No paid cloud, domain, hardware, or external managed service is provisioned without explicit owner approval.
4. No public exposure or customer onboarding before the relevant security, reliability, privacy, and recovery gates pass.
5. Existing Shivasha repositories and applications are reused; do not create duplicate Cloud, database, CIAM, or dashboard projects.
6. Keep control-plane services separate from application workloads and keep internal data services private.
7. Prefer open standards and replaceable components. A product name does not imply that a component is already implemented or production-ready.
8. Treat personal data, customer data, secrets, and production backups as private assets; never commit them to Git.

## 2. Layered target architecture

| Layer | Responsibility | Initial boundary |
|---|---|---|
| Physical foundation | Owned server hardware, power, cooling, connectivity | Inventory existing equipment before buying anything |
| Infrastructure | Linux host, compute, virtualization/containers, private networking, storage | One secured host for development and controlled testing |
| Control plane | Inventory, provisioning, deployment orchestration, health, logs, policy, audit | Owner-only and private; no public admin endpoint |
| Identity and security | Shivasha CIAM, SSO, authorization, secrets, encryption, audit | Integrate only through documented and tested contracts |
| Data platform | Shivasha DB / Shivasha SQL, object/file storage, backup, restore, replication | Current storage engine is an MVP; do not claim distributed SQL capability |
| Intelligence | AI/ML, search indexing, recommendations, automation | Add only after compute, data governance, and security foundations |
| Shared services | API gateway, messaging, notifications, email, payments, integration | Each service gets an owner, API contract, and security boundary |
| Applications | Social, Business, ERP, EdTech, MarketMind, Marketplace, Workspace, Search and future products | Existing applications remain separate workloads with shared platform contracts |

## 3. Logical platform components

- **Shivasha Compute:** host inventory, workload scheduling, CPU/RAM/disk limits, container lifecycle, later virtual machines and accelerator support.
- **Shivasha Network:** private network, firewall, DNS, reverse proxy, TLS, routing, rate limiting, monitoring and later regional traffic management.
- **Shivasha Storage:** persistent volumes, object/file storage, encrypted backups, restore validation and later replication.
- **Shivasha Control Plane:** authenticated owner dashboard and API for inventory, deployments, health, logs, policies and audit.
- **Shivasha CIAM:** central identity and SSO; application-specific authorization remains enforced by each service.
- **Shivasha DB / Shivasha SQL:** Shivasha-owned database product direction. Engine capabilities and production readiness must be proven through design, tests, recovery drills and independent review.
- **Shared Core:** documented service contracts, tenant boundaries, common audit and integration patterns used by Shivasha applications.

## 4. Repository ownership map

| Repository | Canonical responsibility | Rule |
|---|---|---|
| `shivasha` | Main product, shared architecture documents and application integration | Do not turn it into a second Cloud server |
| `shivasha-secure-cloud-server` | Canonical Shivasha Cloud infrastructure/control-plane foundation | Extend this repository for Cloud implementation; do not create another Cloud repo |
| `shivasha-master-dashboard` | Existing Shivasha Master Dashboard and Shivasha Lite / Shivasha DB prototype | Keep its data engine separate until a reviewed integration/migration plan exists |
| `shivasha-ciam-cloud-security` | CIAM and SSO foundation | Treat its current Keycloak/PostgreSQL stack as an existing implementation dependency to be reviewed, not as proof of the final Shivasha SQL architecture |
| Product repositories | Individual applications and services | Consume approved platform APIs; no direct access to another app's private database |

## 5. Current-state constraints

- The main Shivasha application currently documents a React/Vite frontend, Node/Express API, MongoDB/Mongoose data access, JWT authentication and Socket.IO. Replacing its data layer requires a planned migration of models, queries, indexes, data and tests; changing a connection string is not sufficient.
- Shivasha Cloud documents itself as an early single-process prototype. It is not a production cloud, multi-tenant hosting platform or globally available service.
- Shivasha Master Dashboard describes Shivasha Lite v1 as an append-only JSONL journal with a single-process limitation. It does not currently provide distributed transactions, multi-node replication, or production-certified database guarantees.
- The CIAM repository currently describes Keycloak with PostgreSQL. Any move toward Shivasha SQL must preserve identity data, security controls and tested migration/rollback paths. Do not remove or replace the existing identity database as an unreviewed shortcut.
- WSL2 and a phone are development tools, not guaranteed 24/7 production infrastructure. A production host needs reliable power, connectivity, monitoring, backups and recovery.
- A global service requires operational staff, security response, compliance, capacity, funding and regional infrastructure—not just code or a world map.

## 6. Environment progression

1. **Development:** local/WSL/Android-assisted workflows; no public customer data.
2. **Private single-node validation:** Shivasha-controlled host, private network, owner-only access, encrypted backups and tested restore.
3. **Internal production:** hardened gateway, monitoring, patching, access controls, documented incident response and service-specific readiness.
4. **Multi-node:** independent failure domains, replicated storage/data, tested failover, capacity controls and operational runbooks.
5. **Multi-region:** regional data placement, routing, consistency strategy, disaster recovery, data residency and country-specific compliance.

Do not skip gates. A multi-region diagram is a target design, not a claim that regions exist.

## 7. Architecture decision records required

Before implementation expands, record decisions for:
- Host operating system and supported hardware.
- Container runtime and workload isolation.
- Network segmentation, remote administration and TLS termination.
- Shivasha DB / Shivasha SQL product scope, storage engine, query model and migration path.
- Identity provider integration and CIAM-to-Shared-Core contract.
- Secret/key custody, rotation and recovery.
- Backup retention, off-host storage, restore objectives and disaster recovery.
- Monitoring, alerting, audit retention and incident response.
- Tenant isolation and data deletion before external customer onboarding.
- Data residency and privacy requirements before serving each country.

## 8. Definition of the first milestone

The first milestone is **Private Infrastructure Foundation**, not public cloud launch.

It is complete only when:
- Existing repositories and hardware are inventoried.
- The chosen host and its limits are documented.
- Private network and firewall boundaries are reviewed.
- Admin and data services are not publicly exposed.
- Secrets are kept outside Git and protected at rest.
- Backups are encrypted, stored separately and restore-tested.
- Health, disk, resource and security monitoring are available.
- A restart and recovery drill is documented.
- No paid commitment was made without owner approval.

## 9. Explicit non-goals for the first milestone

- No public customer hosting.
- No public database or Docker socket.
- No automatic deletion of user files or GitHub data.
- No production data migration.
- No replacement of the existing CIAM database.
- No claim of global uptime, multi-region replication, distributed SQL, or hyperscale capacity.
- No paid service activation without explicit approval.
