# Shivasha AI/ML — Five-Project Architecture

**Status:** Architecture plan; implementation has not started.
**Branch:** `architecture/shivasha-ai-ml-five-projects`
**Owner:** Shivasha
**Infrastructure policy:** All production data, model artifacts, identity, compute, networking and control-plane services must run on Shivasha-owned infrastructure. Do not introduce external cloud hosting, managed databases, hosted AI APIs or third-party data processors without explicit approval.

## 1. Selected portfolio

The five approved projects are:

1. **Shivasha Data Intelligence** — the foundational data ingestion, quality, cataloguing, lineage, governance and analytical dataset platform.
2. **Shivasha Predictive AI** — forecasting for demand, supply, sales, inventory, revenue and operational capacity.
3. **Shivasha AI Analytics** — business intelligence, explainable metrics, natural-language-to-report workflows and scheduled reports.
4. **Shivasha Recommendation AI** — explainable matching and ranking for customers, products, services, projects and marketplace participants.
5. **Shivasha AI Security** — anomaly detection, fraud-risk signals, abuse detection and security-event prioritisation.

## 2. Dependency order

Build the shared foundation first, then add the four intelligence applications:

`Shivasha Sources -> Data Intelligence -> Governed Features/Datasets -> Shared ML Runtime -> Four AI Applications`

The four dependent applications must not create separate shadow data platforms. They consume governed datasets and publish versioned outputs through authenticated Shivasha APIs.

## 3. Logical architecture

- **Source systems:** Shivasha ERP/MIS/CRM, Money Balance, Marketplace, Cloud control plane and other authorised Shivasha applications.
- **Ingestion:** authenticated batch imports and event/API ingestion; schema validation; idempotency; dead-letter handling.
- **Data Intelligence:** catalogue, metadata, quality checks, lineage, access policies, retention and dataset versioning.
- **Storage:** Shivasha-owned storage for raw, cleaned and curated datasets plus model artefacts and audit records.
- **Database:** target is **Shivasha SQL**. Do not silently substitute PostgreSQL, MongoDB, a hosted warehouse or another external database. Until Shivasha SQL is implemented and tested, persistence-dependent production work is gated; architecture prototypes may use synthetic, non-sensitive fixtures only.
- **ML runtime:** reproducible training jobs, model registry, evaluation, approval, deployment, inference and rollback.
- **Security:** Shivasha Identity, least-privilege service identities, encryption in transit/at rest, secrets management, audit trails, tenant isolation, rate limits and data minimisation.
- **Operations:** Shivasha-owned monitoring, backups, restore drills, capacity limits and incident procedures.

## 4. Project responsibilities

### A. Shivasha Data Intelligence (Phase 1)
- Source registry and connector contracts.
- Dataset schemas, validation and quality scoring.
- Data lineage and versioned snapshots.
- Consent, purpose limitation, retention and deletion workflows.
- Role-based access and audit history.
- Data export/import controls and reproducible pipeline runs.

### B. Shivasha Predictive AI
- Demand and supply forecasts with confidence intervals.
- Sales, inventory and cash-flow forecasting.
- Backtesting against simple baselines.
- Drift monitoring and human review before consequential actions.
- Forecast explanations, data freshness and model-version display.

### C. Shivasha AI Analytics
- Trusted metric definitions and report catalogue.
- Drill-down dashboards and scheduled report generation.
- Natural-language questions mapped only to approved metrics and safe query templates.
- Source citations/lineage for each reported metric.
- No unrestricted text-to-SQL execution.

### D. Shivasha Recommendation AI
- Candidate generation followed by ranking.
- Explicit business rules, relevance and fairness checks.
- Explainable recommendation reasons.
- User controls, feedback and opt-out.
- Offline evaluation before controlled rollout.

### E. Shivasha AI Security
- Event normalisation and baseline behaviour.
- Anomaly and fraud-risk scoring as decision support, not automatic proof.
- Alert triage, evidence trail and analyst feedback.
- False-positive monitoring and escalation policy.
- No autonomous account suspension or irreversible action without approved safeguards.

## 5. Shared API boundaries

Initial API contract proposals (not implemented endpoints):

- `/api/data-sources` — authorised source registration and status.
- `/api/datasets` — dataset metadata, versions and quality.
- `/api/pipelines/runs` — pipeline execution status.
- `/api/models` — approved model metadata and versions.
- `/api/predictions` — forecast requests and results.
- `/api/analytics/reports` — approved report definitions and results.
- `/api/recommendations` — ranked candidates and explanations.
- `/api/security/signals` — risk signals and analyst review.

Every endpoint requires Shivasha Identity authentication, tenant/ownership checks, schema validation, rate limits and audit events. These paths are design proposals only.

## 6. Delivery phases and exit criteria

1. **Discovery and infrastructure audit:** identify Shivasha-owned compute, network, identity, storage, SQL status and current application source repositories. No production data movement until ownership and security are verified.
2. **Data Intelligence foundation:** implement source contracts, synthetic-data pipeline tests, schema registry, lineage, access controls and operational metrics.
3. **ML runtime:** reproducible training/inference, model registry, evaluation gates and rollback using synthetic datasets.
4. **Predictive AI pilot:** select one measurable business use case; compare against a naive baseline; document forecast error and confidence.
5. **AI Analytics pilot:** implement a small set of reconciled business metrics and traceable reports.
6. **Recommendation pilot:** offline ranking evaluation, explanation quality and user feedback controls.
7. **AI Security pilot:** replay synthetic security events, measure precision/recall and false-positive rates; human review required.
8. **Controlled integration:** integrate with Shivasha applications only after security review, performance tests, backup/restore verification and owner approval.

Each phase must have a reviewed design, automated tests, documented operational runbook and explicit acceptance evidence before moving to production.

## 7. Non-functional acceptance gates

- No external cloud, hosted AI API or external database dependency without explicit approval.
- No sensitive production data in test fixtures, public repositories or model-training samples without documented authorisation.
- Dataset lineage, model version, evaluation results and data freshness are visible for every material prediction or report.
- Authentication, authorisation, tenant isolation, audit logging and retention/deletion tests pass.
- Backups and restore are tested on Shivasha-owned infrastructure.
- Load tests use declared workloads and measured hardware; do not claim support for arbitrary record counts without evidence.
- Human review remains in place for financial, security and other high-impact decisions.

## 8. Current reality and blockers

This document records the approved architecture direction; it does not claim that the five products, Shivasha SQL, ML runtime, compute cluster or APIs are already implemented. The existing repository contains legacy application technology references. Before coding production integrations, inspect the active backend and Shivasha infrastructure repositories, reconcile the legacy stack with the infrastructure policy, and document the actual available hardware and services.

## 9. First implementation task

Complete an infrastructure and repository inventory:
- identify the authoritative Shivasha-owned server and network;
- identify the current Shivasha Identity implementation;
- verify the current Shivasha SQL implementation status and interface;
- identify approved storage and backup paths;
- locate the authoritative repositories for ERP/MIS/CRM, Money Balance and Cloud;
- create a synthetic-data-only Data Intelligence proof of concept after the above interfaces are verified.

No external service or database is to be provisioned as a shortcut.
