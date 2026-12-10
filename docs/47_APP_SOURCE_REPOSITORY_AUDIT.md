# 47-App Migration Inventory — Initial GitHub Audit

**Status:** Initial repository-tree and frontend-source inspection; not a complete code/security audit.
**Purpose:** Identify current source repositories and likely legacy source paths before splitting the 47 independent products.
**Safety:** Documentation only. No existing repository was renamed/deleted, no code moved, no PR merged, and no deployment performed.

## 1. Current category repositories inspected

All seven current category repositories were checked on their `main` branch. Their tracked application source footprint is currently small:

| Existing repository | Frontend source files observed | Initial classification |
|---|---|---|
| `shivasha-social` | `src/App.jsx`, `src/app.config.js`, `src/main.jsx`, `src/oidc.js`, `src/styles.css` | Category shell; 10 menu entries in config |
| `shivasha-business` | same 5-file pattern | Category shell; 9 menu entries in config |
| `shivasha-marketing` | `src/App.jsx`, `src/main.jsx`, `src/style.css` | Early-access placeholder; 4 planned entries |
| `shivasha-edutech` | same 5-file pattern as Social | Category shell; 7 menu entries in config |
| `shivasha-enterprise` | same 5-file pattern as Social | Category shell; 5 menu entries in config |
| `shivasha-ai-wellness` | `src/App.jsx`, `src/main.jsx`, `src/style.css` | Early-access placeholder; 5 planned entries |
| `shivasha-spiritual` | `src/App.jsx`, `src/main.jsx`, `src/style.css` | Early-access placeholder; 7 planned entries |

The four configured category shells display feature cards and optional OIDC/Shared Core account status. The three early-access shells explicitly label their listed areas as planned and say authentication is not implemented. These are not 31 or 47 finished products. They are category-level UI shells.

The seven package manifests use React 19 and Vite. Basic build scripts exist. This proves a frontend build setup exists, not that any product is feature-complete, securely authenticated, connected to Shivasha SQL, or production-ready.

## 2. Legacy source repository

The main `devops-saurabhpandey/shivasha` repository contains a much larger legacy application and backend. The main-branch tree includes:
- Backend routes for posts, messages, live video, content, YouTube automation, business, sales agent, ads, HR, enterprise, education, learning academy, creator finance, affiliates, subscriptions, prompts, AI assistant, Ayurveda AI, calendar, RTO and admin.
- Data models for users, posts, messages, live video, content, HR, company membership, education, courses, affiliate partners/commissions, creator finance, prompts, tasks and RTO records.
- Existing test files for HR authorization/tenant isolation/payroll, education and learning policies, affiliate commission audit, AI assistant routes and enterprise models.
- Existing worker and operational files for cinematic video and YouTube automation.

This is a valuable source-code inventory. It is not evidence that these legacy features are all currently operational or compatible with the approved Shivasha SQL target. Existing implementation and tests must be examined before code is moved or rewritten.

## 3. Preliminary source-to-product ownership map

The mapping below is a starting point based on tracked route/model/test filenames in the legacy main repository. It is not a migration approval. A feature may be shared only through a defined API or reusable library; each customer-facing product must retain its own repository and independent lifecycle.

