# SECURE ONLINE VOTING SYSTEM USING CRYPTOGRAPHY
**College Capstone Engineering Project | Cryptography and Network Security (CNS)**

---

## 1. Project Overview

The **Secure Online Voting System Using Cryptography** is an end-to-end, cryptographically verified e-voting platform engineered to eliminate:
- **Vote Tampering:** Cryptographically prevented via RSA-2048 OAEP encryption and immutable SHA-256 hash chaining.
- **Voter Impersonation:** Prevented via pre-authorized electoral eligibility rolls, PBKDF2-HMAC-SHA256 password salting, 2FA OTP identity verification, and voter-specific RSA-2048 key pairs.
- **Double Voting:** Prevented via one-time cryptographically generated voting tokens (`VotingToken.is_used`) and database engine-level unique constraints (`UniqueConstraint('voter_id', 'election_id')`).
- **Unauthorized Ballot Modification:** Instantly detected by verifying voters' RSA-PSS digital signatures over encrypted ballot digests.
- **Premature / Unauthorized Result Leaks:** Prevented by encrypting ballots with the Election Authority's public key and locking decryption routines until the election status is officially `CLOSED`.

The system features a complete **Flask backend**, **SQLite database with SQLAlchemy ORM**, **PyCryptodome cryptographic engine**, and a responsive **cybersecurity-themed UI** styled in dark navy and electric cyan with interactive **Chart.js** data visualizations.

---

## 2. Technology Stack

- **Backend:** Python 3.10+ / Python 3.14, Flask 3.1+
- **Cryptographic Operations:** PyCryptodome 3.20+ (RSA-2048, OAEP, PSS, AES-256-GCM, PBKDF2, SHA-256)
- **Database & ORM:** SQLite 3, Flask-SQLAlchemy 3.1+
- **Authentication & RBAC:** Flask-Login 0.6+, Werkzeug 3.1+ (PBKDF2-HMAC-SHA256)
- **Frontend:** HTML5, CSS3, JavaScript (ES6+), Bootstrap 5.3.3, Bootstrap Icons 1.11.3, Chart.js 4.4+
- **Configuration & Utilities:** Python Datetime, Python Secrets, Logging, Unit Testing

---

## 3. Cryptographic Architecture & Asymmetric Key Separation

```
+---------------------------------------------------------------------------------------------------+
|                                      VOTER REGISTRATION (MODULE 1)                                |
|  1. Voter submits credentials -> Verified against pre-approved Electoral Eligibility Roll         |
|  2. If eligible, account enters PENDING VERIFICATION; 6-digit OTP code issued                     |
|  3. After successful OTP verification:                                                            |
|     - Passwords finalized with PBKDF2-HMAC-SHA256 (600,000 iterations)                            |
|     - 2048-Bit RSA Key Pair generated (Public Key registered, Private Key AES-256-GCM encrypted)  |
|     - One-Time Cryptographic Voting Token issued for eligible elections                           |
|     - Status updated to VERIFIED                                                                  |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                     VOTE ENCRYPTION (MODULE 2)                                    |
|  1. Voter selects 1 candidate on ballot screen                                                    |
|  2. Structured JSON Payload created with 16-byte nonce: {"bid":"...", "cid":2, "n":"...", ...}    |
|  3. Encrypted with Authority Public Key using RSA-2048 OAEP (SHA-256 padding)                     |
|  4. NEVER saves plaintext candidate choice to database                                            |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                DIGITAL SIGNATURE & CASTING (MODULE 3)                             |
|  1. Digest computed: Digest = SHA-256(ballot_uuid || ciphertext_b64)                              |
|  2. Voter unlocks private key and signs digest using RSA-PSS with SHA-256                         |
|  3. Authority verifies RSA-PSS signature against registered voter public key                      |
|  4. Token marked is_used=True, DB unique constraint enforces 1 ballot per voter per election     |
|  5. SHA-256 Receipt Hash issued to voter: H = SHA-256(ballot_uuid || ciphertext || timestamp)    |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                POST-CLOSURE VOTE COUNTING (MODULE 4)                              |
|  1. Decryption strictly locked while election status is OPEN                                      |
|  2. When CLOSED, Authority private key decrypts each accepted ballot with RSA-OAEP               |
|  3. Voter RSA-PSS signatures re-verified prior to tallying (tamper detection)                     |
|  4. Aggregates candidate counts, turnout %, winner, and winning margin                            |
|  5. Authority digitally signs final canonical tally using Authority Private Key (RSA-PSS)        |
+---------------------------------------------------------------------------------------------------+
                                                  |
                                                  v
+---------------------------------------------------------------------------------------------------+
|                                RESULT PUBLICATION & AUDIT (MODULE 5)                              |
|  1. Gated Publication: Verifies Authority Tally Signature + Complete SHA-256 Hash Chain          |
|  2. Immutable Hash Chain: Each block links: H = SHA-256(id || type || b_hash || ts || prev_hash)  |
|  3. Genesis block initialized to 64 zeros: 0000000000000000...                                   |
|  4. Public Voter Receipt Verification: Voter verifies receipt inclusion without revealing choice  |
|  5. Generates certified printable election audit report                                          |
+---------------------------------------------------------------------------------------------------+
```

