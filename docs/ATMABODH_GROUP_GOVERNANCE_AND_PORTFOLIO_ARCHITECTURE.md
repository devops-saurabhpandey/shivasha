# Atmabodh Group Governance & Shivasha Portfolio Architecture

**Status:** Proposed architecture amendment for review; not a legal incorporation or implemented operating system.
**Parent governance:** Atmabodh
**Operating group:** Shivasha Global
**Canonical seven-app architecture:** `docs/SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md`

## 1. Group structure

Atmabodh is the parent-level purpose, principles and governance body. Shivasha Global is the business and technology operating group.

```text
Atmabodh — Parent Governance
└── Shivasha Global — Operating Group
    ├── Seven independent applications
    │   └── 47 mapped menu entries (see canonical seven-app architecture)
    ├── Shared Shivasha Global Core
    └── Business portfolio / future ventures
```

This is an internal product and governance architecture. It does not itself create a holding company, subsidiary, trust, legal entity, board, regulated financial institution or healthcare provider. Legal structure and authority must be reviewed separately before being represented externally.

## 2. Atmabodh parent-governance responsibilities

Atmabodh sets group-wide principles, oversight requirements and accountability. It should not become a technical dependency that prevents Shivasha apps from operating independently.

### 2.1 Risk Management
- Maintain a group-wide risk register covering legal, regulatory, financial, commercial, technology, cybersecurity, privacy, operational, people, reputation, AI and international risks.
- Assign each risk an accountable owner, likelihood, impact, inherent and residual rating, mitigation, due date, evidence and escalation status.
- Review critical/high risks on a defined cadence and after material incidents or business changes.
- Record accepted risks with approver, rationale, expiry/review date and compensating controls.
- Escalate overdue controls, material incidents and risk-limit breaches to the designated group governance authority.

### 2.2 Finance, audit and capital allocation
- Define budgeting, cash-flow visibility, spending authority and approval thresholds.
- Track revenue, costs, liabilities, taxes, commitments and venture-level performance separately.
- Require documented business cases and staged funding for new ventures.
- Maintain separation of duties for payment approval, reconciliation and audit.
- Do not describe forecasts, targets or dashboard placeholders as actual financial results.

### 2.3 Legal and compliance oversight
- Maintain a jurisdiction-wise register of applicable laws, licences, contracts, privacy obligations, IP rights and filing deadlines.
- Require legal review before entering regulated sectors or making regulated claims.
- Distinguish an internal business unit, product brand, project and legally incorporated subsidiary.
- Do not imply that Atmabodh or a Shivasha business unit is a registered company unless verified by official records.

### 2.4 Strategy, investment and portfolio review
- Approve strategic priorities, portfolio entry/exit criteria and stage gates.
- Review customer need, feasibility, cost, security, compliance, operating capacity and measurable outcomes before funding.
- Prefer building on existing Shivasha modules and repositories; prohibit duplicate apps, duplicate data stores and overlapping ownership without an approved rationale.

### 2.5 Technology, security and data governance
- Enforce the canonical seven-app architecture and app ownership map.
- Require security-by-design, threat modelling, access reviews, incident response, backup/recovery tests and change control.
- Shivasha SQL remains the intended canonical data platform; do not introduce an external hosted database as the new canonical store.
- All Shivasha products must target Shivasha-controlled infrastructure, identity, network, compute, storage and control plane.
- No paid cloud or public production deployment without explicit user approval and security validation.
- Optional shared identity/SSO must not become a mandatory availability dependency for each app.

### 2.6 Ethics and social impact
- Apply transparent marketing, truthful product claims, privacy, consent, accessibility and fair treatment.
- Human review is required for high-impact or sensitive automated decisions.
- AI outputs must not be presented as guaranteed, professional, medical, legal or financial determinations unless appropriately validated and authorized.
- Maintain a clear route for complaints, corrections, appeals and incident reporting.

## 3. Shivasha business portfolio model

Use a portfolio model inspired by the distinction between a parent group, core operating businesses and separately governed ventures. The analogy is organizational only; it does not imply that Shivasha already offers these products or owns separate legal subsidiaries.

### 3.1 Core Shivasha digital products — roadmap concepts
These are possible product families to assess within existing app ownership. They are not new approved repositories or confirmed live services.

| Portfolio family | Illustrative capabilities | Governance rule |
|---|---|---|
| Search & Discovery | Search across approved Shivasha content and directories | Build as a shared capability or within its owning app; define one data owner |
| Social & Video | Community, creator content, video tools | Use existing Social app ownership; respect copyright and platform rules |
| Mobile & Device Experience | Mobile app/PWA experiences | Reuse existing app architecture and secure APIs |
| Mail & Communication | Messaging, notifications and business communication | Assess privacy, abuse prevention, retention and delivery compliance first |
| Maps & Location | Location discovery and business listings | Require consent, data accuracy and location privacy controls |
| Cloud & Developer Platform | Shivasha-controlled compute, storage, developer and deployment services | Must follow owned-infrastructure and security requirements |

### 3.2 Future independent venture opportunities — discovery only

| Venture concept | Potential scope | Mandatory entry gate |
|---|---|---|
| Shivasha Mobility | Mobility software, robotics or autonomous-transport research | Safety case, legal permissions, liability, insurance and controlled pilots |
| Shivasha HealthTech | Health and life-sciences software or research support | Clinical/regulatory assessment, privacy, qualified oversight and evidence; no unsupported diagnosis/treatment claims |
| Shivasha AeroTech | Drone logistics and delivery technology | Aviation permissions, airspace/safety controls, insurance and operational approvals |

