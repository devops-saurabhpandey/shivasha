# Shivasha Mobile-First Development Infrastructure

**Decision:** Laptop storage is unavailable for this phase. Use the Android phone and Termux as the only local development device, with GitHub for source control and CI.
**Status:** Agreed workflow; current device capacity and service state still need on-device verification.
**Ownership rule:** Shivasha applications must use Shivasha-owned infrastructure. Do not add external cloud hosting, hosted AI APIs, or external databases without explicit approval.

## 1. Device and service roles

| Component | Role | Limits |
|---|---|---|
| OnePlus A6000, Android 11, Termux | Local editing, small tests, Git, SSH client, limited private prototype services | Android may stop background processes; limited RAM/storage; not a reliable always-on production server |
| GitHub | Canonical source, architecture, pull requests, CI workflows | Not a runtime database or private customer-data host |
| Shivasha Cloud / Shivasha DB | Shivasha-owned services only, when verified and available | Current deployment and production controls remain unverified |
| Laptop | Excluded from this phase due to insufficient free storage | Do not require local clone/build artifacts there |

## 2. Previously reported mobile tool versions — recheck before relying

| Field | Last reported value |
|---|---|
| Device | OnePlus A6000 |
| Android | 11 |
| Node.js | 24.17.0 |
| npm | 11.17.0 |
| Python | 3.13.13 |
| Java | 21.0.11 |
| Git | 2.54.0 |
| GitHub CLI | 2.95.0 |
| Termux project path previously used | `~/shivasha-secure-cloud-server` |
| Historical free storage | About 15 GB of 49 GB total at one earlier check; current value unknown |

A local Shivasha Cloud prototype previously responded at `http://127.0.0.1:8787/` in Termux. That is historical evidence of a local prototype, not proof it is currently running or production-ready.

## 3. Mobile-first operating rules

1. Prefer GitHub web/API and GitHub Actions for repository changes and repeatable tests; avoid unnecessary full clones.
2. When a local checkout is necessary, keep one canonical working copy, shallow-clone where safe, and remove only verified disposable build/cache files.
3. Do not store customer data, production secrets, private keys, or database backups in an unencrypted phone directory or public repository.
4. Keep local services bound to loopback by default. Do not expose Termux ports to the public internet.
5. Use Android battery settings only as needed for an explicitly running maintenance session; do not promise uninterrupted background uptime.
6. Use synthetic/test data for AI/ML prototypes until identity, access control, encryption, backup and recovery have passed review.
7. Do not treat Shivasha Lite JSONL as a distributed SQL engine. Shivasha SQL remains unverified until its own implementation and API are built and tested.
8. No production 150-crore-record benchmark or large model training on this phone. Use architecture, synthetic small-scale tests and benchmark design until Shivasha-owned compute is available.

## 4. Safe Termux verification

Run these commands in Termux. They are read-only and do not install or modify packages.

```bash
date
uname -a
getprop ro.build.version.release
getprop ro.product.model
df -h "$HOME"
free -h 2>/dev/null || cat /proc/meminfo | head
node -v
npm -v
python --version
git --version
gh --version
```

If a command is unavailable, report that rather than installing packages as part of the audit. Redact usernames, device identifiers, IPs and any secrets before sharing output.

## 5. Current verification checklist

- [ ] Confirm current free phone storage and total storage.
- [ ] Confirm available RAM and current tool versions.
- [ ] Confirm Termux storage permissions and project directory.
- [ ] Confirm GitHub authentication without sharing tokens.
- [ ] Confirm the Shivasha Cloud prototype's current tests and bind address.
- [ ] Verify Shivasha DB backup and restore using non-sensitive test data.
- [ ] Verify Shivasha Identity/CIAM integration contract.
- [ ] Build and verify Shivasha SQL separately; do not claim it exists before evidence.
- [ ] Keep laptop out of the workflow until the user explicitly says storage is available.

## 6. Production decision gate

The phone is a mobile development and administration node, not the long-term production cloud. Do not onboard customers, expose public services, ingest real customer/business datasets, or claim high availability from Termux. Production requires Shivasha-owned, adequately resourced compute, network controls, identity, storage, monitoring, backup and tested recovery.

**Next step:** Verify current Termux device capacity and versions, then continue GitHub-first with a small synthetic-data Shivasha Data Intelligence prototype.