---

## 4. Voter Eligibility Verification System & Electoral Roll Management

The application enforces a **closed-roll eligibility governance model**. Citizens cannot simply create accounts and vote; their eligibility must be pre-authorized on the official admin-managed electoral roll.

### A. Admin Electoral Roll Capabilities
1. **Manual Voter Enrollment:** Admin can add eligible citizens one-by-one by entering Voter ID, Full Legal Name, Date of Birth, Email, and Phone Number. Duplicate Voter IDs and emails are strictly prohibited.
2. **Batch CSV / Excel Import:** Admin can upload bulk CSV roster files. The parser performs line-by-line validation, verifies minimum age ($\ge 18$ years), detects duplicates both within the file and against existing database records, and outputs a comprehensive visual import report with row numbers and rejection explanations.
3. **Electoral Roll Search & Filtering:** Instant search by Voter ID, Legal Name, or Email, with filter dropdowns for registration status and active/deactivated state.
4. **Eligibility Activation & Deactivation:** Admin can activate or deactivate voter eligibility at any time. When deactivated:
   - Registration attempts by that citizen are immediately rejected.
   - OTP verification is blocked.
   - Any attempt to cast ballots or obtain voting tokens is halted.
   - Rejection reasons are logged into the SHA-256 audit ledger.
5. **Sample CSV Template Download:** Admin can download a pre-formatted `eligible_voters_template.csv` directly from the interface.

### B. The 5 Registration Statuses

| Status | Description | User Capabilities |
| :--- | :--- | :--- |
| `NOT REGISTERED` | Pre-approved citizen on the official roll who has not yet initiated web registration. | Can proceed to `/register` and submit form. |
| `PENDING VERIFICATION` | Submitted registration form; legal name, DOB, and active state matched official roll. Awaiting OTP verification. | Can log in and view `/verify-otp`. Cannot cast ballots. |
| `VERIFIED` | Successfully entered 6-digit OTP code. RSA-2048 key pair generated, voting token issued, password finalized. | Fully authorized to log in, access open elections, and cast ballots. |
| `REJECTED` | Registration attempt rejected due to name mismatch, DOB mismatch, age under 18, or unlisted Voter ID. | Access denied. Audit log records rejection reason. |
| `DEACTIVATED` | Pre-approved citizen or registered voter whose eligibility has been suspended by the Election Authority. | Login blocked, registration blocked, token issuance blocked, ballot casting blocked. |

### C. 10-Step Registration Verification Process
1. Check whether submitted Voter ID exists in the admin-approved voter database (`EligibleVoter`).
2. Verify active status (`is_active == True` and `status != 'DEACTIVATED'`).
3. Compare submitted full name (normalized) with approved record.
4. Compare submitted date of birth with approved record.
5. Check whether Voter ID or email has already completed registration.
6. Reject incorrect, duplicate, mismatched, or deactivated submissions with an audit entry.
7. If all checks pass, set registration status to `PENDING VERIFICATION` and issue 6-digit OTP code (10-minute validity, 5 attempts max).
8. After successful OTP verification, finalize password hashing (`PBKDF2-HMAC-SHA256`).
9. Generate voter's dedicated 2048-bit RSA key pair and encrypt the private key at rest using `AES-256-GCM`.
10. Issue unique one-time voting token for open elections and transition status to `VERIFIED`.

