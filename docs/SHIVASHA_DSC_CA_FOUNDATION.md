# Shivasha DSC — CA Licensing & Platform Foundation

**Status:** Planning / engineering foundation only  
**Target:** Build Shivasha toward an independent Certifying Authority (CA) licence under India's Information Technology Act, 2000.  
**Regulatory authority:** Controller of Certifying Authorities (CCA), MeitY.

> **Critical legal gate:** Shivasha is not a licensed CA unless and until CCA grants the licence and all pre-commencement conditions are satisfied. This repository must not generate, issue, represent, or deliver production Digital Signature Certificates (DSCs) as Shivasha before that authorization. Development, mock workflows, document preparation, and non-production testing are permitted only within applicable law and security controls.

## 1. Regulatory route

The CCA's published process requires an applicant to approach CCA with its business plan, facilities, and expertise before submitting the formal application and fee. The applicant is expected to have the technical infrastructure ready for audit. CCA examines eligibility and the Certification Practice Statement (CPS), arranges an empanelled audit of technical, physical, procedural infrastructure and CA software/website, and may grant in-principle approval. Further steps include the required bank guarantee/performance bond, CSR submission, issuance of the CA public-key certificate, paper licence, and publication of CA details.

Official references (re-check before every filing):
- CCA — Steps for becoming a CA: https://cca.gov.in/steps_ca.html
- CCA — CA Licensing Guidelines (current listing): https://www.cca.gov.in/guidelines.html
- CCA — CCA-CALIC guideline PDF: https://cca.gov.in/sites/files/pdf/guidelines/CCA-CALIC.pdf
- Information Technology (Certifying Authorities) Rules, 2000: https://www.cca.gov.in/sites/files/pdf/ACT/GSR788-789E.pdf

### Published eligibility and financial thresholds to validate with CCA/counsel

CCA's public steps page states, among other requirements:
- Individual applicant: proof of capital of at least ₹5 crore in business/profession.
- Company/firm: paid-up capital of at least ₹5 crore and net worth of at least ₹50 crore.
- Foreign/NRI/FII/company equity holding must remain within the applicable 49% ceiling described by the rules.
- Performance bond / banker's guarantee of at least ₹50 lakh, valid for six years, as described by CCA.
- Fresh application fee shown on the CCA page: ₹25,000 (non-refundable).

These are not a legal opinion or a determination that Shivasha currently qualifies. Eligibility, shareholder exceptions for a newly incorporated CA-focused company, evidence, fees, guarantee wording, and current interpretations must be confirmed directly with CCA and qualified Indian legal/financial advisers before spending or filing.

## 2. Product boundary

Build a complete CA-grade platform, with the following domains:
1. Subscriber onboarding and consent.
2. Application intake for supported certificate profiles.
3. Identity verification orchestration under the current CCA Identity Verification Guidelines and approved CPS.
4. Organization and authorized-signatory verification.
5. Registration Authority (RA) work queues, maker-checker review, exception handling.
6. CA issuance integration and certificate lifecycle management.
7. Certificate repository, publication, suspension, revocation, and status services (CRL/OCSP).
8. Secure subscriber delivery and key-generation workflows that comply with the applicable certificate policy.
9. Renewal, re-key, suspension, revocation, complaints, and support.
10. Audit evidence, compliance reporting, trusted-personnel controls, and CPS/policy publication.
11. Partner/RA administration only where permitted by the CA licence and applicable rules.
12. Customer and CA operational dashboards.

**Not a promise of certificate availability:** Certificate profiles (individual, organization, signing, encryption, document signer, SSL/TLS, eSign integrations, DGFT/tender/GST/MCA use cases) must be enabled only after a profile-by-profile legal and technical applicability review, approved CPS/certificate policy, and applicable CCA authorization. eSign and SSL/TLS are separate policy/service tracks and must not be conflated with a generic DSC issuance flow.

## 3. Target architecture

Keep the DSC product isolated as an application boundary while reusing only approved Shivasha Shared Core services (identity federation/SSO, common audit interface, notification interface, and platform operations). CA trust services must have their own tightly controlled security boundary and cannot inherit broad Shared Core administrator privileges.

Proposed logical components:
- Public subscriber portal (web/mobile responsive).
- RA operations console.
- CA security administration console (segregated, privileged, MFA, dual control).
- Application/API gateway and policy enforcement.
- Registration and identity-verification service.
- Workflow/case-management service.
- Certificate management service.
- Certificate repository and status publication (CRL/OCSP).
- HSM-backed cryptographic boundary and key ceremony procedures.
- Immutable audit/evidence pipeline.
- Security monitoring, incident response, backup, and disaster recovery.
- Reporting and compliance evidence export.

### Trust-boundary rules
- CA private keys and subscriber private keys must never be stored in ordinary application databases, logs, analytics, or general-purpose object storage.
- CA key generation and custody must use CCA-compliant cryptographic devices and approved ceremony, quorum, dual-control, and trusted-personnel procedures.
- Subscriber key generation/storage must follow the applicable CCA certificate policy and key-storage requirements for the selected profile.
- Enforce least privilege, role separation, maker-checker approval, phishing-resistant MFA for privileged roles where feasible, tamper-evident logs, time synchronization, secure backups, and tested disaster recovery.
- Do not put real Aadhaar, PAN, identity documents, signing keys, or production subscriber data in development/test environments.
- Never collect OTPs or credentials in application forms. Use approved verification-provider flows and retain only lawful, necessary evidence.

