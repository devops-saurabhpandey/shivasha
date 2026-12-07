# Shivasha Global — Security and Operations Baseline

This baseline applies to the Cloud foundation and all applications that will run on Shivasha-owned infrastructure.

## Identity and access
- Use named accounts and least-privilege roles.
- Require MFA for privileged human access where supported.
- Separate human administrator identity from workload/service identity.
- Keep app roles and tenant permissions enforced server-side.
- Review and revoke unused access regularly.
- Do not use a shared owner token as a permanent multi-user authorization model.

## Network boundaries
- Default-deny inbound traffic.
- Keep databases, Docker/Container APIs, SSH administration and control-plane endpoints private.
- Expose only reviewed application routes through a hardened gateway.
- Require TLS for remote access and service communication across untrusted networks.
- Apply rate limits, request size limits and security headers.
- Log security-relevant events without logging passwords, tokens or sensitive payloads.

## Secrets and encryption
- Never commit secrets, private keys, production environment files or recovery codes.
- Use a dedicated secret store or protected host-side secret files with strict permissions.
- Encrypt backups and sensitive data at rest and in transit.
- Maintain separate encryption-key backups and a documented recovery procedure.
- Plan key rotation and test recovery before depending on encrypted backups.

## Host and workload hardening
- Patch the host and container images on a documented schedule.
- Run workloads as non-root where practical.
- Apply CPU, memory, process and storage limits.
- Pin and review production image versions.
- Do not mount the Docker socket into application containers.
- Separate workloads by private network and authorization boundary.

## Data protection
- Classify public, internal, confidential and restricted data.
- Collect only data needed for a documented purpose.
- Define retention, export, correction and deletion procedures.
- Separate production data from development/test data.
- Do not use real customer data in tests unless explicitly authorized and protected.

## Backup and recovery
- Keep at least one encrypted backup independent of the primary host.
- Monitor backup success and age.
- Test restore regularly and record the result.
- Document recovery objectives per service.
- Protect backups against accidental deletion and ransomware.
- Never assume a successful backup job proves that restore works.

## Monitoring and incident response
- Monitor host availability, disk space, CPU, memory, service health, certificate expiry and backup age.
- Centralize structured logs with access controls and retention.
- Alert on repeated authentication failures, unexpected port exposure, disk exhaustion and backup failures.
- Maintain an incident runbook: contain, preserve evidence, recover, notify affected parties when required, and review lessons learned.
- Record administrative and deployment actions in an append-only or tamper-evident audit trail.

## Public launch gate
A service must not be publicly launched until its owner has approved:
- Threat model and data-flow review.
- Authentication, authorization and tenant-isolation tests.
- TLS, firewall and rate-limit verification.
- Dependency/image vulnerability review.
- Backup restore and disaster-recovery test.
- Monitoring and incident-response readiness.
- Privacy, terms, data retention and applicable legal review.
- Capacity and support commitments.

## Automation restrictions
Safe health checks, metrics collection and routine backups may be automated. Public exposure, destructive data operations, credential rotation, customer-impacting changes, external communications and paid commitments require explicit approval and an auditable change plan.