---

## 5. The Five Core Modules Detailed

### Module 1: Voter Registration & Credential Management
- **Eligibility Checking:** Strict verification against admin-approved electoral roll (`eligible_voters`).
- **Password Salting & Hashing:** Passwords hashed with `PBKDF2-HMAC-SHA256` (600,000 iterations).
- **Two-Factor OTP Verification:** Generates cryptographically random 6-digit OTP with 10-minute validity and 5-attempt brute-force protection.
- **Post-OTP RSA Key Generation:** Generates dedicated 2048-bit RSA key pair only after identity verification.
- **Zero-Knowledge Key Storage:** Voter private key encrypted at rest via `AES-256-GCM` using password-derived PBKDF2 key.
- **Voting Token Issuance:** Generates a 32-byte cryptographically secure random token (`VotingToken`) for the election.

### Module 2: RSA-Based Vote Encryption
- **Structured Payload:** Formats selection into compact JSON with unique UUID, election ID, candidate ID, ISO timestamp, and a 16-byte random cryptographic nonce (`n`) to defeat chosen-plaintext frequency analysis.
- **RSA-OAEP Encryption:** Encrypts payload with RSA-2048 using Optimal Asymmetric Encryption Padding (OAEP) and SHA-256 with the Election Authority's public key.
- **Zero Plaintext Storage:** Database stores strictly Base64 ciphertext, Ballot UUID, timestamp, and token reference. Plaintext candidate selections are never saved.

### Module 3: Digital Signature Verification & Anti-Double Voting
- **Ballot Digesting:** Calculates deterministic digest: `Digest = SHA-256(ballot_uuid || ciphertext)`.
- **RSA-PSS Signing:** Voter signs digest using their RSA-2048 private key with RSA-PSS (Probabilistic Signature Scheme) and SHA-256.
- **Authority Verification:** Verifies signature against the voter's public key registered in `voter_keys`.
- **Tamper Detection:** Modifying even a single character in the ciphertext or UUID invalidates the PSS signature, rejecting the ballot.
- **Anti-Double Voting:** Checks `VotingToken.is_used`. Marks token used upon acceptance. Enforces database-level `UniqueConstraint('voter_id', 'election_id')`. Rejection attempts are recorded in `AuditLog`.

### Module 4: Vote Counting & Result Analysis
- **Post-Closure Enforcement:** Tallying is prohibited while election is in `OPEN` state.
- **Pre-Decryption Verification:** All accepted ballots have their RSA-PSS signatures re-verified to detect retroactive tampering in the database.
- **Authority Decryption:** Authority's RSA-2048 private key decrypts ciphertext using RSA-OAEP with SHA-256.
- **Statistical Analytics:** Validates candidate IDs, sums votes candidate-wise, calculates turnout percentage, determines winner, and computes winning margin.
- **Authority Signed Tally:** Canonicalizes tally digest and digitally signs it using the Authority private key with RSA-PSS.

### Module 5: Result Publication & Immutable Hash Chain Audit
- **Gated Publication:** Results are published only after cryptographic verification of both the Authority's digital signature on the tally and complete SHA-256 hash-chain validation.
- **SHA-256 Hash Chain:** Every accepted ballot and major milestone creates a linked block:
  $$\text{Current Hash} = \text{SHA-256}(\text{Event ID} \parallel \text{Event Type} \parallel \text{Ballot Hash} \parallel \text{Details} \parallel \text{Timestamp} \parallel \text{Prev Hash})$$
  Genesis block previous hash is 64 zeros (`0` $\times$ 64).
- **Tamper & Mutation Detection:** Sequential verifier detects modified, removed, or inserted blocks.
- **Public Receipt Verification:** Voters query their deterministic SHA-256 receipt hash to verify inclusion in the accepted audit chain without revealing their candidate selection.
- **Audit Certification Report:** Printable/exportable official certification report.

---

## 6. Security Model & Academic Notice

