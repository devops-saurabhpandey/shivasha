# Shivasha Crorepati Yajna — 36-Month Execution Plan

**Mission start:** 4 December 2026  
**Target horizon:** 36 months  
**Commercial target:** 1,000 paying business customers  
**Profit target:** ₹1,00,00,000 cumulative net operating profit  
**Planning unit:** ₹10,000 cumulative net contribution per acquired customer on average

> This is a target, not a forecast or guarantee. Customer count, revenue, gross margin, cash collected and net profit must be measured separately. ₹10,000 is a target contribution after delivery, support, refunds, commissions and allocated operating costs; it is not the customer selling price.

## 1. Guardrails

- Reuse existing Shivasha repositories, applications, Shared Core, CIAM/SSO, Shivasha DB and Shivasha SQL.
- Do not create a duplicate CRM/MIS or a separate backend/database for this mission.
- No PostgreSQL, MongoDB or SQLite as a production data dependency.
- No external cloud runtime, storage, network, secrets or monitoring as a production dependency. GitHub is source control and CI only.
- Do not onboard real customer data or expose services publicly until authentication, tenant isolation, audit, backups/restore, network security and recovery have passed review.
- Preserve existing work and draft PRs; review and test before merging.
- No fabricated prospects, unauthorized scraping, unsolicited bulk messaging or guaranteed-income claims.

## 2. Customer milestones

| Period | New paying customers | Cumulative customers | Cumulative contribution target |
|---|---:|---:|---:|
| Year 1 | 100 | 100 | ₹10 lakh |
| Year 2 | 300 | 400 | ₹40 lakh |
| Year 3 | 600 | 1,000 | ₹1 crore |

Monthly acquisition pace:
- Year 1 average: 8.3 new customers/month.
- Year 2 average: 25 new customers/month.
- Year 3 average: 50 new customers/month.

These are milestone averages; actual acquisition will be uneven. Profit contribution must be validated by customer cohort and period.

## 3. Initial customer and product focus

Start in Kanpur and Lucknow with one repeatable offer:

**Shivasha Business Setup + MIS/CRM Onboarding**
- Initial segments: small retailers, dealers, distributors and service businesses.
- Solve one measurable problem: sales and enquiry tracking, follow-ups, stock/transactions where relevant, and a clear weekly/monthly MIS.
- Demonstrate with synthetic/sample data only.
- Sell a scoped paid pilot with written deliverables, onboarding, support limits and renewal terms.
- Offer ERP, automation, marketplace leads and brokerage only after customer interviews demonstrate demand and the delivery process is repeatable.

Indicative test pricing (not approved final price):
- Starter MIS: ₹499–₹1,499/month.
- CRM: ₹999–₹2,499/month.
- ERP: ₹1,999–₹4,999/month.
- Digital setup/automation: fixed scoped quote.
- Brokerage/commission: written agreement, disclosed rate, verified transaction and applicable legal compliance.

Do not promise ₹10,000 net profit per customer. Calculate contribution as collected revenue minus refunds/taxes where applicable, direct delivery cost, support cost, sales commission, payment/transaction costs and allocated operating expenses.

## 4. Acquisition channels

Initial channel mix to test:
1. Founder-led local outreach and demonstrations.
2. Referrals from satisfied customers.
3. Partnerships with accountants, IT service providers, business consultants and local trade networks.
4. Educational demonstrations/workshops and useful business templates.
5. Source-attributed, permission-aware inbound leads through Shivasha Marketing / AI Customer Finder.

Every lead must have source, business segment, location, permission/contact basis, stage, owner and next follow-up date. Respect opt-outs and platform terms. No bulk unsolicited WhatsApp or email campaigns.

## 5. Sales operating process

1. Identify a business using lawful public business information or a direct referral.
2. Record source and public business contact route; do not harvest private personal data.
3. Qualify the problem, decision-maker, urgency, budget and permission to follow up.
4. Schedule a short discovery and show a synthetic-data demo.
5. Send a written proposal with scope, price, exclusions, delivery date and support terms.
6. Collect payment through an approved, reconciled method; issue appropriate invoice/receipt.
7. Deliver onboarding, train the customer and obtain acceptance.
8. Review usage and outcomes; ask for a referral only after value is demonstrated.
9. Track renewals, churn, refunds, support time and contribution margin.

## 6. Funnel planning assumptions

Use the first 30 customer interviews and first 5 paid pilots to establish actual conversion rates. Until then, funnel ratios are hypotheses, not facts.

