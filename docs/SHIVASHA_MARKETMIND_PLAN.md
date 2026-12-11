# SHIVASHA MarketMind — Foundation Plan

## Product decision

MarketMind is the AI-powered execution and intelligence layer inside the existing SHIVASHA Marketing module. It is not a separate application, repository, identity system, or database.

**Product name:** SHIVASHA MarketMind  
**Tagline:** AI-Powered Marketing & Business Intelligence

## Current repository baseline (audited on 2026-12-07)

- The existing UI is `src/MarketingStudio.jsx`, imported by `src/App.jsx`.
- The current Campaign Planner builds a deterministic campaign brief in the browser. It does not call an AI model or persist campaigns.
- The Marketing Studio explicitly states that it does not publish posts, send bulk messages, or run advertisements.
- Related capabilities already exist elsewhere in the same application:
  - `src/SHIVASHAAI.jsx`: general AI chat UI (backend endpoint must be verified before reuse).
  - `src/SalesAgent.jsx`: sales-plan generation UI and CRM lead-save flow (backend endpoint and authorization must be verified).
  - `src/CustomerFinder.jsx`: public-source prospect discovery workflow and CRM lead-save flow.
  - `src/VisitorsAttractorAI.jsx`: deterministic social-post drafts and sharing links.
- These features should be integrated or linked where appropriate, not reimplemented as duplicate modules.

## Architecture

```text
SHIVASHA Business Platform
  └── SHIVASHA Marketing (existing module)
        ├── Campaign planning and approval
        ├── Audience, budget and channel management
        ├── Lead and CRM hand-off (reuse existing CRM)
        ├── Analytics and performance review
        └── SHIVASHA MarketMind engine
              ├── AI campaign and content assistant
              ├── Poster / image brief generation
              ├── Video script and storyboard generation
              ├── Offer and promotion suggestions
              ├── Customer and campaign insights
              └── Human-approved automation
```

## Infrastructure and data constraints

- Follow the SHIVASHA-owned-infrastructure requirement: compute, network, identity, control plane, storage and database must be SHIVASHA-controlled.
- Use the future SHIVASHA SQL / SHIVASHA DB contract; do not introduce a new external database.
- Do not add a paid cloud AI provider, external database, hosted storage, or public deployment without explicit approval.
- The current repository documentation and code still describe/use MongoDB, a Render API default, and optional Cloudinary media storage. These are legacy implementation facts, not approval to expand those dependencies. Migration to SHIVASHA-owned services is a prerequisite for production activation.
- Keep model inference behind a server-side provider interface so an internally hosted model can be added without exposing credentials or coupling the UI to a vendor.
- Do not send customer data to an external model or service.
- Generated content remains a draft until a human reviews and approves it. No unsolicited bulk messages, auto-posting, or ad spend by default.

## Delivery phases

1. **Foundation and inventory**
   - Preserve the existing Marketing Studio and map reusable AI, sales, lead, content and analytics components.
   - Define the MarketMind service boundary and data contracts.
2. **Marketing workspace UX**
   - Add MarketMind branding inside the existing Marketing module.
   - Provide a unified workspace that routes to existing capabilities instead of duplicating them.
3. **Private AI service**
   - Define a server-side inference interface, prompt/version records, safety checks, quotas and audit events.
   - Activate only against SHIVASHA-controlled compute and approved models.
4. **Campaign intelligence**
   - Generate campaign briefs, audience hypotheses, channel-specific copy, content calendars and offer ideas.
   - Clearly label assumptions; never guarantee reach, leads, revenue or ranking.
5. **Creative production**
   - Add poster briefs and image generation, then video scripts/storyboards and internal rendering when SHIVASHA compute is ready.
6. **CRM and measurement**
   - Reuse the existing lead workflow; add consent-aware attribution and campaign metrics with access controls.
7. **Automation**
   - Add scheduled execution only after channel authorization, consent checks, approval gates, audit logs and a kill switch are verified.

## Initial acceptance criteria

- MarketMind appears inside the existing Marketing module; no separate app or database is created.
- Existing campaign planning continues to work.
- Existing Sales Agent, Customer Finder, Visitors Attractor and SHIVASHA AI capabilities are reused where their backend contracts are verified.
- AI requests are server-side, authenticated, rate-limited, logged without unnecessary personal data, and never expose secrets to the browser.
- No third-party AI or infrastructure dependency is activated without explicit approval.
- Drafts require human approval before external publication or messaging.
- Tests cover validation, authorization, provider-unavailable behavior, safe draft generation and consent/approval gates.