> **Academic Prototype Notice & Limitations:**  
> This software is an educational demonstration developed for academic coursework in Cryptography & Network Security. It operates with fictional voter records for demonstration purposes and does not connect to live government electoral databases. The admin-managed electoral roll is the sole source of eligibility for this academic prototype.
> - **Receipt Privacy:** The ballot receipt hash is computed deterministically over the ciphertext and metadata: `H = SHA-256(UUID || Ciphertext || Timestamp)`. It proves inclusion in the official ledger without disclosing candidate choices.
> - **Coercion Resistance:** Basic asymmetric e-voting protocols do not provide coercion resistance (receipt-freeness). An adversary with physical control over a voter's device could observe their input. Advanced coercion resistance requires multi-party computation (MPC) or deniable encryption schemes.
> - **Cryptographic Standards:** Raw / textbook RSA is explicitly avoided. All operations utilize PyCryptodome's standards-compliant `PKCS1_OAEP` and `PSS` implementations.

---

## 7. Project Directory Structure

```
secure-voting-system/
│
├── app.py                      # Flask Application Factory & Server Entry Point
├── config.py                   # Dev, Test, and Production Configurations
├── requirements.txt            # Python Dependencies
├── .env.example                # Sample Environment Configuration
├── README.md                   # Complete Documentation
├── PERFORMANCE_REPORT.md       # Benchmarking Report & Scalability Metrics
│
├── models/                     # SQLAlchemy Database Models
│   ├── __init__.py             # Database instance
│   ├── admin.py                # Admin entity
│   ├── voter.py                # Voter, EligibleVoter, VoterKey, VotingToken, OTPVerification
│   ├── election.py             # Election, Candidate, ElectionResult
│   ├── ballot.py               # Encrypted Ballot, BallotSignature
│   └── audit.py                # Immutable Hash-Chain AuditLog
│
├── modules/                    # Five Core Cryptographic Modules
│   ├── __init__.py
│   ├── registration.py         # Module 1: Voter Registration, Eligibility & Key Management
│   ├── voter_roll.py           # Admin Voter Roll Management (CSV Import, Search, Deactivation)
│   ├── rsa_encryption.py       # Module 2: RSA-2048 OAEP Ballot Encryption
│   ├── signature_verification.py# Module 3: RSA-PSS Digital Signatures & Anti-Double Voting
│   ├── vote_counting.py        # Module 4: Post-Closure Decryption & Signed Tallying
│   └── result_audit.py         # Module 5: SHA-256 Hash Chain Audit & Public Verification
│
├── routes/                     # Blueprint Route Handlers
│   ├── __init__.py
│   ├── auth_routes.py          # /login, /register, /verify-otp, /logout
│   ├── voter_routes.py         # /voter/dashboard, /ballot, /receipt
│   ├── admin_routes.py         # /admin/dashboard, /voters, /elections, /counting, /audit, /report
│   └── public_routes.py        # /, /about, /results, /audit-status, /verify-receipt
│
├── utils/                      # Helper Utilities & Security Wrappers
│   ├── __init__.py
│   ├── crypto_utils.py         # RSA-2048, OAEP, PSS, AES-256-GCM, PBKDF2 Primitives
│   ├── validators.py           # Regex Input Validation, Email, DOB, Password Rules
│   ├── decorators.py           # @admin_required, @voter_required RBAC Decorators
│   └── helpers.py              # CSRF, Authority Key Loading, Audit Logger
│
├── templates/                  # Modern Cybersecurity Dark Theme HTML5 Templates
│   ├── base.html               # Shared Cyber Navigation, Footer, Flash Alerts
│   ├── index.html              # Landing Page with Flow Diagram
│   ├── about.html              # Technical Architecture Deep Dive
│   ├── login.html              # Role-Select Sign In
│   ├── register.html           # Voter Registration Form
│   ├── otp_verify.html         # 2FA One-Time Password Verification
│   ├── voter_dashboard.html    # Voter Overview & Status Indicators
│   ├── profile.html            # Voter Profile & RSA Key Fingerprint
│   ├── elections.html          # Active Elections Catalog
│   ├── ballot.html             # Candidate Selection & Cryptographic Ballot Screen
│   ├── receipt.html            # Digital Ballot Receipt & SHA-256 Hash
│   ├── receipt_verify.html     # Public Voter Receipt Verification Tool
│   ├── results.html            # Certified Public Results with Chart.js
│   ├── audit.html              # Public SHA-256 Hash Chain Inspector
│   └── admin/                  # Election Authority Administration Portal
│       ├── admin_dashboard.html# Authority Cockpit & Turnout Analytics
│       ├── voters.html         # Electoral Roll & CSV Upload Management
│       ├── elections.html      # Create & Schedule Elections
│       ├── election_detail.html# Candidate Management & Status Controls
│       ├── ballots.html        # Encrypted Ballots Registry & Signature Verification
│       ├── counting.html       # Post-Closure Decryption & Tally Cockpit
│       ├── audit.html          # Hash Chain Inspector & Live Tamper Simulator
│       └── report.html         # Certified Audit Report Printable Document
│
├── static/                     # Web Assets
│   ├── css/style.css           # Custom Cybersecurity Dark Blue Theme
│   ├── js/main.js              # Clipboard, Form Validation, Modals
│   └── js/charts.js            # Chart.js Visualizations (Bar & Doughnut Charts)
│
├── tests/                      # Automated Unit & Security Test Suites (38 Tests)
│   ├── test_registration.py    # Module 1 & 2-Phase Verification Tests
│   ├── test_voter_roll.py      # Admin Voter Roll, CSV Import & Status Tests
│   ├── test_encryption.py      # Module 2 RSA-OAEP Encryption Tests
│   ├── test_signatures.py      # Module 3 RSA-PSS & Tamper Detection Tests
│   ├── test_duplicate_voting.py# Anti-Double Voting & Token Enforcement Tests
│   ├── test_counting.py        # Module 4 Counting & Result Verification Tests
│   ├── test_audit.py           # Module 5 Hash-Chain & Tamper Detection Tests
│   └── test_security.py        # RBAC, CSRF, Password Hashing Tests
│
└── scripts/                    # CLI Utilities & Benchmarking
    ├── generate_keys.py        # Generates Authority 2048-Bit RSA Keys
    ├── seed_data.py            # Populates Complete Demonstration Environment
    ├── verify_routes.py        # Headless Verification of All 23 Web Routes
    └── performance_test.py     # Benchmarking Test Bench & Metric Generator
```

