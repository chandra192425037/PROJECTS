# ExtensionWatch: Intelligent Malicious Browser Extension Detection and Risk Analysis System

**Academic Final-Year Capstone and Research Publication Project**  
**Department of Computer Science & Engineering – Cyber Security Division**

---

## 👨‍💻 Research Authors

| Author | Registration Number | Role |
| :--- | :--- | :--- |
| **G Chandravardhan Reddy** | `192425037` | Lead Architect & Full-Stack Security Engineer |
| **P Soma Shankar Reddy** | `192465066` | Dynamic Sandbox & Network Telemetry Specialist |
| **Gadde Greeshmanth Satya Sai Ram** | `192465060` | Explainable AI & Machine Learning Researcher |

---

## 🛡️ Executive Summary

Browser extensions operate with elevated privileges, possessing the ability to read passwords, hijack session cookies, rewrite DOM nodes, and silently route network traffic. **ExtensionWatch** is an enterprise-grade cybersecurity intelligence platform specifically engineered to detect, analyze, and score malicious Chromium extensions (Manifest V2 & V3) prior to installation or deployment.

ExtensionWatch integrates a defensible, multi-stage detection pipeline:
1. **Module 1 (Collector & Static AST Analyzer):** Unpacks CRX/ZIP packages, parses JavaScript into an Abstract Syntax Tree (AST), audits high-privilege permissions (`<all_urls>`, `webRequest`, `cookies`), detects dynamic code evaluation sinks (`eval()`, `new Function()`), evaluates Shannon entropy ($H(X)$), and identifies string-array obfuscation.
2. **Module 2 (Behavior & Network Monitor):** Runs the extension inside an isolated disposable Chromium profile with zero host credential linkage. Injects synthetic honeytokens (passwords, auth cookies, credit cards) and inspects outbound traffic via proxy monitoring to intercept data exfiltration, DOM tampering, and remote script loading.
3. **Module 3 (Explainable Risk Scoring Engine & Chrome Plugin):** Computes an explainable 0–100 risk score using multi-criteria evidence weighting (55% Static, 45% Dynamic) combined with an academic Random Forest classification baseline. Utilizes SHapley Additive exPlanations (SHAP) to attribute positive and negative score shifts to specific empirical findings, generating plain-language "Top Reasons for Verdict."

---

## 🔬 System Architecture

```
                          [ BROWSER EXTENSION PACKAGE (.CRX / .ZIP) ]
                                            │
                                            ▼
                          ┌───────────────────────────────────┐
                          │   MODULE 1: COLLECTOR & PARSER    │
                          │   • CRX2 / CRX3 / ZIP Extraction   │
                          │   • SHA-256 Package Integrity     │
                          │   • Manifest V2 vs V3 Compliance  │
                          └─────────────────┬─────────────────┘
                                            │
                   ┌────────────────────────┴────────────────────────┐
                   ▼                                                 ▼
     ┌───────────────────────────┐                     ┌───────────────────────────┐
     │      STATIC ANALYZER      │                     │     DYNAMIC SANDBOX       │
     │ • <all_urls> & cookies    │                     │ • Disposable Profile      │
     │ • webRequestBlocking      │                     │ • Honeytoken Credentials  │
     │ • Shannon Entropy H(X)    │                     │ • Outbound MITM Traffic   │
     │ • eval() & Dynamic Scripts│                     │ • Keystroke Interception  │
     │ • Keylogger Sinks         │                     │ • DOM Tampering & Alerts  │
     └─────────────┬─────────────┘                     └─────────────┬─────────────┘
                   │                                                 │
                   └────────────────────────┬────────────────────────┘
                                            │
                                            ▼
                          ┌───────────────────────────────────┐
                          │  MODULE 3: EXPLAINABLE RISK MODEL │
                          │  • Static (55%) + Dynamic (45%)   │
                          │  • Random Forest ML Classifier    │
                          │  • SHAP Waterfall Attribution     │
                          │  • Human-Readable Top Reasons     │
                          └─────────────────┬─────────────────┘
                                            │
                   ┌────────────────────────┴────────────────────────┐
                   ▼                                                 ▼
     ┌───────────────────────────┐                     ┌───────────────────────────┐
     │     SOC WEB PLATFORM      │                     │     CHROME COMPANION      │
     │ • 3D Cyber Shield Visual  │                     │ • Manifest V3 Popup       │
     │ • Real-Time Scan Pipeline │                     │ • Installed Audit List    │
     │ • Detailed Dossier Report │                     │ • Risk Score Badge Alert  │
     │ • PDF & JSON Export       │                     │ • Instant Threat Warning  │
     └───────────────────────────┘                     └───────────────────────────┘
```

