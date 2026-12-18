# SHIVASHA Government & PSU Project Portfolio Roadmap

## Purpose and status

This is a portfolio of independent, clearly labelled **educational simulations** inspired by broad public-sector and PSU business domains. It is not an official government/PSU system, contract, endorsement, or representation of access to operational infrastructure.

The portfolio must demonstrate production-minded software engineering while using SHIVASHA-owned infrastructure and the SHIVASHA DB / SHIVASHA SQL direction. Do not introduce a separate duplicate application or repository without an explicit architecture decision.

## Portfolio projects

1. **Power generation operations simulation (NTPC-inspired):** plant KPIs, equipment condition, maintenance work orders, alarms, shift handover, and predictive-maintenance demonstrations using synthetic data only.
2. **Oil-field asset maintenance simulation (ONGC-inspired):** asset registry, inspection schedules, work orders, spare parts, and downtime analysis.
3. **Fuel inventory and distribution simulation (IndianOil-inspired):** depot stock, receipts, dispatches, reconciliation, and exception reporting.
4. **Electricity transmission monitoring simulation (Power Grid-inspired):** simulated substation/line telemetry, availability, outage events, and alert triage.
5. **Mining production and safety simulation (Coal India-inspired):** production shifts, equipment availability, hazard observations, incident workflow, and safety audit trail.
6. **Steel quality management simulation (SAIL-inspired):** batch traceability, inspection plans, non-conformance records, and corrective actions.
7. **Industrial maintenance ERP simulation (BHEL-inspired):** equipment register, preventive maintenance, work orders, inventory reservations, and cost reporting.
8. **Secure inventory and audit simulation (BEL-inspired):** classified-data-safe demo labels, least-privilege access, inventory movement approvals, and tamper-evident audit events. No defence-sensitive data.
9. **Aircraft component lifecycle simulation (HAL-inspired):** synthetic component records, maintenance history, inspection due dates, and traceability. No real aircraft or restricted technical data.
10. **Telecom network operations simulation (RailTel-inspired):** synthetic network topology, service health, incident tickets, SLA dashboards, and security event triage.

## Verified repository baseline and architecture gates

The following is the observed repository state at the time this roadmap was reviewed; it is not a claim that the target architecture is already production-ready.

- The existing `shivasha` application currently uses a React/Vite frontend and a Node.js/Express API backed by MongoDB/Mongoose. Its existing modules should be preserved; do not silently add another MongoDB-dependent module for this portfolio.
- The separate `shivasha-ciam-cloud-security` repository documents a self-hosted Keycloak identity provider, with PostgreSQL for Keycloak's identity data. It is a development foundation and its README lists production-readiness work still outstanding. Do not confuse Keycloak's own identity-store database with the application data platform.
- The separate `shivasha-master-dashboard` repository documents Shivasha DB / Shivasha Lite v1 as an append-only JSONL journal with a single-process document API. Its own documentation identifies important MVP limits: no multi-node writers, distributed transactions, tenant-aware multi-user authorization, or production certification.
- The separate `shivasha-secure-cloud-server` repository describes an early single-process prototype, without tenant isolation or a live CIAM connection. It is not yet a production hosting platform.

### Mandatory pre-implementation gates

1. Define and review a versioned Shivasha SQL / Shivasha DB contract for records, queries, indexes, constraints, transactions, concurrency, pagination, backups, restore, and schema evolution. Document unsupported capabilities honestly.
2. Prove the database service's durability, crash recovery, concurrent access behavior, authorization boundary, tenant isolation, backup/restore, and performance with automated tests before using it for operational application data.
3. Define the supported CIAM integration contract for OIDC token validation, application audience/client, tenant membership, role mapping, token expiry/revocation behavior, and audit identity. Verify it end to end.
4. Decide the approved deployment topology on Shivasha-controlled hardware/network, including secrets, TLS termination, monitoring, backup location, recovery objectives, and rollback.
5. Only after gates 1–4 pass, implement persistent NTPC-simulation APIs against the approved Shivasha DB interface. Until then, any UI prototype must use clearly synthetic, non-persistent fixtures and must not imply production readiness.

## Shared engineering baseline

- SHIVASHA-owned compute, network, identity, control plane, and storage as they become available; no public-cloud dependency or paid deployment without explicit approval.
- SHIVASHA CIAM for authentication and app membership; company/tenant-scoped authorization and least privilege.
- SHIVASHA DB / SHIVASHA SQL as the target application data platform. Do not silently substitute PostgreSQL, MongoDB, Firebase, or another external database for application data.
- API contracts, input validation, audit events, backups, restore drills, observability, and documented retention.
- Responsive web dashboard with accessible tables, filters, exports, and role-aware views.
- Automated unit, integration, authorization, migration, load, and security tests.
- Synthetic or openly licensed sample data only. No personal, classified, critical-infrastructure, or real operational data.
- Clear demo banner: "Educational simulation — not an official government/PSU system."

## Delivery sequence

### Phase 0 — portfolio foundation
- Confirm repository and shared-core placement; avoid duplicate repositories.
- Define reusable tenant, user, role, audit, asset, work-order, inventory, incident, and reporting concepts.
- Complete the mandatory architecture gates above and record any remaining readiness gaps.
- Add threat model, data classification, test strategy, and demo-data policy.

### Phase 1 — Project 1: power generation operations simulation

Build a read-only simulation first, after the architecture gates pass:
- Plant, unit, equipment, and sensor catalogue.
- Synthetic telemetry ingestion and time-series views.
- Threshold-based alarms with acknowledgement and audit trail.
- Maintenance work orders and shift handover.
- KPI dashboard: availability, planned/unplanned downtime, alarm backlog, and maintenance due.
- Predictive-maintenance model only after baseline data quality and evaluation are established; show confidence and limitations.

### Acceptance criteria for Project 1

- Demo data is visibly synthetic and cannot be confused with live plant telemetry.
- No write path to real industrial control systems; no OT/SCADA connectivity.
- Tenant and role isolation is tested.
- Every alarm acknowledgement and work-order state change is audited.
- Dashboards reconcile to source synthetic events.
- Automated tests and setup documentation pass on SHIVASHA-owned infrastructure.
- Performance targets are measured and documented rather than claimed without evidence.

## Governance and release gates

A project is not complete because a roadmap or UI exists. Mark it complete only after implementation, tests, security review, documentation, and a reproducible demo have passed. Any real government procurement, integration, or deployment requires the relevant formal authorization, contract, security assessment, and data-access approval.