---

## 8. Installation & Setup Guide

### Step 1: Open Terminal in Project Directory
```powershell
cd e:\SUBJECTS\CNS\IMPLEMENTATION
```

### Step 2: Create a Virtual Environment (Optional but Recommended)
```powershell
python -m venv venv
venv\Scripts\activate
```

### Step 3: Install Required Dependencies
```powershell
pip install -r requirements.txt
```

### Step 3b: Configure Environment & SMTP Settings
Copy the example environment configuration:
```powershell
cp .env.example .env
```
Open `.env` in any text editor and configure your settings.
For live email delivery using **Gmail SMTP**:
1. Enable 2-Step Verification on your Google Account.
2. Go to **Google Account -> Security -> App passwords**.
3. Create an App Password for "Mail" (16 lowercase letters).
4. Fill in `.env`:
```ini
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USE_TLS=True
SMTP_USERNAME=your_actual_email@gmail.com
SMTP_PASSWORD=your_16_char_app_password
MAIL_DEFAULT_SENDER=your_actual_email@gmail.com
```
*Note: If `SMTP_USERNAME` or `SMTP_PASSWORD` is omitted, the application runs in development simulation mode, logging the OTP dispatch and enabling development fallback without crashing.*

### Step 4: Generate Election Authority 2048-Bit RSA Keys
```powershell
python scripts/generate_keys.py
```

### Step 5: Initialize Database & Seed Demonstration Data
```powershell
python scripts/seed_data.py
```
*Seeds 1 Admin, 20 pre-approved eligible voters across all 5 statuses, 1 active presidential election, 4 sample candidates, and 5 pre-cast encrypted sample ballots.*

### Step 6: Run Automated Test Suites (All 38 Tests)
```powershell
python -m unittest discover -s tests -p "test_*.py" -v
```

### Step 7: Run Performance & Scalability Benchmarks
```powershell
python scripts/performance_test.py
```

### Step 8: Start the Secure Flask Web Server
```powershell
python app.py
```