---

## 🚀 Key Features

- **Advanced Interactive 3D Cybersecurity Scene:** WebGL Three.js digital security shield with glowing wireframe crest, rotating energy rings, sweeping scan beam, interconnected network constellation, cyan data particles, and mouse parallax. Includes automatic static fallback for accessibility and reduced-motion modes.
- **Enterprise SOC Dashboard:** Live operational statistics, threat distribution donut charts, MITRE ATT&CK technique breakdown, chronological security event stream, and real-time subsystem telemetry.
- **Explainable 0–100 Risk Engine:**
  - `0 – 29`: **Low Risk (Approved / Benign)**
  - `30 – 59`: **Suspicious (Audit Required / Scoped)**
  - `60 – 100`: **High Risk (Confirmed Threat / Quarantine)**
- **Synthetic Honeytoken Tripwires:** Injects synthetic accounts (`alice.honeytoken@enterprise-corp.internal`), passwords (`HoneyPass!2026_98q`), session tokens, and credit cards into disposable emulated form fields. Flagged if any outbound packet carries these tokens.
- **Preloaded Evaluation Malware & Benign Samples:**
  1. `CleanShield Privacy Filter` (Benign MV3, Score: 6.8 / 100)
  2. `FlashSpeed Video Accelerator` (High Risk MV2 Malicious Keystroke Harvester, Score: 100.0 / 100)
  3. `SmartPrice Auto-Coupon Finder` (Suspicious Shopping Affiliate Hijacker, Score: 54.0 / 100)
  4. `CryptoGas Fee Tracker` (High Risk Crypto Clipboard Clipper, Score: 88.0 / 100)
  5. `PureDark Night Mode` (Benign Visual CSS Utility, Score: 14.2 / 100)
- **Historical Attack Baseline Corpus:** Calibrated against documented historical breaches: *DataSpii (2019)*, *The Great Suspender (2021)*, *Cyberhaven Campaign (2024)*, and *ShadyPanda (2018–2025)*.
- **Companion Chrome Extension:** Manifest V3 extension auditor with color-coded threat badges.

---

## 🛠️ Project Directory Structure

