# Shivasha Host Inventory — Owner Verification Required

**Purpose:** Collect observed facts about the physical/virtual machine intended to host Shivasha-owned workloads.
**Status:** Pending owner/device verification.
**Rule:** Do not infer these values from GitHub files, previous environments, or an old WSL session. Record the current machine only.

## A. Host identity

| Field | Observed value |
|---|---|
| Host name / asset label | TBD |
| Owner / controller | TBD |
| Device type (desktop/laptop/mini-PC/server) | TBD |
| Physical location (city/site only; no public address) | TBD |
| Operating system and version | TBD |
| Kernel / architecture | TBD |
| Last verified date and verifier | TBD |

## B. Compute and storage

| Field | Observed value |
|---|---|
| CPU model | TBD |
| CPU cores / threads | TBD |
| RAM total / available | TBD |
| GPU model / VRAM (or none) | TBD |
| Disk type(s) | TBD |
| Total disk capacity | TBD |
| Free disk capacity | TBD |
| Filesystem and mount points | TBD |
| UPS / power backup | TBD |

## C. Network and availability

| Field | Observed value |
|---|---|
| Internet connection type | TBD |
| Upload / download speed (measured) | TBD |
| Public IP availability (yes/no/unknown) | TBD |
| Private LAN address range (do not publish credentials) | TBD |
| Firewall enabled and policy | TBD |
| VPN/private remote administration | TBD |
| Automatic sleep / shutdown behaviour | TBD |
| Expected availability window | TBD |
| ISP uptime / data limits | TBD |

Do not place passwords, tokens, private keys, full public IPs, Wi-Fi credentials or exact home addresses in this file.

## D. Runtime inventory

| Component | Installed version / status |
|---|---|
| Docker Engine | TBD |
| Docker Compose plugin | TBD |
| Git | TBD |
| Node.js | TBD |
| Python | TBD |
| Nginx / gateway | TBD |
| Shivasha Cloud service | TBD |
| Shivasha DB / Shivasha Lite service | TBD |
| Shivasha Identity / CIAM | TBD |
| Shivasha SQL | TBD / not verified |

## E. Data protection

| Control | Observed state / evidence |
|---|---|
| Data volume location | TBD |
| Encryption at rest | TBD |
| Encryption key backup procedure | TBD |
| Backup frequency | TBD |
| Backup destination (describe, do not include credentials) | TBD |
| Last successful backup | TBD |
| Last restore test and result | TBD |
| Retention / deletion policy | TBD |

## F. Evidence checklist

- [ ] Host identity and OS confirmed on the actual host.
- [ ] CPU, RAM, GPU and disk values measured.
- [ ] Docker and Compose versions checked on the actual host.
- [ ] Firewall and listening ports reviewed.
- [ ] Shivasha services and their bind addresses checked.
- [ ] Backup and restore test performed safely.
- [ ] Identity service and authentication contract located.
- [ ] Shivasha SQL implementation and API verified, or explicitly marked not implemented.
- [ ] No secrets or sensitive personal information committed.

## G. Safe command collection (Ubuntu)

Run locally on the intended host only. Review output before sharing; redact hostnames, usernames, IPs and serial numbers if sensitive.

```bash
date -Is
. /etc/os-release && printf '%s %s\n' "$NAME" "$VERSION"
uname -m
lscpu
free -h
df -hT
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT
docker --version
docker compose version
docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
sudo ufw status verbose
```

These commands inspect configuration and status; they do not install software, open ports, or change firewall rules.

## H. Decision gate

Do not start production Data Intelligence ingestion, model training on business/customer data, public exposure, or customer onboarding until sections A–G have evidence and a security review. A synthetic-data-only local prototype can be designed separately, but must not be represented as production-ready.

**Owner action needed:** Fill in this inventory from the intended Shivasha host and share only the redacted results. Until then, host capacity and production readiness remain unknown.