### Step 9: Open the Application in Your Web Browser
Navigate to:
```
http://localhost:5000
```

---

## 9. Sample Demonstration Credentials

| Role | Username / Voter ID | Email | Password | Lifecycle Status | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Election Authority (Admin)** | `admin` | `admin@election.gov` | `Admin@Secure2026!` | `ACTIVE` | Full administrator portal access |
| **Voter 001** | `VOTER001` | `voter001@university.edu` | `Voter@Secure2026!` | `VERIFIED` | Ballot pre-cast with SHA-256 receipt |
| **Voter 002** | `VOTER002` | `voter002@university.edu` | `Voter@Secure2026!` | `VERIFIED` | Ballot pre-cast with SHA-256 receipt |
| **Voter 003** | `VOTER003` | `voter003@university.edu` | `Voter@Secure2026!` | `VERIFIED` | Ballot pre-cast with SHA-256 receipt |
| **Voter 004** | `VOTER004` | `voter004@university.edu` | `Voter@Secure2026!` | `VERIFIED` | Ballot pre-cast with SHA-256 receipt |
| **Voter 005** | `VOTER005` | `voter005@university.edu` | `Voter@Secure2026!` | `VERIFIED` | Ballot pre-cast with SHA-256 receipt |
| **Voter 006** | `VOTER006` | `voter006@university.edu` | `Voter@Secure2026!` | `VERIFIED` | **Ready to cast live ballot!** |
| **Voter 007 - 015** | `VOTER007` - `VOTER015` | `voter00X@university.edu` | `Voter@Secure2026!` | `VERIFIED` | **Ready to cast live ballots!** |
| **Voter 016 - 018** | `VOTER016` - `VOTER018` | `voter01X@university.edu` | *(Choose on registration)* | `NOT REGISTERED` | **Pre-approved on roll; ready to test live registration** |
| **Voter 019** | `VOTER019` | `voter019@university.edu` | `Voter@Secure2026!` | `DEACTIVATED` | **Eligibility suspended; tests rejection on registration** |
| **Voter 020** | `VOTER020` | `voter020@university.edu` | *(Choose on registration)* | `NOT REGISTERED` | **Pre-approved on roll; ready to test live registration** |

---

## 10. Performance Benchmark Summary

Measured directly using `scripts/performance_test.py` on 2048-bit RSA keys and SHA-256:

| Operation | Algorithm | Latency (Average) | Throughput |
| :--- | :--- | :--- | :--- |
| **Ballot Encryption** | RSA-2048 OAEP (SHA-256) | `0.411 ms` | `2435.0 ops/sec` |
| **Ballot Decryption** | RSA-2048 OAEP (SHA-256) | `15.591 ms` | `64.1 ops/sec` |
| **Digital Signing** | RSA-2048 PSS (SHA-256) | `16.975 ms` | `58.9 ops/sec` |
| **Signature Verification** | RSA-2048 PSS (SHA-256) | `0.400 ms` | `2499.7 ops/sec` |
| **Ballot Counting Accuracy** | Modular Decryption & Tally | `100.0% Perfect` | Zero deviation |
| **Hash Chain Traversal** | SHA-256 Chained Blocks | `1.85 µs / block` | 500 blocks in `0.93 ms` |
| **End-to-End Pipeline Scaling** | Encrypt + Sign + Verify + Decrypt | `32.23 ms / voter` | 100 voters in `3.22 s` |