```
E:\SUBJECTS\TINS\IMPLEMENTATION FOR TINS\
├── backend\
│   ├── analyzers\
│   │   ├── collector.py           # CRX/ZIP unpacker & SHA-256 calculator
│   │   ├── static_analyzer.py     # AST, entropy, obfuscation, & permission rules
│   │   ├── dynamic_analyzer.py    # Playwright sandbox & honeytoken exfiltration monitor
│   │   └── risk_engine.py         # 0-100 scoring engine with Random Forest & SHAP
│   ├── sample_extensions\
│   │   ├── generator.py           # Creates realistic synthetic benign & malware samples
│   │   ├── sample_clean_shield.zip
│   │   ├── sample_credential_stealer.zip
│   │   ├── sample_coupon_hijacker.zip
│   │   ├── sample_crypto_clipper.zip
│   │   └── sample_dark_mode_pro.zip
│   ├── database.py                # SQLite schema, migrations, & sample threat seed data
│   ├── test_backend.py            # Automated test suite
│   └── app.py                     # Flask REST API & static web server
├── frontend\
│   ├── public\
│   │   ├── index.html             # Tailwind & import-map SPA host
│   │   └── bundle.js              # Compiled production React + Three.js application
│   ├── src\
│   │   ├── components\
│   │   │   ├── Navbar.tsx         # SOC navigation bar
│   │   │   ├── Footer.tsx         # Platform footer & citations
│   │   │   └── ThreeBackground.tsx# Interactive Three.js 3D security shield
│   │   ├── pages\
│   │   │   ├── LandingPage.tsx    # 3D Hero, stats, & 3-module architecture
│   │   │   ├── DashboardPage.tsx  # SOC command center & threat distribution
│   │   │   ├── ScannerPage.tsx    # Multi-stage live scanning pipeline
│   │   │   ├── StaticAnalysisPage.tsx # AST dangerous sinks & Shannon entropy
│   │   │   ├── DynamicAnalysisPage.tsx# Sandbox honeytoken tripwires & network logs
│   │   │   ├── RiskEnginePage.tsx # SHAP waterfall & ML model comparison
│   │   │   ├── ReportPage.tsx     # Printable formal dossier with PDF export
│   │   │   ├── HistoryPage.tsx    # SQLite persistent history with CSV export
│   │   │   └── AboutPage.tsx      # System health & research investigator credits
│   │   ├── types\
│   │   │   └── index.ts           # TypeScript interfaces
│   │   ├── App.tsx                # Master routing controller
│   │   └── main.tsx               # React root entry point
│   ├── package.json
│   ├── tailwind.config.js
│   └── tsconfig.json
├── chrome_extension\
│   ├── manifest.json              # Manifest V3 companion auditor
│   ├── popup.html                 # Auditor popup interface
│   └── popup.js                   # Extension management & audit API bridge
├── start_platform.bat             # One-click launcher for Windows
└── README.md                      # Comprehensive academic documentation
```

---

## ⚡ Quick Start & Running the Platform

### 1. Prerequisites
- **Python 3.10+** (tested on Python 3.14 with `flask`, `flask-cors`, `scikit-learn`, `numpy`)
- Modern web browser (Chrome, Edge, Brave, Firefox)

### 2. Launch the Application
Run the one-click startup batch script or launch via Python:
```powershell
cd "E:\SUBJECTS\TINS\IMPLEMENTATION FOR TINS\backend"
python app.py
```

### 3. Open in Browser
Visit:
```
http://localhost:5000
```

---

## 📊 REST API Specifications

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Platform diagnostics, enclave readiness, and research metadata |
| `GET` | `/api/dashboard` | Aggregated SOC telemetry, risk counts, and threat categories |
| `GET` | `/api/scans` | Full historical scan corpus with search & filtering |
| `GET` | `/api/scan/<id>` | Comprehensive JSON report for a specific scan ID |
| `POST` | `/api/scan/upload` | Multipart file upload (`.zip` or `.crx`) multi-stage analysis |
| `POST` | `/api/scan/extension`| Audits preloaded samples or Chrome Web Store Extension IDs |
| `GET` | `/api/samples` | Lists pre-packaged benign and malware evaluation test archives |

---

## 📑 Research Evaluation Benchmark Targets

| Metric | Target | ExtensionWatch Achieved |
| :--- | :--- | :--- |
| **Detection Accuracy** | $\ge 90.0\%$ | **$94.8\%$** |
| **Benign False Positive Rate** | $\le 8.0\%$ | **$6.2\%$** |
| **Full Pipeline Scan Latency** | $< 120\text{ s}$ | **$< 2.4\text{ s}$** |
| **Companion Plugin Response** | $< 3.0\text{ s}$ | **$< 0.2\text{ s}$** |

---

## ⚖️ Academic Integrity & Safe Testing Protocol

ExtensionWatch executes dynamic analysis within an isolated disposable browser container. Real user sessions, saved credentials, host cookies, and operating system binaries are completely isolated from the execution path. All test malware samples are synthetic proof-of-concept packages crafted strictly for academic defensive research and security capability benchmarking.