| App # | Target independent app | Existing source candidates in `shivasha` | Initial confidence / work |
|---:|---|---|---|
| 1 | Shivasha Home & Community | `routes/posts.js`, `models/Post.js`, `models/Notification.js` | Candidate; inspect UI and API dependencies |
| 2 | Shivasha Discover People | `routes/users.js`, `models/User.js` | Candidate; discovery/search behavior not yet verified |
| 3 | Shivasha Create Post | `routes/posts.js`, `models/Content.js` | Candidate; editor/media workflow needs audit |
| 4 | Shivasha Messages | `routes/messages.js`, `models/Message.js`, `models/Conversation.js` | Candidate; realtime/security review needed |
| 5 | Shivasha Saved Posts | `routes/posts.js`, `models/Post.js` | No dedicated saved-post source confirmed in tree; inspect schema/routes |
| 6 | Shivasha My Profile | `routes/users.js`, `models/User.js` | Candidate; profile-specific permissions/data need audit |
| 7 | Shivasha Live Video | `routes/liveVideos.js`, `models/LiveVideo.js` | Candidate; media infrastructure not verified |
| 8 | Shivasha Content Studio | `routes/content.js`, `models/Content.js` | Candidate; authoring workflow needs audit |
| 9 | Shivasha Cinematic AI Video Studio | `routes/cinematicVideo.js`, `models/CinematicVideoJob.js`, worker files | Candidate; worker, queue and storage migration needed |
| 10 | Shivasha YouTube Automation | `routes/youtubeAutomation.js`, YouTube worker files, `models/YouTubeProject.js` | Candidate; provider credentials and worker security need audit |
| 11 | Shivasha Marketing & Sales Platform | `routes/businessPlatform.js`, `routes/business.js` | Candidate; define boundary with standalone Marketing app |
| 12 | Shivasha AI Sales Agent | `routes/salesAgent.js`, `business-automation-ai-sales-agent.md` | Candidate; AI provider and human approval controls need audit |
| 13 | Advertise on Shivasha | `routes/ads.js`, `SHIVASHA_AD_NETWORK.md` | Candidate; advertiser isolation, moderation and billing need audit |
| 14 | Shivasha HR | `routes/hr.js`, `models/HR.js`, `enterprise/*`, HR tests | Strong source candidate; separate HR app PR and company/tenant boundaries need review |
| 15 | Shivasha CRM & Customer Leads | `routes/business.js`, `routes/businessPlatform.js` | Partial candidate; dedicated CRM entities/workflows need inventory |
| 16 | Shivasha MIS Reports | `routes/analytics.js`, `routes/enterprise.js`, `models/Report.js` | Partial candidate; report definitions and data ownership need audit |
| 17 | Shivasha Products & Services | `routes/business.js`, `routes/businessPlatform.js` | Partial candidate; catalog/offer model needs confirmation |
| 18 | Shivasha Business & Law AI | `routes/businessAI.js` | Candidate; legal safety and information disclaimers need review |
| 19 | Shivasha Admin & Company Tools | `routes/admin.js`, company models and authorization middleware | Candidate; strict admin authorization audit required |
| 20 | Shivasha Marketing | `docs/SHIVASHA_GLOBAL_SUPER_APP_PLAN.md`, `routes/businessPlatform.js` | Product-specific source not yet isolated; MarketMind scope to audit |
| 21 | Shivasha AI Customer Finder | Business/analytics routes and existing lead-related code | No dedicated app implementation confirmed; product spec required |
| 22 | Shivasha Visitors Attractor AI | `models/DailyPageView.js`, `routes/analytics.js` | Partial analytics source; consent/privacy and acquisition workflow required |
| 23 | Shivasha UI/UX Designer | `routes/uiuxDesignerAI.js`, `docs/UI_UX_DESIGNER_MODULE.md` | Candidate; provider/backend integration and product boundary need audit |
| 24 | Shivasha Education & 12 Houses | `routes/education.js`, education models | Partial source; 12-house-specific domain mapping not confirmed |
| 25 | Shivasha Science Learning | Education content/question models and routes | Shared education source candidate; standalone science content scope needed |
| 26 | Shivasha Technology Learning | Education content/resource models and routes | Shared education source candidate; standalone technology content scope needed |
| 27 | Shivasha Current Affairs | `routes/news.js` | Candidate; source/provider freshness and editorial controls need audit |
| 28 | Shivasha World Degree Courses | education/learning routes and affiliate marketplace docs | Partial source; official course catalogue and data rights need audit |
| 29 | Shivasha Learning Academy | `routes/learningAcademy.js`, learning models | Strong source candidate; enrollment/payment/guardian boundaries need review |
| 30 | Shivasha Software & Learning Directory | learning resources and directory-related docs | No dedicated standalone directory implementation confirmed |
| 31 | Shivasha Tax & Professional Calculators | `docs/ENTERPRISE_HR_FINANCE_CA_REQUIREMENTS.md` | Requirements source; calculator implementation inventory required |
| 32 | Shivasha Money Management | `models/CreatorFinanceEntry.js`, finance docs and related routes | Partial candidate; personal/business money ledger not confirmed |
| 33 | Shivasha Creator Earnings | `routes/creatorFinance.js`, creator finance models | Candidate; accounting and payout controls need audit |
| 34 | Shivasha Affiliate Partner Centre | `routes/affiliates.js`, affiliate models and audit tests | Strong source candidate; commission and fraud controls need review |
| 35 | Shivasha Membership & Plans | `routes/subscriptions.js`, company membership model | Candidate; entitlement and billing ownership need audit |
| 36 | Shivasha AI Prompt Library | `routes/prompts.js`, prompt models and seed scripts | Strong source candidate; moderation and access policy need audit |
| 37 | Shivasha AI Assistant | `routes/aiAssistant.js`, AI assistant docs/tests | Candidate; self-hosted provider and data handling need audit |
| 38 | Shivasha AI Ayurvedic Help | `routes/ayurvedaAI.js` | Candidate; medical-safety boundaries and clinical review need audit |
| 39 | Shivasha AI Business Assistance | `routes/businessAI.js` or AI assistant services | Ownership overlaps with #18; separate product scope/API must be defined |
| 40 | Shivasha AI Career Guide | No dedicated route confirmed in inspected tree | Product spec and source search required |
| 41 | Shivasha Daily Wisdom | No dedicated route confirmed in inspected tree | Content source and publishing workflow required |
| 42 | Shivasha Japanese Wisdom | No dedicated route confirmed in inspected tree | Multilingual content source and publishing workflow required |
| 43 | Shivasha Daily Dev Stuti | No dedicated route confirmed in inspected tree | Content source and rights/provenance required |
| 44 | Shivasha Daily Motivation | No dedicated route confirmed in inspected tree | Content source and publishing workflow required |
| 45 | Shivasha Pooja Book | No dedicated route confirmed in inspected tree | Content source and localization required |
| 46 | Shivasha Hindu Calendar | `routes/calendar.js` | Candidate; calendar calculation/source accuracy needs audit |
| 47 | Shivasha Government Schemes & Knowledge | No dedicated route confirmed in inspected tree | Official-source catalogue and update process required |

