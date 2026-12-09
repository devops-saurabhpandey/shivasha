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

## Shared engineering baseline

- SHIVASHA-owned compute, network, identity, control plane, and storage as they become available; no public-cloud dependency or paid deployment without explicit approval.
- SHIVASHA CIAM for authentication and app membership; company/tenant-scoped authorization and least privilege.
- SHIVASHA DB / SHIVASHA SQL as the target data platform. Do not silently substitute PostgreSQL, MongoDB, Firebase, or another external database.
- API contracts, input validation, audit events, backups, restore drills, observability, and documented retention.
- Responsive web dashboard with accessible tables, filters, exports, and role-aware views.
- Automated unit, integration, authorization, migration, load, and security tests.
- Synthetic or openly licensed sample data only. No personal, classified, critical-infrastructure, or real operational data.
- Clear demo banner: "Educational simulation — not an official government/PSU system."

## Delivery sequence

### Phase 0 — portfolio foundation
- Confirm repository and shared-core placement; avoid duplicate repositories.
- Define reusable tenant, user, role, audit, asset, work-order, inventory, incident, and reporting concepts.
- Record SHIVASHA DB / SHIVASHA SQL readiness gaps before implementation.
- Add threat model, data classification, test strategy, and demo-data policy.

### Phase 1 — Project 1: power generation operations simulation
Build a read-only simulation first:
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
