# Shivasha Seven-App Repository Audit — Phase 1 Inventory

**Status:** Preliminary repository inventory; not a security review or implementation certification  
**Date:** 2026-12-11  
**Source of truth for app boundaries:** `docs/SHIVASHA_SEVEN_APP_MASTER_ARCHITECTURE.md`  
**Related proposal:** `docs/SHIVASHA_SHARED_DATA_OWNERSHIP_TENANT_MATRIX.md`

## 1. Scope and evidence

This pass inspected the seven repositories' `README.md`, `package.json`, `.env.example` and `.github/workflows/ci.yml` on their default branches using GitHub file retrieval. It did not execute builds, inspect every source file, inspect live infrastructure, or test runtime authorization. Therefore findings below are limited to these files.

Repositories:
- `devops-saurabhpandey/shivasha-social`
- `devops-saurabhpandey/shivasha-business`
- `devops-saurabhpandey/shivasha-marketing`
- `devops-saurabhpandey/shivasha-edutech`
- `devops-saurabhpandey/shivasha-enterprise`
- `devops-saurabhpandey/shivasha-ai-wellness`
- `devops-saurabhpandey/shivasha-spiritual`

## 2. Repository inventory

| App/repository | README describes | package scripts / stack | CI workflow |
|---|---|---|---|
| Social | Independent React + Vite app; OIDC PKCE client; account lookup via Shared Core; production configuration incomplete | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| Business | Independent React + Vite app; OIDC PKCE client; account lookup via Shared Core; production configuration incomplete | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| Marketing | Initial React + Vite shell; module cards are placeholders | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| Edutech | Independent React + Vite app; OIDC PKCE client; account lookup via Shared Core; production configuration incomplete | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| Finance & Enterprise | Independent React + Vite app; OIDC PKCE client; account lookup via Shared Core; production configuration incomplete | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| AI & Wellness | Initial React + Vite shell; module cards are placeholders | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |
| Spiritual | Initial React + Vite shell; module cards are placeholders | React 19, Vite 6, `oidc-client-ts`; dev/build/preview; no test or lint script in package.json | GitHub Actions: Node 22, `npm install`, `npm run build` on main push/PR |

## 3. Authentication and Shared Core observations

- All seven repositories include `oidc-client-ts` in their inspected package manifests.
- The four older-app READMEs describe OIDC Authorization Code with PKCE and a Shared Core `GET /api/account` lookup. They explicitly say actual identity hostname, callback allowlist, Shared Core URL, secrets and hosting still need configuration.
- Marketing, AI & Wellness and Spiritual READMEs describe OIDC client IDs and Shared Core identity/profile/membership integration, while also stating login/data access are inactive until real endpoints are configured and security-tested.
- The example environment files use placeholder identity hosts and Shared Core hosts or local development URLs. They are not evidence of a working CIAM or Shared Core deployment.
- The seven-app master architecture makes shared account/SSO optional and says each app must remain independently operable. The repositories' common OIDC dependency and README language are implementation conventions, not proof that SSO is mandatory or operational. The final app-local auth/optional-SSO behavior must be reconciled and documented before release.
- No inspected environment file provides evidence of a configured tenant resolver, tenant membership enforcement, or production tenant boundary.

## 4. CI quality observations

- All seven inspected CI workflows run dependency installation and a Vite production build.
- The inspected workflows do not run unit tests, integration tests, linting, type checking, dependency audit, secret scanning, or tenant-isolation tests.
- Each package manifest has dev/build/preview scripts; none of the inspected package manifests declares test or lint scripts.
- A green build job can establish buildability only. It cannot establish working authentication, API access, database persistence, authorization, tenant isolation, backup, or production readiness.
- Consider using `npm ci` with a committed lockfile after verifying lockfile availability and consistency; do not change workflows until the lockfiles and package manager conventions are audited.

## 5. Priority gaps to investigate in source code

1. Confirm actual route/page coverage against the canonical 47-entry menu allocation; distinguish implemented pages from placeholder cards and dead links.
2. Trace authentication bootstrap, callback validation, token storage, logout, refresh/expiry, issuer/audience validation and API token forwarding.
3. Verify the optional SSO design: app must not become unavailable solely because the shared identity service is unavailable if app-local/no-login mode is required.
4. Locate every backend/API and persistence layer in the four older repositories; identify MongoDB/Mongoose dependencies and any local copies of shared identity/business records.
5. Trace data ownership for every model/table and API. Find tenant/company/user ownership fields, missing tenant scope, cross-tenant joins and unscoped background jobs.
6. Confirm that app services cannot query another app's tables directly and that cross-app writes call the canonical owner API.
7. Inspect CORS, CSP, redirect URI allowlists, secrets, dependency pinning, logging and PII handling.
8. Add tests for tenant A versus tenant B, user membership removal, disabled app entitlement, unauthorized role, direct-object-reference attempts, exports, file access, search and background processing.
9. Define build, unit, integration, security and migration gates independently for each app.

## 6. Preliminary readiness classification

| App | Evidence-backed classification from this pass |
|---|---|
| Social | Existing React/Vite source with CI build workflow; functional and security readiness not established |
| Business | Existing React/Vite source with CI build workflow; functional and security readiness not established |
| Edutech | Existing React/Vite source with CI build workflow; functional and security readiness not established |
| Finance & Enterprise | Existing React/Vite source with CI build workflow; functional and security readiness not established |
| Marketing | Initial app shell; README says module cards are placeholders |
| AI & Wellness | Initial app shell; README says module cards are placeholders |
| Spiritual | Initial app shell; README says module cards are placeholders |

This classification deliberately does not label any app production-ready.

## 7. Next audit pass

The next pass should inspect source trees and route components in each repository, then inspect backend and Shared Core/CIAM repositories for actual endpoint contracts. Produce a 47-entry implementation matrix with route, component, API, data owner, auth requirement, tenant scope, tests and status. Do not create duplicate repositories, replace databases, merge PRs, change production data, or deploy as part of this audit.

## 8. Change boundary

This is a documentation-only inventory. No application source, database, production data, infrastructure, secrets, CI configuration, or deployment was changed.