## Known gaps before production

- Verify the actual backend routes and provider implementation behind the existing AI and Sales Agent screens.
- Reconcile the legacy MongoDB/Render/Cloudinary implementation with the SHIVASHA-owned infrastructure roadmap.
- Define SHIVASHA SQL schema and migration strategy before adding persistent MarketMind records.
- Add a private model-serving environment and operational monitoring before enabling inference.

## Backend and database audit addendum (2026-12-11)

### Verified current implementation

- `server/index.js` mounts `/api/business`, `/api/analytics`, `/api/affiliates`, `/api/business-ai`, `/api/sales-agent`, and the existing AI routes.
- The active server data layer imports Mongoose and connects using `process.env.MONGODB_URI`. The repository's `package.json` includes the existing Node/React/Vite application dependencies; no SHIVASHA SQL driver or SQL service was verified in this audit.
- `server/routes/business.js` defines CRM lead, product, order and software-enquiry schemas with Mongoose. Lead CRUD is authenticated and scoped to the current user through the `owner` field. No separate business-tenant/workspace identifier was verified in this route.
- `server/routes/analytics.js` increments a single daily page-view aggregate. The page-view write endpoint is public and does not distinguish campaigns, businesses, channels, unique visitors or conversions. Its summary is aggregate page views, not unique reach.
- `server/routes/affiliates.js` supports referral partner enrollment, click/enquiry tracking, campaign-kit drafts and admin-reviewed commission candidates. The campaign kit is explicitly marked as requiring manual approval; click tracking is not proof of a lead or sale.
- `src/MarketingStudio.jsx` generates its campaign brief locally in the browser and explicitly says publishing, bulk messaging and ad delivery are not enabled.
- `src/VisitorsAttractorAI.jsx` creates deterministic drafts and opens user-initiated share links for WhatsApp, Telegram, Facebook and LinkedIn. This is not automatic social publishing.
- `src/CustomerFinder.jsx` opens public search destinations and allows a user to save a prospect to the existing CRM; it does not provide verified automated prospect extraction.
- The current browser code defaults to the legacy Render API URL when `VITE_API_URL` is absent. This is an implementation dependency to retire during the owned-infrastructure migration, not authorization to expand it.

### Confirmed gaps and risks

1. No dedicated MarketMind campaign persistence model or campaign API was verified.
2. No official social-platform OAuth/token lifecycle, publishing adapter, scheduling queue, webhook reconciliation or post-status tracking was verified.
3. No campaign-level attribution joining impressions/clicks/enquiries/conversions to a tenant and campaign was verified.
4. The existing daily analytics endpoint is public and aggregate-only; it must not be treated as a reliable campaign metric or unique-visitor count.
5. CRM leads are user-owned, but a robust business workspace/tenant boundary and role-based sharing model must be designed before serving multiple businesses in one account.
6. Existing Mongoose/MongoDB and Render defaults conflict with the standing SHIVASHA-owned infrastructure and SHIVASHA SQL target. No production MarketMind records should be added to the legacy database.
7. Social automation must remain disabled until official platform permissions, consent/opt-out handling, human approval, audit logging, rate limits and an emergency stop are implemented.

### Architecture decisions before implementation

- Keep MarketMind inside the existing Marketing module and reuse existing CRM, AI, Sales Agent, Content Studio and Affiliate capabilities only through verified service contracts.
- Define tenant/workspace ownership, membership roles and data isolation in the SHIVASHA Core identity model.
- Design the campaign, content asset, channel connection, approval, publishing job, delivery event, attribution and audit records against the SHIVASHA SQL contract before implementation.
- Use a server-side channel adapter boundary. Store platform credentials only in SHIVASHA-controlled secret storage; never in browser storage or source code.
- Build draft generation and campaign planning first. Add scheduling and external publishing only after owned compute, SQL, secret storage and platform authorization are operational.
- Treat platform-reported metrics as platform-specific observations, label estimates clearly, and never promise virality or guaranteed sales.

### Audit scope and limitation

This was a source-code and repository-documentation audit of the default `main` branch plus the existing `feature/marketmind-foundation` documentation branch. It did not inspect live production environment variables, deployed database contents, external provider dashboards, or execute integration tests. Therefore it does not certify the live deployment or prove that no credentials/services exist outside the repository.