Weekly dashboard:
- New sourced prospects
- Qualified prospects
- Permission-based conversations
- Discovery meetings completed
- Demos completed
- Proposals sent
- Paid pilots / new customers
- Cash collected
- Delivery hours and direct costs
- Refunds, support load and churn
- Customer acquisition cost (CAC)
- Gross margin and net contribution by cohort
- Referral share and renewal rate

## 7. Phased delivery

### Phase A — Foundation and validation (days 0–90)
- Verify current Shivasha DB/SQL and CIAM/SSO implementation status.
- Resolve production blockers in the existing Cloud Server and CIAM work before any real customer data.
- Complete existing Shivasha Business CRM/MIS Phase 1 work; do not duplicate it.
- Build a demo using synthetic data and a repeatable onboarding checklist.
- Interview 30 businesses across Kanpur and Lucknow.
- Run 5 paid pilots only after security and data-protection gates pass.
- Record baseline pricing, conversion, delivery time and customer outcomes.

### Phase B — Repeatable local sales (months 4–12)
- Reach 100 cumulative paying customers.
- Standardize onboarding, training, support and renewal.
- Establish at least two repeatable acquisition channels.
- Do not scale a segment until its contribution margin is positive and support load is sustainable.

### Phase C — Controlled expansion (months 13–24)
- Reach 400 cumulative paying customers.
- Expand validated segments and partner referrals.
- Automate lead routing, onboarding, billing reconciliation and MIS using Shivasha Shared Core.
- Add product modules only where customer evidence supports them.

### Phase D — Scale (months 25–36)
- Reach 1,000 cumulative paying customers.
- Target 50 new customers/month on average during Year 3.
- Expand geography only when delivery capacity, support quality and unit economics remain healthy.
- Publish monthly actual-versus-target reporting; revise the plan when evidence differs.

## 8. Shivasha technical source of truth

Use the existing architecture:
- Shivasha Identity / CIAM / SSO
- Existing Shivasha applications
- Shivasha Shared Core
- Shivasha DB and Shivasha SQL
- Shivasha-owned server, network, storage, security and operations

Business data entities to converge on the existing platform:
- Lead and lead activity
- Customer and consent/contact preference
- Product/plan and proposal
- Order/contract and invoice
- Payment/collection reconciliation
- Delivery/onboarding task
- Support case and time
- Refund/credit note
- Referral/commission
- Customer cohort and contribution ledger

Enforce owner/tenant scope, app permissions, audit history, idempotency and validated schemas. Do not create a second data store. Finance postings must use the existing append-only, balanced ledger design where applicable.

## 9. Existing work to reuse

- Shivasha repository issue #80: authoritative CRM persistence and reconciled Business MIS.
- Shivasha repository issue #56: AI Customer Finder using lawful public data and authorized integrations.
- Shivasha Cloud Server PR #3: Shivasha DB / Shivasha SQL and CIAM gateway foundation; remains Draft with production blockers.
- Shivasha CIAM PR #1: Shared Core membership persistence through Shivasha DB; native identity/OIDC and live integration remain incomplete.

## 10. Go-live gates

No real customer data or public service launch until all are evidenced:
- Native identity/SSO path is reviewed and tested.
- Shivasha DB/SQL service authentication and authorization are enforced.
- Tenant isolation and role/permission tests pass.
- Audit events cover sensitive business and financial actions.
- Backup and restore are tested, with recovery procedure documented.
- Private network/TLS, secrets, key rotation and operational monitoring are ready.
- Data export, correction and deletion/retention handling are defined.
- Billing, collection reconciliation, refund and support workflows are tested.
- Security review approves the deployment.

## 11. First 14 days

1. Review issue #80 and existing Business MIS/CRM code; list exact gaps and tests.
2. Review Cloud Server PR #3 and CIAM PR #1 blockers; keep draft PRs unmerged until gates pass.
3. Define the one-page pilot offer and customer interview script.
4. Prepare synthetic-data demo and onboarding checklist.
5. Build a list of 30 candidate businesses from lawful sources and referrals, with provenance.
6. Conduct discovery interviews; do not count interviews or free trials as paying customers.
7. Report findings, objections, willingness to pay, estimated delivery hours and next experiments.

## 12. Monthly governance

At month-end record:
- Actual paying customers (new, active, churned)
- Cash collected and outstanding receivables
- Recognized revenue and refunds
- Direct delivery/support/sales costs
- Gross margin and net operating contribution
- Average contribution per customer cohort
- CAC and payback period
- Product reliability, support backlog and security incidents
- Actual versus milestone and corrective action owner

**Definition of success:** 1,000 paying customers and at least ₹1 crore verified cumulative net operating profit within 36 months, with safe Shivasha-owned infrastructure and sustainable customer outcomes.