## 4. Engineering phases and exit gates

### Phase 0 — Eligibility and CCA pre-consultation (blocking gate)
- Obtain written CCA clarification on proposed business plan and facility model before infrastructure procurement.
- Engage Indian legal counsel with IT Act/PKI/CCA licensing experience and a qualified CA security/audit adviser.
- Verify applicant entity, ownership, capital, net worth, audited financials, guarantee capacity, and trusted-personnel plan.
- Prepare a board-approved business plan, proposed facilities, service scope, and high-level security architecture.
- **Exit:** documented eligibility assessment and CCA feedback; no assumption of licence approval.

### Phase 1 — Product and compliance foundation
- Requirements traceability matrix against IT Act, Certifying Authorities Rules, current CCA guidelines, certificate policies, audit criteria, and CPS template.
- Threat model, data classification, privacy impact assessment, retention schedule, incident response and business continuity plans.
- UX prototype and non-production case-management workflow.
- **Exit:** compliance owner and counsel approve requirements baseline.

### Phase 2 — Non-production application platform
- Implement subscriber intake, organization profiles, consent, document metadata, case workflow, RA queues, audit events, renewal/revocation request handling, and reporting using synthetic data.
- Build adapter interfaces for future approved identity-verification and CA/HSM systems; mock adapters only.
- **Exit:** security review and automated tests pass; no production certificate issuance capability.

### Phase 3 — CA infrastructure and CPS
- Design and procure only after CCA pre-consultation and approved budget.
- Establish India-located facilities, physical access controls, network segmentation, secure operations, HSMs/cryptographic devices, monitoring, backups, and disaster recovery.
- Draft CPS, certificate policies, security policy, key ceremony scripts, trusted-role procedures, subscriber agreements, and disclosure records.
- **Exit:** independent readiness assessment finds evidence complete for CCA audit.

### Phase 4 — CCA application and audit
- Submit Rule 10 application and supporting evidence in the currently prescribed manner.
- Support CCA-appointed/empanelled audit, remediate findings, and repeat testing where required.
- **Exit:** written CCA in-principle approval and satisfaction of all subsequent conditions.

### Phase 5 — Authorization and controlled launch
- Complete performance bond/bank guarantee, CSR submission, CA public-key certificate, paper licence, and any other CCA conditions.
- Complete cross-certification and operational prerequisites before commencement where applicable.
- Enable production issuance only after written authorization and all Rule 20 commencement conditions are met.
- **Exit:** licence and commencement authorization verified; operations, monitoring, audit and incident response staffed.

## 5. Initial software backlog

- [ ] Repository/application boundary and threat model.
- [ ] CCA requirements register with version/effective date and evidence owner.
- [ ] Eligibility evidence checklist and CCA pre-consultation pack.
- [ ] CPS/document control workflow.
- [ ] Subscriber and organization application forms (synthetic data only).
- [ ] Consent and privacy notice versioning.
- [ ] RA case queues with maker-checker approval.
- [ ] Identity-verification provider interface (mock only until approved).
- [ ] Certificate profile registry (disabled by default).
- [ ] CA/HSM adapter interface (mock only; no key operations).
- [ ] Certificate lifecycle state machine (simulated only).
- [ ] CRL/OCSP integration contracts (not live until authorized).
- [ ] Tamper-evident audit events and evidence export.
- [ ] Security testing, accessibility, backup/restore and disaster recovery tests.

## 6. Current CCA guideline baseline to pin and re-check

The CCA guidelines index currently lists, among others:
- CCA-CALIC — CA Licensing Guidelines, version 2.2, 09 Sep 2025.
- CCA-CAAC — Audit Criteria for Certifying Authorities, version 1.7, 09 Sep 2025.
- CCA-CACPS — CA CPS Template, version 4.2, 17 Jun 2025.
- CCA-IVG — Identity Verification Guidelines, version 2.6, 16 Jun 2026.
- CCA-IOG — Interoperability Guidelines for DSC, version 4.1, 16 Jun 2026.
- CCA-CRYPTO — Security Requirements for Crypto Devices, version 2.4, 14 Aug 2026.
- CCA-CP — X.509 Certificate Policy for India PKI, version 1.10, 01 Jul 2025.

Treat the CCA website as authoritative for the latest versions. Before design freeze, download and review each applicable current document and map every requirement to a control and evidence artifact.

## 7. Non-goals until authorization

- No real DSC generation, signing-key custody, certificate issuance, or claim that Shivasha is a licensed CA.
- No live Aadhaar/PAN KYC integration without approved legal basis, provider agreements, and CCA/CPS alignment.
- No public deployment containing real personal data.
- No paid cloud, HSM procurement, external vendor commitment, or irreversible spending without explicit owner approval.
- No automatic payments or partner/reseller functionality in the initial CA-first scope.

## 8. Decision log

- Strategic direction selected by project owner: **direct CA licence route**, not reseller-first.
- Engineering approach: build a non-production CA application foundation while eligibility and CCA pre-consultation remain blocking workstreams.
- Existing Shivasha main repository is the product foundation; this work is isolated on branch `feature/shivasha-dsc-ca-foundation`. A separate repository can be created later if the owner requests it and repository-creation access is available.
