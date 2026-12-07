# Shivasha Global — Repository and Infrastructure Assessment

**Assessment type:** Repository-level review  
**Runtime verification:** Not performed  
**Production approval:** Not granted

## Repositories reviewed

### 1. `devops-saurabhpandey/shivasha`
- Default branch observed: `main`.
- Main README describes React 19/Vite frontend, Node.js/Express API, MongoDB/Mongoose, JWT and Socket.IO.
- Existing documentation includes `docs/SHIVASHA_INFRASTRUCTURE.md` and `docs/SHIVASHA_GLOBAL_SUPER_APP_PLAN.md`.
- Current infrastructure document describes a self-hosted MongoDB engine for compatibility with existing Mongoose models.
- Decision: use this repository for cross-project architecture and integration documentation, not as a second cloud server.

### 2. `devops-saurabhpandey/shivasha-secure-cloud-server`
- Private repository; default branch observed: `main`.
- README describes a Node.js single-process prototype, loopback-first API, append-only JSONL store reuse, optional AES-256-GCM encryption, token-protected data/backup endpoints and GitHub Actions checks.
- README explicitly states it is not production cloud infrastructure and lacks tenant isolation, replication and production deployment workflow.
- Existing docs include architecture, Cloud Platform Roadmap, GitHub operating model and single-node security baseline.
- Decision: this is the canonical Cloud infrastructure implementation repository. Extend it; do not create another Cloud repository.

### 3. `devops-saurabhpandey/shivasha-master-dashboard`
- Private repository; default branch observed: `main`.
- README describes Shivasha DB as a service/API and Shivasha Lite v1 as an append-only JSONL storage engine.
- Documented limitations include single-process operation, no multi-node replication or distributed transactions, optional at-rest encryption, and incomplete role-based access and off-host backup automation.
- Decision: preserve as the canonical current dashboard/storage prototype. Treat its engine as an MVP, not a production-certified distributed database.

### 4. `devops-saurabhpandey/shivasha-ciam-cloud-security`
- Private repository; default branch observed: `main`.
- README describes Keycloak, PostgreSQL identity storage, OIDC Authorization Code + PKCE, token validation, application-specific roles and a shared API.
- README lists a production-readiness gate including HTTPS, SMTP, administrator MFA, backups, monitoring, tenant authorization, testing and privacy review.
- Decision: retain the existing CIAM implementation until a reviewed migration design exists. The long-term Shivasha SQL direction must not cause an unsafe identity-store replacement.

## Important findings

1. The repositories already have distinct responsibilities. A new parallel Cloud, DB, CIAM or dashboard repository would create duplication and split ownership.
2. The current main app's MongoDB/Mongoose data model, CIAM's PostgreSQL identity store and Shivasha Lite's JSONL journal are three different existing implementation realities. They must not be represented as one already-integrated Shivasha SQL platform.
3. GitHub repository inspection does not prove the state of a local machine, physical server, firewall, network, running containers, DNS, backup jobs or production deployment.
4. No server hardware or current host capacity was verified in this assessment.
5. No public launch, customer onboarding, data migration, paid infrastructure purchase or external service activation was performed.

## Next evidence required

- Host model, CPU, RAM, storage type/capacity and available free space.
- OS version, kernel, container runtime and Compose version.
- Network topology, ISP reliability, router/firewall capabilities and remote-access method.
- Backup destination, encryption/key custody and last successful restore test.
- Current services, listening ports, bind addresses and access policy.
- Current CI test status and deployment workflow status for each canonical repository.

## Safe collection rule

Collect inventory and health metadata only. Never request or print passwords, private keys, API tokens, full environment files, customer records or personal files. Do not run destructive cleanup, public exposure, migrations or paid provisioning during assessment.