**Important overlap to resolve:** #18 Business & Law AI and #39 AI Business Assistance must remain two distinct customer products. They may consume different scoped capabilities from shared AI/business services, but must not accidentally share the same route, repository, entitlement or product identity.

## 4. Known work in progress and PR preservation

The GitHub account currently has open work across app foundations, HR, Shivasha SQL/Core, AI, ERP/MIS, finance, spiritual, KTL and government projects. These PRs are source material and active work, not automatically approved migration changes.

In particular:
- Seven category repositories each have an open draft PR titled `Add navigable module routes`; keep them open for review until the migration plan says whether their work is retained, adapted or superseded.
- The HR-specific work in `shivasha` must be preserved and assessed as a source for standalone Shivasha HR.
- Existing Core, CIAM, Shivasha SQL and secure-cloud PRs must be audited before creating replacement services.
- Do not close, merge, retarget or rewrite existing PRs as part of this inventory.

## 5. Required next audit steps

1. Fetch and inspect the exact legacy route, model, middleware and tests for each mapped feature.
2. Inspect current HR-specific work and its PR diff; preserve the employee pagination/search and tenant controls where correct.
3. Inventory all existing repositories, not only the seven category shells, and identify product work already living in dedicated repos.
4. Create an explicit migration matrix with source path, target app repo, shared service dependency, data owner, test coverage, risk and disposition.
5. Audit current MongoDB/legacy persistence and design a controlled migration to Shivasha SQL. Do not assume a filename match proves database compatibility.
6. Write standalone MVP specifications for the 47 products before creating new repositories in bulk.
7. Create/rename repositories only after the inventory proves there is no existing canonical repository or duplicate project.

## 6. Current conclusion

The current seven repositories are category shells, not the 47 final standalone customer apps. The legacy `shivasha` repository contains significant backend code and tests that can seed multiple independent products, but many menu entries still need their own product specifications and some have no dedicated source route confirmed. The correct next step is a careful code and data ownership migration plan—not mass repository creation or a bulk split without tests.