These are opportunity areas for research, not active businesses, products, subsidiaries, or promises of launch. Start as a documented discovery project/business unit only after approval. Create a separate legal entity only when counsel, tax, finance, liability, ownership and operational needs justify it.

## 4. Risk Management operating model

### 4.1 Risk register fields
Every risk record should support:
- Risk ID and title
- Category and affected app/business unit
- Description, cause and potential consequence
- Likelihood and impact, with scoring definitions
- Inherent rating and residual rating
- Risk owner and control owner
- Existing controls and evidence links
- Mitigation actions, accountable person and due date
- Status: identified, assessing, treating, accepted, monitoring, closed
- Escalation level and next review date
- Acceptance approver, rationale and expiry date (where accepted)
- Incident/issue linkage and audit history

Unknown information must be recorded as unknown/not assessed, not silently treated as low risk. Risk scoring thresholds and review cadence must be formally approved before operational use.

### 4.2 Minimum risk domains
1. Legal and regulatory
2. Financial, liquidity, tax and fraud
3. Commercial, customer and market
4. Technology, availability and infrastructure
5. Cybersecurity, identity and access
6. Privacy, data protection and retention
7. Operational continuity, suppliers and disaster recovery
8. People, workplace and key-person dependency
9. Reputation, marketing and intellectual property
10. AI safety, model quality, bias and human oversight
11. International, geopolitical and jurisdictional exposure
12. Physical safety and environmental impact where relevant

### 4.3 Escalation and review
- Critical risks and active material incidents: immediate escalation to the designated accountable authority.
- High risks: documented mitigation plan, frequent review and explicit acceptance authority.
- Medium/low risks: review at an approved periodic cadence and when triggers change.
- The group must define named role-holders, approval limits, service-level targets and reporting frequency before the register is treated as operational.

## 5. Group Control Center — proposed reporting view

A future Atmabodh/Group Governance view may aggregate:
- Seven-app portfolio status and the 47-entry ownership map
- Open critical/high risks, overdue mitigations and accepted-risk expiries
- Finance and audit summaries, only from verified source records
- Legal/compliance obligations and upcoming deadlines
- Security incidents, access reviews, backup and recovery evidence
- Venture stage gates, investment approvals and outcomes

This is a proposed reporting specification. No live dashboard, risk register, financial ledger or monitoring integration is claimed to exist by adding this document. Source records should live in approved Shivasha-controlled systems, with role-based access and audit trails; dashboards must not become an uncontrolled duplicate database.

## 6. Ownership boundaries and controls

- Atmabodh: group purpose, principles, governance policy, oversight and escalation.
- Shivasha Global: operating strategy, product delivery, business execution and shared platform.
- Seven apps: their own product experiences, app-specific permissions and independently managed releases.
- Shared Core: approved cross-app platform APIs and services, not an eighth end-user app.
- Business units/ventures: scoped owners, budgets, risk records and stage gates; legal status must be stated accurately.

## 7. Implementation sequence

1. Review and approve this governance model; resolve legal terminology and authority.
2. Audit existing Atmabodh and Shivasha repositories and current controls before modifying applications.
3. Map existing owners, systems and data sources; avoid duplicate repositories and duplicate records.
4. Define risk taxonomy, scoring, thresholds, escalation roles and review cadence.
5. Design the Risk Register and reporting interfaces using Shivasha SQL and Shivasha-controlled infrastructure.
6. Implement in stages with access control, audit history, tests, backup/recovery and security review.
7. Pilot with a limited scope; verify evidence and operating responsibilities before declaring it live.

## 8. Approval and non-claims

This document proposes an architecture and governance design for review. It does not:
- Incorporate or register Atmabodh, Shivasha Global or any subsidiary.
- Appoint directors, trustees, officers, auditors or legally authorized signatories.
- Create a live risk register, finance system, dashboard, monitoring service or compliance programme.
- Confirm that Search, Mail, Maps, Cloud, Mobility, HealthTech or AeroTech products are built or launched.
- Authorize spending, paid cloud, public deployment, regulated activity or legal commitments.

**Architecture direction:** Atmabodh is the parent governance layer; Shivasha Global is the operating group; the existing seven apps and shared Core remain the product and technology structure. All implementation status must be reported from verified repository, test and infrastructure evidence.


## 9. Separation from the existing Atmabodh learning app

The existing `devops-saurabhpandey/atmabodh` repository is an Advaita Vedanta learning/reflection PWA. The parent-governance role described here is a group-level organizational concept, not a claim that the current PWA already implements corporate governance.

- Keep Atmabodh's spiritual-learning product identity, content, privacy model and release lifecycle distinct from Shivasha business operations.
- Do not place Shivasha business, employee, financial, customer or risk-register records in the Atmabodh learning app's browser storage.
- Do not make the Atmabodh PWA a login, hosting, database or runtime dependency for any Shivasha app.
- If a future governance portal is needed, design it as a separately permissioned interface within existing approved infrastructure, after repository and security audit; do not create a duplicate app or repository by default.
- Any public description must distinguish the Atmabodh philosophy/learning product from the proposed parent-governance framework and must not imply a registered holding company.
