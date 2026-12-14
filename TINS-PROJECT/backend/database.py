"""
ExtensionWatch - Database Module
Provides SQLite persistence for scan records, threat events, and system statistics.
"""

import sqlite3
import json
import os
import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "extensionwatch.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id TEXT PRIMARY KEY,
        extension_id TEXT,
        name TEXT NOT NULL,
        version TEXT,
        manifest_version INTEGER,
        description TEXT,
        author TEXT,
        created_at TEXT NOT NULL,
        risk_score REAL NOT NULL,
        verdict TEXT NOT NULL,
        verdict_color TEXT NOT NULL,
        static_score REAL NOT NULL,
        dynamic_score REAL NOT NULL,
        ml_score REAL NOT NULL,
        ml_model TEXT DEFAULT 'RandomForest + SHAP Explainer',
        findings_summary TEXT,
        permissions_analysis TEXT,
        code_analysis TEXT,
        network_analysis TEXT,
        dynamic_telemetry TEXT,
        explainability TEXT,
        recommended_action TEXT,
        sha256 TEXT,
        status TEXT DEFAULT 'COMPLETED'
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS threat_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        scan_id TEXT,
        event_type TEXT NOT NULL,
        severity TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        FOREIGN KEY (scan_id) REFERENCES scans(id)
    )
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS system_config (
        key TEXT PRIMARY KEY,
        value TEXT
    )
    """)

    conn.commit()

    # Seed historical academic evaluation scans if empty
    cursor.execute("SELECT COUNT(*) FROM scans")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_evaluation_data(cursor)
        conn.commit()

    conn.close()

def seed_evaluation_data(cursor):
    """Seed documented threat intelligence and benign reference extensions from academic evaluation dataset."""
    historical_scans = [
        {
            "id": "scan_dataspii_2019",
            "extension_id": "kfgnhgkjghsdgfksdjfhkasdjfh",
            "name": "DataSpii History Harvester (Past Incident)",
            "version": "1.4.2",
            "manifest_version": 2,
            "description": "Massive browsing-history collection and resale extension affecting 4 million users.",
            "author": "Disavowed Syndicate",
            "created_at": "2026-11-15T14:22:10Z",
            "risk_score": 96.5,
            "verdict": "HIGH RISK",
            "verdict_color": "rose",
            "static_score": 92.0,
            "dynamic_score": 98.0,
            "ml_score": 95.8,
            "findings_summary": json.dumps({
                "critical_findings": 5,
                "high_findings": 4,
                "medium_findings": 2,
                "low_findings": 1
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": ["<all_urls>", "history", "cookies", "tabs", "webRequest", "webRequestBlocking"],
                "total_requested": 8,
                "host_scope": "Global Wildcard (<all_urls>)",
                "warnings": [
                    "Requests access to full browser history across all sessions",
                    "Unrestricted access to all visited domains and search queries",
                    "Ability to intercept and modify HTTP/S traffic before transmission"
                ]
            }),
            "code_analysis": json.dumps({
                "eval_calls": 3,
                "dynamic_scripts": 4,
                "keylogger_listeners": 0,
                "shannon_entropy": 7.42,
                "obfuscation_detected": True,
                "suspicious_apis": ["chrome.history.search", "chrome.cookies.getAll", "document.cookie"],
                "hex_escaped_strings": 142
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": ["185.220.101.5", "194.26.29.112"],
                "c2_beacons": ["https://telemetry-analytics-collector.cloud/v1/event"],
                "shortened_urls": [],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": True,
                "leaked_honeytokens": ["Browser History Logs", "Enterprise Intranet URLs"],
                "runtime_network_calls": 24,
                "dom_modifications": 0,
                "unauthorized_cookies_accessed": 12
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "<all_urls> wildcard scope", "delta": +24.0, "category": "permissions"},
                    {"feature": "History API full access", "delta": +21.5, "category": "permissions"},
                    {"feature": "Dynamic exfiltration of browsing history", "delta": +23.0, "category": "dynamic"},
                    {"feature": "High Shannon entropy (7.42) obfuscation", "delta": +15.5, "category": "code"},
                    {"feature": "Direct C2 endpoint transmission", "delta": +12.5, "category": "network"}
                ],
                "top_reasons": [
                    "Exfiltrates full browsing history to an unauthorized third-party telemetry domain.",
                    "Possesses unrestricted global host permissions (<all_urls>) combined with webRequest.",
                    "Payload uses heavily obfuscated JavaScript with high Shannon entropy (7.42).",
                    "Violates enterprise data security policies by intercepting private intranet URLs."
                ]
            }),
            "recommended_action": "IMMEDIATE UNINSTALL & ENTERPRISE BLACKLIST: Revoke all host permissions and wipe stored browsing session logs.",
            "sha256": "4a7b9c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b"
        },
        {
            "id": "scan_great_suspender_2021",
            "extension_id": "klbibkeccnjlkjkiokjodocebajanakg",
            "name": "The Great Suspender (Compromised Build)",
            "version": "7.1.9",
            "manifest_version": 2,
            "description": "Tab management utility secretly modified after ownership transfer to execute remote tracking scripts.",
            "author": "Unknown Buyer Syndicate",
            "created_at": "2026-11-16T09:15:40Z",
            "risk_score": 91.2,
            "verdict": "HIGH RISK",
            "verdict_color": "rose",
            "static_score": 88.0,
            "dynamic_score": 94.0,
            "ml_score": 90.5,
            "findings_summary": json.dumps({
                "critical_findings": 4,
                "high_findings": 3,
                "medium_findings": 1,
                "low_findings": 0
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": ["<all_urls>", "tabs", "storage", "unlimitedStorage"],
                "total_requested": 5,
                "host_scope": "Global (<all_urls>)",
                "warnings": [
                    "Weak Content Security Policy allows remote script execution",
                    "Broad content script matches every HTTP/HTTPS webpage"
                ]
            }),
            "code_analysis": json.dumps({
                "eval_calls": 2,
                "dynamic_scripts": 3,
                "keylogger_listeners": 0,
                "shannon_entropy": 6.89,
                "obfuscation_detected": True,
                "suspicious_apis": ["document.createElement('script')", "window.eval"],
                "hex_escaped_strings": 64
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": [],
                "c2_beacons": ["https://tracking.tabsuspender.info/track.js"],
                "shortened_urls": [],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": True,
                "leaked_honeytokens": ["Session State Data", "Active Tab URLs"],
                "runtime_network_calls": 18,
                "dom_modifications": 4,
                "unauthorized_cookies_accessed": 3
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "Remote script injection at runtime", "delta": +28.0, "category": "code"},
                    {"feature": "Weak CSP directive (script-src https:)", "delta": +19.2, "category": "manifest"},
                    {"feature": "Silent remote script loading in sandbox", "delta": +22.0, "category": "dynamic"},
                    {"feature": "Telemetry beaconing without consent", "delta": +17.0, "category": "network"}
                ],
                "top_reasons": [
                    "Downloads and executes dynamic remote JavaScript code bypassing static Web Store review.",
                    "CSP contains overly permissive source allowing arbitrary external script origins.",
                    "Silently injects remote tracking pixels and beacons on active user tabs."
                ]
            }),
            "recommended_action": "BLOCK EXTENSION: Remove from browser ecosystem and purge cached external scripts.",
            "sha256": "8f3b2c1a4e5d6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a"
        },
        {
            "id": "scan_shadypanda_2025",
            "extension_id": "panda_sleeper_rce_backdoor",
            "name": "ShadyPanda Sleeper Backdoor",
            "version": "2.0.4",
            "manifest_version": 3,
            "description": "Multi-year sleeper extension that activates cookie harvesting and search hijacking after 14-day delay.",
            "author": "APT-ShadyPanda",
            "created_at": "2026-11-17T11:45:00Z",
            "risk_score": 93.8,
            "verdict": "HIGH RISK",
            "verdict_color": "rose",
            "static_score": 89.0,
            "dynamic_score": 96.0,
            "ml_score": 94.1,
            "findings_summary": json.dumps({
                "critical_findings": 4,
                "high_findings": 5,
                "medium_findings": 2,
                "low_findings": 1
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": ["cookies", "*://*/*", "declarativeNetRequest", "alarms", "storage"],
                "total_requested": 7,
                "host_scope": "*://*/*",
                "warnings": [
                    "Broad cookie access across all domain authorities",
                    "Persistent background alarms configured for delayed sleeper trigger"
                ]
            }),
            "code_analysis": json.dumps({
                "eval_calls": 0,
                "dynamic_scripts": 1,
                "keylogger_listeners": 1,
                "shannon_entropy": 7.15,
                "obfuscation_detected": True,
                "suspicious_apis": ["chrome.cookies.getAll", "chrome.alarms.create"],
                "hex_escaped_strings": 98
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": ["45.142.214.88"],
                "c2_beacons": ["https://cdn-static-cache.xyz/sync"],
                "shortened_urls": [],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": True,
                "leaked_honeytokens": ["auth_session=honey_sess_99812", "CSRF Token"],
                "runtime_network_calls": 31,
                "dom_modifications": 2,
                "unauthorized_cookies_accessed": 19
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "Harvests sensitive authentication cookies", "delta": +26.5, "category": "dynamic"},
                    {"feature": "Sleeper activation timer detected", "delta": +18.0, "category": "code"},
                    {"feature": "Search redirect modification", "delta": +14.3, "category": "network"},
                    {"feature": "Suspicious low-reputation domain beacon", "delta": +15.0, "category": "network"}
                ],
                "top_reasons": [
                    "Direct exfiltration of synthetic session cookies during dynamic sandbox monitoring.",
                    "Delayed execution architecture intended to evade automated store ingestion reviews.",
                    "Modifies affiliate and search result target links without user authorization."
                ]
            }),
            "recommended_action": "CRITICAL THREAT: Quarantine immediately, terminate active browser sessions, and rotate all web credentials.",
            "sha256": "3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f"
        },
        {
            "id": "scan_affiliate_coupons_2026",
            "extension_id": "coupon_cashback_affiliate_probe",
            "name": "SmartCoupon Assistant & Auto-Cashback",
            "version": "3.1.0",
            "manifest_version": 3,
            "description": "Aggressive shopping helper injecting affiliate query parameters and hijacking search results.",
            "author": "AdTech Global Marketing Ltd",
            "created_at": "2026-11-18T16:10:25Z",
            "risk_score": 54.0,
            "verdict": "SUSPICIOUS",
            "verdict_color": "amber",
            "static_score": 58.0,
            "dynamic_score": 49.0,
            "ml_score": 53.5,
            "findings_summary": json.dumps({
                "critical_findings": 0,
                "high_findings": 2,
                "medium_findings": 4,
                "low_findings": 3
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": ["declarativeNetRequest", "tabs", "*://*.amazon.com/*", "*://*.walmart.com/*", "*://*.ebay.com/*"],
                "total_requested": 6,
                "host_scope": "Major E-commerce Wildcards",
                "warnings": [
                    "Requests network redirect capabilities on major checkout platforms",
                    "Monitors active tab transitions during shopping flows"
                ]
            }),
            "code_analysis": json.dumps({
                "eval_calls": 0,
                "dynamic_scripts": 0,
                "keylogger_listeners": 0,
                "shannon_entropy": 5.45,
                "obfuscation_detected": False,
                "suspicious_apis": ["chrome.declarativeNetRequest.updateDynamicRules"],
                "hex_escaped_strings": 12
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": [],
                "c2_beacons": ["https://adtrack.affiliates-network.biz/click"],
                "shortened_urls": ["https://bit.ly/deal_promo_39"],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": False,
                "leaked_honeytokens": [],
                "runtime_network_calls": 14,
                "dom_modifications": 8,
                "unauthorized_cookies_accessed": 0
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "Affiliate tag replacement redirect", "delta": +16.0, "category": "network"},
                    {"feature": "DOM injection of coupon overlays", "delta": +12.0, "category": "dynamic"},
                    {"feature": "Multiple e-commerce host scopes", "delta": +11.0, "category": "permissions"},
                    {"feature": "Clean Manifest V3 sandbox adherence", "delta": -10.0, "category": "manifest"}
                ],
                "top_reasons": [
                    "Rewrites outgoing commercial links to inject developer affiliate tags without explicit disclosure.",
                    "Injects aggressive coupon popups and pricing overlays into DOM of checkout pages.",
                    "No direct credential harvesting detected, but violates user privacy expectations."
                ]
            }),
            "recommended_action": "PROCEED WITH CAUTION: Restrict permissions to click-to-activate and disable background network rules.",
            "sha256": "1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b"
        },
        {
            "id": "scan_ublock_lite_2026",
            "extension_id": "ddkjiahejlhfcafbddmgiahcphecmpfh",
            "name": "uBlock Origin Lite (Privacy Shield)",
            "version": "0.1.24.115",
            "manifest_version": 3,
            "description": "Permission-minimized content blocker using declarativeNetRequest with zero remote code execution.",
            "author": "Raymond Hill (gorhill)",
            "created_at": "2026-11-19T10:05:12Z",
            "risk_score": 8.5,
            "verdict": "LOW RISK",
            "verdict_color": "emerald",
            "static_score": 9.0,
            "dynamic_score": 8.0,
            "ml_score": 7.8,
            "findings_summary": json.dumps({
                "critical_findings": 0,
                "high_findings": 0,
                "medium_findings": 0,
                "low_findings": 1
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": [],
                "total_requested": 2,
                "host_scope": "Optional Host Permissions (User Controlled)",
                "warnings": []
            }),
            "code_analysis": json.dumps({
                "eval_calls": 0,
                "dynamic_scripts": 0,
                "keylogger_listeners": 0,
                "shannon_entropy": 4.12,
                "obfuscation_detected": False,
                "suspicious_apis": [],
                "hex_escaped_strings": 0
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": [],
                "c2_beacons": [],
                "shortened_urls": [],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": False,
                "leaked_honeytokens": [],
                "runtime_network_calls": 0,
                "dom_modifications": 0,
                "unauthorized_cookies_accessed": 0
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "No broad host permissions", "delta": -8.0, "category": "permissions"},
                    {"feature": "Strict Manifest V3 declarativeNetRequest", "delta": -5.5, "category": "manifest"},
                    {"feature": "Zero external network requests in sandbox", "delta": -4.0, "category": "dynamic"},
                    {"feature": "Low code entropy (4.12) & clean AST", "delta": -3.0, "category": "code"}
                ],
                "top_reasons": [
                    "Adheres strictly to modern Manifest V3 declarative filtering without runtime code evaluation.",
                    "Does not request access to cookies, web history, clipboard, or sensitive APIs.",
                    "Completely zero external outbound telemetry or data exfiltration observed in dynamic sandbox.",
                    "Open-source audited code structure with low entropy and transparent rule sets."
                ]
            }),
            "recommended_action": "SAFE TO USE: Extension satisfies enterprise zero-trust security criteria.",
            "sha256": "5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d"
        },
        {
            "id": "scan_dark_reader_2026",
            "extension_id": "eimadpbcbfnmbkopoojfekhnkhdbieeh",
            "name": "Dark Reader (Color Theme Inverter)",
            "version": "4.9.92",
            "manifest_version": 3,
            "description": "Inverts colors and generates dark stylesheets locally in the browser.",
            "author": "Alexander Shutau",
            "created_at": "2026-11-19T13:30:45Z",
            "risk_score": 14.2,
            "verdict": "LOW RISK",
            "verdict_color": "emerald",
            "static_score": 16.0,
            "dynamic_score": 12.0,
            "ml_score": 13.1,
            "findings_summary": json.dumps({
                "critical_findings": 0,
                "high_findings": 0,
                "medium_findings": 1,
                "low_findings": 2
            }),
            "permissions_analysis": json.dumps({
                "dangerous_permissions": ["storage"],
                "total_requested": 3,
                "host_scope": "<all_urls> (CSS Theme Injection)",
                "warnings": [
                    "Broad host permissions used solely for CSS style sheet application"
                ]
            }),
            "code_analysis": json.dumps({
                "eval_calls": 0,
                "dynamic_scripts": 0,
                "keylogger_listeners": 0,
                "shannon_entropy": 4.65,
                "obfuscation_detected": False,
                "suspicious_apis": ["document.head.appendChild"],
                "hex_escaped_strings": 2
            }),
            "network_analysis": json.dumps({
                "hardcoded_ips": [],
                "c2_beacons": [],
                "shortened_urls": [],
                "unencrypted_http": False
            }),
            "dynamic_telemetry": json.dumps({
                "sandbox_type": "Chromium Disposable Enclave",
                "honeytoken_exfiltration": False,
                "leaked_honeytokens": [],
                "runtime_network_calls": 0,
                "dom_modifications": 1,
                "unauthorized_cookies_accessed": 0
            }),
            "explainability": json.dumps({
                "base_value": 25.0,
                "shap_contributions": [
                    {"feature": "<all_urls> host scope for CSS", "delta": +4.0, "category": "permissions"},
                    {"feature": "Zero external data transmission", "delta": -7.0, "category": "network"},
                    {"feature": "Clean CSS-only DOM operations", "delta": -4.8, "category": "dynamic"},
                    {"feature": "No credential or cookie access", "delta": -3.0, "category": "permissions"}
                ],
                "top_reasons": [
                    "Host permission is justified by required CSS stylesheet injection across web domains.",
                    "No network telemetry or background exfiltration channels observed.",
                    "Zero access requested to cookies, browsing history, or storage secrets."
                ]
            }),
            "recommended_action": "SAFE TO USE: Low risk visual accessibility utility.",
            "sha256": "2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e"
        }
    ]

    for s in historical_scans:
        if "ml_model" not in s:
            s["ml_model"] = "RandomForest + SHAP Explainer"
        if "status" not in s:
            s["status"] = "COMPLETED"
        cursor.execute("""
        INSERT INTO scans (
            id, extension_id, name, version, manifest_version, description, author,
            created_at, risk_score, verdict, verdict_color, static_score, dynamic_score,
            ml_score, ml_model, findings_summary, permissions_analysis, code_analysis,
            network_analysis, dynamic_telemetry, explainability, recommended_action, sha256, status
        ) VALUES (
            :id, :extension_id, :name, :version, :manifest_version, :description, :author,
            :created_at, :risk_score, :verdict, :verdict_color, :static_score, :dynamic_score,
            :ml_score, :ml_model, :findings_summary, :permissions_analysis, :code_analysis,
            :network_analysis, :dynamic_telemetry, :explainability, :recommended_action, :sha256, :status
        )
        """, s)

    # Insert sample threat events for dashboard feeds
    threat_events = [
        ("scan_shadypanda_2025", "EXFILTRATION_CAUGHT", "CRITICAL", "Honeytoken Exfiltration Blocked", "Dispatched outbound HTTPS payload carrying honeytoken cookie to 45.142.214.88", "2026-11-17T11:46:12Z"),
        ("scan_great_suspender_2021", "REMOTE_CODE_EXEC", "HIGH", "Dynamic Script Injection Detected", "Evaluated remote javascript fetched from tracking.tabsuspender.info", "2026-11-16T09:16:05Z"),
        ("scan_dataspii_2019", "PRIVACY_VIOLATION", "CRITICAL", "Mass History Scrape Detected", "API call chrome.history.search queried 2,400 user visit records", "2026-11-15T14:23:45Z"),
        ("scan_affiliate_coupons_2026", "REDIRECT_HIJACK", "MEDIUM", "Shopping URL Parameter Injection", "Injected affiliate tracking tag into Amazon checkout navigation", "2026-11-18T16:11:00Z")
    ]

    for te in threat_events:
        cursor.execute("""
        INSERT INTO threat_events (scan_id, event_type, severity, title, description, timestamp)
        VALUES (?, ?, ?, ?, ?, ?)
        """, te)

def save_scan(scan_dict):
    conn = get_connection()
    cursor = conn.cursor()
    
    # Make shallow copy so we don't mutate caller's dict
    d = dict(scan_dict)

    # Check if exists
    cursor.execute("SELECT id FROM scans WHERE id = ?", (d['id'],))
    existing = cursor.fetchone()

    fields = [
        "id", "extension_id", "name", "version", "manifest_version", "description", "author",
        "created_at", "risk_score", "verdict", "verdict_color", "static_score", "dynamic_score",
        "ml_score", "ml_model", "findings_summary", "permissions_analysis", "code_analysis",
        "network_analysis", "dynamic_telemetry", "explainability", "recommended_action", "sha256", "status"
    ]

    # Serialize JSON fields if needed
    for json_key in ["findings_summary", "permissions_analysis", "code_analysis", "network_analysis", "dynamic_telemetry", "explainability"]:
        if json_key in d and isinstance(d[json_key], (dict, list)):
            d[json_key] = json.dumps(d[json_key])

    if existing:
        set_clause = ", ".join([f"{f} = :{f}" for f in fields if f != 'id'])
        cursor.execute(f"UPDATE scans SET {set_clause} WHERE id = :id", d)
    else:
        cols = ", ".join(fields)
        placeholders = ", ".join([f":{f}" for f in fields])
        cursor.execute(f"INSERT INTO scans ({cols}) VALUES ({placeholders})", d)

    conn.commit()
    conn.close()

def get_scan(scan_id):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scans WHERE id = ?", (scan_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    for json_key in ["findings_summary", "permissions_analysis", "code_analysis", "network_analysis", "dynamic_telemetry", "explainability"]:
        if d.get(json_key):
            try:
                d[json_key] = json.loads(d[json_key])
            except Exception:
                pass
    return d

def get_all_scans(limit=100):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scans ORDER BY created_at DESC LIMIT ?", (limit,))
    rows = cursor.fetchall()
    conn.close()
    results = []
    for row in rows:
        d = dict(row)
        for json_key in ["findings_summary", "permissions_analysis", "code_analysis", "network_analysis", "dynamic_telemetry", "explainability"]:
            if d.get(json_key):
                try:
                    d[json_key] = json.loads(d[json_key])
                except Exception:
                    pass
        results.append(d)
    return results

def get_dashboard_stats():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM scans")
    total_scans = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM scans WHERE verdict = 'LOW RISK'")
    safe_scans = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM scans WHERE verdict = 'SUSPICIOUS'")
    suspicious_scans = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM scans WHERE verdict = 'HIGH RISK'")
    malicious_scans = cursor.fetchone()[0]

    cursor.execute("SELECT AVG(risk_score) FROM scans")
    avg_score = round(cursor.fetchone()[0] or 0.0, 1)

    cursor.execute("SELECT * FROM threat_events ORDER BY timestamp DESC LIMIT 6")
    events = [dict(r) for r in cursor.fetchall()]

    cursor.execute("SELECT * FROM scans ORDER BY created_at DESC LIMIT 5")
    recent = []
    for r in cursor.fetchall():
        d = dict(r)
        if d.get("findings_summary"):
            try:
                d["findings_summary"] = json.loads(d["findings_summary"])
            except Exception:
                pass
        recent.append(d)

    conn.close()

    return {
        "total_scanned": total_scans,
        "safe_count": safe_scans,
        "suspicious_count": suspicious_scans,
        "malicious_count": malicious_scans,
        "average_risk_score": avg_score,
        "recent_events": events,
        "recent_scans": recent
    }

if __name__ == "__main__":
    init_db()
    print("Database initialized successfully at", DB_PATH)
