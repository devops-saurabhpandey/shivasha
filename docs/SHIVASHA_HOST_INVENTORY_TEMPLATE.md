# Shivasha Host Inventory — Owner Verification Required

**Purpose:** Record the actual devices intended to run and administer Shivasha-owned workloads.
**Status:** Historical device details are available; current hardware and software state still requires verification.
**Infrastructure rule:** Shivasha applications must use Shivasha-owned infrastructure. Do not introduce external cloud hosting, hosted AI APIs, or external databases without explicit approval.

## 1. Device roles

| Device | Intended role | Do not assume |
|---|---|---|
| Laptop / Windows PC with Ubuntu 24.04 on WSL2 | Primary development host; run lightweight private Shivasha services during development | Always-on production server, adequate ML training capacity, or public hosting |
| OnePlus A6000 Android 11 with Termux | Mobile administration terminal: SSH, Git/GitHub, monitoring and emergency maintenance | Primary production database or reliable multi-service Docker host |
| GitHub | Source control, architecture docs and CI workflows | Runtime hosting for private customer data or Shivasha production services |

The laptop must remain awake and connected for services hosted in its WSL2 environment to be reachable. WSL2 and Windows sleep/restarts can interrupt workloads. Mobile administration depends on network/SSH reachability.

## 2. Previously reported device snapshot — NOT CURRENTLY VERIFIED

These values were reported in earlier setup sessions. They are historical reference points only; re-measure before making capacity or security decisions.

### Laptop / PC

| Field | Last reported information |
|---|---|
| Model | Acer Aspire 4752 |
| Host OS | Windows 10 Pro, 64-bit |
| Linux environment | Ubuntu 24.04 LTS on WSL2 |
| CPU | Intel Core i3-2330M |
| CPU topology | 2 cores / 4 threads (model specification; verify on host) |
| RAM | 3 GB reported |
| Storage | WD Green 240 GB SSD reported |
| Docker Engine / Compose | Reported installed in Ubuntu WSL2 in a prior session; current service state unknown |
| Current free disk / RAM | Unknown; re-measure |
| GPU | Unknown; do not assume dedicated GPU |

**Capacity implication:** With only 3 GB reported RAM and an older dual-core CPU, treat the laptop as a lightweight development/test host. Do not schedule large model training, multi-service production workloads, or a 150-crore-record benchmark on it. Start with synthetic datasets, small batches, profiling and resource limits. Reassess after current hardware values are measured.

### Mobile

| Field | Last reported information |
|---|---|
| Device | OnePlus A6000 |
| OS | Android 11 |
| Terminal | Termux |
| Previously reported tools | Node.js 24.17.0, npm 11.17.0, Python 3.13.13, Java 21.0.11, Git 2.54.0, GitHub CLI 2.95.0 |
| Intended use | SSH into laptop/Ubuntu, GitHub-first workflows, status checks and maintenance |
| Docker / production DB role | Not assumed |

A Shivasha Cloud prototype was previously reported running locally in Termux on port 8787. This is a development prototype, not evidence of a production deployment.

## 3. Host identity and current verification

| Field | Current observed value |
|---|---|
| Laptop host name / asset label | TBD |
| Laptop current Windows version/build | TBD |
| Ubuntu WSL distro/version | TBD |
| WSL version (1 or 2) | TBD |
| Laptop current CPU and threads | TBD |
| Laptop current RAM total / available | TBD |
| Laptop current GPU / VRAM | TBD |
| Laptop current disk total / free | TBD |
| Mobile current Android / Termux versions | TBD |
| Last verified date and verifier | TBD |

## 4. Network and availability

| Field | Observed value |
|---|---|
| Internet connection type | TBD |
| Upload / download speed (measured) | TBD |
| Private LAN / SSH route | TBD; verify current route |
| Firewall enabled and policy | TBD |
| VPN/private remote administration | TBD |
| Laptop sleep / shutdown behaviour | TBD |
| Expected availability window | TBD |
| ISP uptime / data limits | TBD |

Do not commit passwords, tokens, private keys, full public IPs, Wi-Fi credentials or exact home addresses.

## 5. Runtime inventory

| Component | Current installed version / status |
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
| Shivasha SQL | Not verified as implemented |

## 6. Data protection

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

## 7. Safe current-state collection (Ubuntu WSL2)

Run on the laptop's intended Ubuntu WSL2 environment. Review output before sharing; redact hostnames, usernames, IPs and serial numbers if sensitive.

```bash
date -Is
. /etc/os-release && printf '%s %s\\n' "$NAME" "$VERSION"
uname -m
lscpu
free -h
df -hT
lsblk -o NAME,SIZE,TYPE,FSTYPE,MOUNTPOINT
docker --version
docker compose version
docker ps --format 'table {{.Names}}\\t{{.Status}}\\t{{.Ports}}'
sudo ufw status verbose
```

These commands inspect configuration and status; they do not install software, open ports, or change firewall rules. If Docker or UFW is unavailable, report that rather than installing or changing it as part of this audit.

## 8. Evidence checklist

- [ ] Laptop model, Windows build and WSL2 state confirmed.
- [ ] CPU, RAM, GPU and disk values measured on the laptop.
- [ ] Docker and Compose versions checked in Ubuntu WSL2.
- [ ] Firewall and listening ports reviewed.
- [ ] Shivasha services and bind addresses checked.
- [ ] Mobile SSH route verified without exposing credentials.
- [ ] Backup and restore test performed safely.
- [ ] Identity service and authentication contract located.
- [ ] Shivasha SQL implementation and API verified, or explicitly marked not implemented.
- [ ] No secrets or sensitive personal information committed.

## 9. Decision gate

Until current host measurements and security controls are verified, the laptop is a development/private-prototype host only. Do not start production Data Intelligence ingestion, model training on business/customer data, public exposure, or customer onboarding. A synthetic-data-only local prototype may be developed with small resource limits, but must not be represented as production-ready.

**Next owner action:** Run the safe collection commands on the laptop's Ubuntu WSL2 environment and share redacted output. Also confirm whether the historical Acer Aspire 4752 / 3 GB RAM snapshot is still the same laptop.