Full detailed metrics are documented in [`PERFORMANCE_REPORT.md`](file:///e:/SUBJECTS/CNS/IMPLEMENTATION/PERFORMANCE_REPORT.md).

---

## 11. Automated Test Validation (All 56 Tests Passing)

| Test Suite | Module Under Test | Tests | Status |
| :--- | :--- | :--- | :--- |
| `tests/test_csv_email_otp.py` | CSV Voter Roll Staging, Line-by-Line Validation & Real Email OTP | 18 | **PASSED** |
| `tests/test_registration.py` | Module 1: Voter Registration, 2-Phase Eligibility & OTP Workflow | 8 | **PASSED** |
| `tests/test_voter_roll.py` | Admin Voter Roll: Manual Add, CSV Batch Upload, Toggle & Search | 8 | **PASSED** |
| `tests/test_encryption.py` | Module 2: RSA-2048 OAEP Ballot Encryption & Structured Payload | 4 | **PASSED** |
| `tests/test_signatures.py` | Module 3: RSA-PSS Signatures, Tamper Detection & Forgery Halt | 4 | **PASSED** |
| `tests/test_duplicate_voting.py` | Module 3: Anti-Double Voting, One-Time Tokens & DB Constraints | 3 | **PASSED** |
| `tests/test_counting.py` | Module 4: Post-Closure Decryption, Tallying & Authority Signature | 4 | **PASSED** |
| `tests/test_audit.py` | Module 5: SHA-256 Hash Chain Integrity & Receipt Verification | 4 | **PASSED** |
| `tests/test_security.py` | Cross-Cutting: RBAC Permissions, CSRF Protection & Password Hashing | 3 | **PASSED** |
| **TOTAL** | **Complete System Cryptographic, Security & Functional Verification** | **56** | **ALL PASSED (100%)** |

---

## 12. Capstone Demonstration Walkthrough

1. **Electoral Roll Management & CSV Batch Upload:**
   - Sign in as `admin` / `Admin@Secure2026!`.
   - Open `/admin/voters`.
   - Click "Sample CSV Template" to download `eligible_voters_template.csv`.
   - Click "Upload CSV / Excel Roll" and upload a CSV file with voter records to observe real-time row-by-row validation, error reporting, and duplicate prevention.
   - Test the Search bar with `VOTER001` or `Alice`, filter by status (e.g. `DEACTIVATED`), and toggle voter eligibility using the Activate/Deactivate buttons.

2. **Voter Registration & 2FA Identity Verification:**
   - Log out and navigate to `/register`.
   - Enter pre-approved citizen details for `VOTER016`:
     - Full Name: `Penelope Cruz`
     - Voter ID: `VOTER016`
     - DOB: `2001-05-17`
     - Email: `voter016@university.edu`
     - Phone: `+1555000016`
     - Password: `Password@Secure2026!`
   - Submit registration: Notice that registration status is set to `PENDING VERIFICATION`.
   - Enter the displayed verification OTP code: Notice that 2048-bit RSA key pair is generated, voting token is issued, and status transitions to `VERIFIED`.

3. **Ineligibility & Deactivation Rejection Test:**
   - Attempt to register with unlisted ID `HACKER999`: Observed rejection: *"Voter ID 'HACKER999' was not found in the official electoral eligibility roll."*
   - Attempt to register with deactivated ID `VOTER019` (`Samuel Fisher`): Observed rejection: *"Voter eligibility for 'VOTER019' is deactivated: Eligibility suspended pending administrative address verification."*
   - Attempt to register with mismatched name or DOB: Observed rejection: *"Submitted legal name does not match the official electoral roll record."*

4. **Access Ballot & Cast Encrypted Vote:**
   - Sign in with `VOTER006` / `Voter@Secure2026!`.
   - Navigate to `/voter/dashboard` -> Click "Access Ballot", select a candidate, enter password to authorize signature, and submit.

5. **Inspect Official Ballot Receipt:**
   - View official cryptographic receipt with Ballot UUID and 64-character SHA-256 hash. Click "Copy Hash" or "Verify in Public Audit Chain".

6. **Public Audit & Receipt Verification:**
   - Open `/verify-receipt`, paste the receipt hash, and click "Verify Hash" to observe cryptographic proof of inclusion in the immutable SHA-256 hash chain without disclosing candidate preference.

7. **Closing & Tallying:**
   - Sign in as `admin`, open `/admin/elections/1`, transition status to `CLOSED`, proceed to `/admin/counting/1`, click "Decrypt & Tally Votes", inspect results, and click "Publish Certified Results".

8. **Public Results & Audit Certification:**
   - Navigate to `/results` to view interactive Chart.js bar and turnout charts with Authority digital signature attestation, or view/print the official certified report at `/admin/report/1`.

9. **Live Tamper Detection Demonstration:**
   - Open `/admin/audit`, click "Simulate Tamper Test", and observe the red alert identifying the exact tampered block. Click "Verify Entire Chain" to restore and confirm 100% untampered integrity.
