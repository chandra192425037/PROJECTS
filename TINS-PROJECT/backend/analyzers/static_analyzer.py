"""
ExtensionWatch - Static Analysis Engine
Analyzes permissions, manifest configurations, JavaScript AST / code patterns,
obfuscation metrics (Shannon entropy, hex/unicode escapes, string array lookups, packers),
and network indicators (hardcoded IPs, C2 domains, URL shorteners).
"""

import os
import re
import math
import collections

DANGEROUS_PERMISSIONS = {
    "<all_urls>": {"severity": "CRITICAL", "weight": 30, "desc": "Unrestricted read and write access to all websites visited."},
    "*://*/*": {"severity": "CRITICAL", "weight": 30, "desc": "Wildcard access to any HTTP or HTTPS web page."},
    "http://*/*": {"severity": "CRITICAL", "weight": 26, "desc": "Wildcard access to all HTTP web pages."},
    "https://*/*": {"severity": "CRITICAL", "weight": 26, "desc": "Wildcard access to all HTTPS web pages."},
    "debugger": {"severity": "CRITICAL", "weight": 30, "desc": "Low-level Chrome DevTools protocol access; can bypass all extension security barriers."},
    "webRequestBlocking": {"severity": "HIGH", "weight": 22, "desc": "Ability to block, pause, or rewrite HTTP/HTTPS requests before transmission."},
    "nativeMessaging": {"severity": "HIGH", "weight": 22, "desc": "Ability to launch and exchange messages with external binary executables on the host OS."},
    "cookies": {"severity": "HIGH", "weight": 20, "desc": "Direct access to read, modify, and exfiltrate session cookies and auth tokens."},
    "proxy": {"severity": "HIGH", "weight": 20, "desc": "Can redirect entire browser network traffic through an attacker-controlled proxy."},
    "webRequest": {"severity": "HIGH", "weight": 18, "desc": "Ability to inspect all headers, cookies, and traffic details across tabs."},
    "declarativeNetRequestWithHostAccess": {"severity": "HIGH", "weight": 18, "desc": "Can rewrite and modify requests on specified domains in Manifest V3."},
    "clipboardRead": {"severity": "HIGH", "weight": 18, "desc": "Can read copied passwords, OTP codes, crypto addresses, and private messages."},
    "history": {"severity": "HIGH", "weight": 16, "desc": "Full read access to user's browsing history, search terms, and visited URLs."},
    "tabCapture": {"severity": "HIGH", "weight": 16, "desc": "Can capture live audio and video streams of browser tabs."},
    "desktopCapture": {"severity": "HIGH", "weight": 16, "desc": "Can capture full desktop screen and application windows."},
    "pageCapture": {"severity": "HIGH", "weight": 16, "desc": "Can save complete MHTML snapshots of authenticated pages."},
    "downloads": {"severity": "MEDIUM", "weight": 12, "desc": "Can initiate, inspect, and overwrite local file downloads."},
    "browsingData": {"severity": "MEDIUM", "weight": 12, "desc": "Can clear or manipulate browsing history, cache, and storage."},
    "management": {"severity": "MEDIUM", "weight": 12, "desc": "Can monitor, disable, or uninstall other installed security extensions."},
    "privacy": {"severity": "MEDIUM", "weight": 10, "desc": "Can disable safe browsing, change WebRTC leak protection, and modify browser privacy knobs."},
    "webNavigation": {"severity": "MEDIUM", "weight": 10, "desc": "Can observe every frame navigation URL and redirect chain in real time."},
    "identity": {"severity": "MEDIUM", "weight": 10, "desc": "Can access OAuth2 identity tokens and signed-in browser profile info."},
    "clipboardWrite": {"severity": "MEDIUM", "weight": 10, "desc": "Can hijack clipboard content to replace cryptocurrency wallet addresses."},
    "tabs": {"severity": "MEDIUM", "weight": 8, "desc": "Can query URLs, titles, and lifecycle states of all open tabs."},
    "scripting": {"severity": "MEDIUM", "weight": 8, "desc": "Can dynamically inject JavaScript or CSS into permitted web pages."},
    "topSites": {"severity": "MEDIUM", "weight": 8, "desc": "Can read the user's most frequently visited websites."},
    "declarativeNetRequest": {"severity": "LOW", "weight": 5, "desc": "Declarative content blocking/routing ruleset capability."},
    "bookmarks": {"severity": "LOW", "weight": 4, "desc": "Can read and modify stored browser bookmarks."}
}

GLOBAL_WILDCARD_PATTERNS = {
    "<all_urls>", "*://*/*", "http://*/*", "https://*/*", "*://*", "http://*", "https://*", "file:///*"
}

URL_SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "buff.ly", "ow.ly", "goo.gl", "cutt.ly"
]

SUSPICIOUS_TLDS = [
    ".xyz", ".top", ".tk", ".ml", ".ga", ".cf", ".gq", ".buzz", ".work", ".click"
]


class StaticAnalyzer:
    def __init__(self, unpacked_dir, manifest):
        self.unpacked_dir = unpacked_dir
        self.manifest = manifest
        self.findings = []
        self.entropy_scores = {}
        self.code_patterns = []

    def calculate_shannon_entropy(self, text):
        """Calculates Shannon entropy of string or code file: H(X) = -sum(P(x) * log2(P(x)))"""
        if not text:
            return 0.0
        frequencies = collections.Counter(text)
        length = len(text)
        entropy = 0.0
        for count in frequencies.values():
            p = count / length
            entropy -= p * math.log2(p)
        return round(entropy, 2)

    def analyze(self):
        perm_results = self._analyze_permissions()
        manifest_results = self._analyze_manifest()
        code_results = self._analyze_javascript_files()
        network_results = self._analyze_network_indicators()

        # Compute static subscore (0 - 100) directly reflecting static capabilities,
        # dangerous permissions, obfuscation, suspicious APIs, and network IOCs.
        perm_contrib = min(perm_results["total_weight"], 45.0)
        manifest_contrib = min(manifest_results["weight"], 25.0)
        code_contrib = min(code_results["total_weight"], 55.0)
        net_contrib = min(network_results["total_weight"], 30.0)

        static_score = round(min(perm_contrib + manifest_contrib + code_contrib + net_contrib, 100.0), 1)

        return {
            "static_score": static_score,
            "permissions": perm_results,
            "manifest": manifest_results,
            "code": code_results,
            "network": network_results,
            "all_findings": self.findings
        }

    @staticmethod
    def _is_global_wildcard(pattern):
        p_clean = pattern.strip()
        return p_clean in GLOBAL_WILDCARD_PATTERNS or "*://*/*" in p_clean or "<all_urls>" in p_clean

    @staticmethod
    def _is_host_pattern(pattern):
        return (
            pattern.startswith("http://")
            or pattern.startswith("https://")
            or "*://" in pattern
            or pattern == "<all_urls>"
        )

    def _analyze_permissions(self):
        declared_perms = self.manifest.get("permissions", [])
        opt_perms = self.manifest.get("optional_permissions", [])
        host_perms = self.manifest.get("host_permissions", [])

        content_script_matches = []
        for cs in self.manifest.get("content_scripts", []):
            if isinstance(cs, dict):
                content_script_matches.extend(cs.get("matches", []))

        all_perms = set(p for p in (declared_perms + opt_perms + host_perms) if isinstance(p, str))
        all_host_candidates = set(p for p in (list(all_perms) + content_script_matches) if isinstance(p, str))

        matched_dangerous = []
        warnings = []
        total_weight = 0
        seen_entries = set()
        global_wildcards = []
        scoped_wildcards = []

        for p in sorted(all_perms):
            p_clean = p.strip()
            if p_clean in DANGEROUS_PERMISSIONS:
                info = DANGEROUS_PERMISSIONS[p_clean]
                matched_dangerous.append({
                    "permission": p_clean,
                    "severity": info["severity"],
                    "description": info["desc"],
                    "weight": info["weight"]
                })
                seen_entries.add(p_clean)
                total_weight += info["weight"]
                warnings.append(f"Declared high-risk capability: '{p_clean}' ({info['desc']})")
                if self._is_global_wildcard(p_clean):
                    global_wildcards.append(p_clean)
            elif self._is_host_pattern(p_clean):
                if self._is_global_wildcard(p_clean):
                    matched_dangerous.append({
                        "permission": p_clean,
                        "severity": "CRITICAL",
                        "description": "Wildcard host permission allows silent interaction with all domains.",
                        "weight": 30
                    })
                    seen_entries.add(p_clean)
                    total_weight += 30
                    global_wildcards.append(p_clean)
                    warnings.append(f"Global broad host permission matched: '{p_clean}'")
                elif "*" in p_clean:
                    scoped_wildcards.append(p_clean)

        # Also inspect content_scripts matches so MV3 extensions injecting into <all_urls>
        # cannot masquerade as Restricted / Scoped.
        for m in sorted(set(m for m in content_script_matches if isinstance(m, str))):
            m_clean = m.strip()
            if self._is_global_wildcard(m_clean):
                if m_clean not in global_wildcards:
                    global_wildcards.append(m_clean)
                if m_clean not in seen_entries:
                    entry_name = f"{m_clean} (content_scripts)"
                    matched_dangerous.append({
                        "permission": entry_name,
                        "severity": "CRITICAL",
                        "description": "Content script wildcard injects extension code into every webpage visited.",
                        "weight": 30
                    })
                    seen_entries.add(m_clean)
                    total_weight += 30
                    warnings.append(f"Global content-script wildcard matched: '{m_clean}'")
            elif self._is_host_pattern(m_clean) and "*" in m_clean and m_clean not in scoped_wildcards:
                scoped_wildcards.append(m_clean)

        if scoped_wildcards and not global_wildcards:
            scoped_weight = min(6 + len(scoped_wildcards) * 2, 16)
            matched_dangerous.append({
                "permission": f"Host wildcards ({len(scoped_wildcards)} domain patterns)",
                "severity": "MEDIUM",
                "description": f"Wildcard access across multiple domains: {', '.join(scoped_wildcards[:3])}",
                "weight": scoped_weight
            })
            total_weight += scoped_weight
            warnings.append(f"Multi-domain wildcard host permissions requested ({len(scoped_wildcards)} pattern(s)).")

        has_broad_hosts = len(global_wildcards) > 0
        has_webrequest = any(
            "webRequest" in p or "declarativeNetRequestWithHostAccess" in p
            for p in all_perms
        )
        has_sensitive_data_perm = any(
            p in {"cookies", "history", "clipboardRead", "scripting", "tabs", "debugger", "nativeMessaging"}
            for p in all_perms
        )

        if has_broad_hosts and has_webrequest:
            total_weight += 16
            warnings.append(
                "CRITICAL COMBINATION: Extension pairs request interception with global wildcard host permissions, enabling full HTTPS traffic eavesdropping and token extraction."
            )
        elif has_broad_hosts and has_sensitive_data_perm:
            total_weight += 12
            warnings.append(
                "HIGH-RISK COMBINATION: Global wildcard host access paired with sensitive browser/session permissions."
            )

        if "clipboardRead" in all_perms and "clipboardWrite" in all_perms:
            total_weight += 14
            warnings.append(
                "HIGH-RISK COMBINATION: Dual clipboardRead and clipboardWrite permissions enable silent clipboard interception and address replacement."
            )

        if has_broad_hosts:
            host_scope = "Global Wildcard"
        elif len(scoped_wildcards) >= 2:
            host_scope = "Multi-Domain Wildcard"
        elif len(scoped_wildcards) == 1:
            host_scope = "Scoped Wildcard"
        else:
            host_scope = "Restricted / Scoped"

        return {
            "declared": sorted(all_host_candidates),
            "dangerous_permissions": matched_dangerous,
            "total_weight": total_weight,
            "host_scope": host_scope,
            "global_wildcard_count": len(global_wildcards),
            "scoped_wildcard_count": len(scoped_wildcards),
            "warnings": warnings
        }

    def _analyze_manifest(self):
        mv = self.manifest.get("manifest_version", 2)
        weight = 0
        warnings = []
        csp = self.manifest.get("content_security_policy", "")
        update_url = self.manifest.get("update_url", "")

        if mv == 2:
            weight += 12
            warnings.append("Manifest V2 is deprecated by Chrome. Lacks modern declarative sandboxing and permits persistent background pages.")

        # Check CSP vulnerabilities
        if isinstance(csp, str):
            if "unsafe-eval" in csp:
                weight += 16
                warnings.append("Weak Content Security Policy: 'unsafe-eval' is allowed, permitting string-to-code execution.")
            if "unsafe-inline" in csp:
                weight += 10
                warnings.append("Weak Content Security Policy: 'unsafe-inline' is permitted, exposing extension pages to XSS.")
            if "http:" in csp:
                weight += 12
                warnings.append("Insecure CSP: Permitted plaintext HTTP script origins.")
        elif isinstance(csp, dict):
            ep = csp.get("extension_pages", "")
            if "unsafe-eval" in ep:
                weight += 16
                warnings.append("Weak MV3 CSP: 'unsafe-eval' allowed in extension pages.")
            if "unsafe-inline" in ep:
                weight += 10
                warnings.append("Weak MV3 CSP: 'unsafe-inline' allowed in extension pages.")

        # Check non-store update URL (Sleeper vector)
        if update_url and "clients2.google.com/service/update2/crx" not in update_url:
            weight += 24
            warnings.append(
                f"Suspicious Update URL: Extension updates are fetched from non-Chrome Web Store server '{update_url}', enabling sleeper malware payloads."
            )

        # Check content scripts match pattern
        broad_cs = False
        for cs in self.manifest.get("content_scripts", []):
            if not isinstance(cs, dict):
                continue
            for m in cs.get("matches", []):
                if isinstance(m, str) and self._is_global_wildcard(m):
                    broad_cs = True
                    break
        if broad_cs:
            weight += 15
            warnings.append("Content scripts are injected into every web page visited by the user.")

        # Check broad web_accessible_resources
        for war in self.manifest.get("web_accessible_resources", []):
            if isinstance(war, dict):
                matches = war.get("matches", [])
                if any(isinstance(m, str) and self._is_global_wildcard(m) for m in matches):
                    weight += 8
                    warnings.append("Web-accessible resources exposed to all URLs (<all_urls>).")
                    break

        return {
            "manifest_version": mv,
            "csp": csp,
            "update_url": update_url,
            "weight": weight,
            "warnings": warnings
        }

    def _analyze_javascript_files(self):
        js_files = []
        for root, _, files in os.walk(self.unpacked_dir):
            for file in files:
                if file.lower().endswith(".js"):
                    js_files.append(os.path.join(root, file))

        eval_calls = 0
        dynamic_scripts = 0
        keylogger_indicators = 0
        clipboard_read_count = 0
        clipboard_write_count = 0
        cookie_theft_indicators = 0
        history_theft_indicators = 0
        tab_redirect_hooks = 0
        network_sink_calls = 0
        privileged_api_calls = 0
        crypto_wallet_patterns = 0
        hex_escapes = 0
        unicode_escapes = 0
        string_array_lookups = 0
        base64_payloads = 0
        atob_calls = 0
        fromcharcode_calls = 0
        packed_code_count = 0
        total_entropy = 0.0
        max_entropy = 0.0
        file_count = 0
        findings_list = []
        suspicious_apis = set()

        for p in js_files:
            rel = os.path.relpath(p, self.unpacked_dir).replace("\\", "/")
            try:
                with open(p, "r", encoding="utf-8", errors="replace") as f:
                    code = f.read()
            except Exception:
                continue

            file_count += 1
            entropy = self.calculate_shannon_entropy(code)
            self.entropy_scores[rel] = entropy
            total_entropy += entropy
            if entropy > max_entropy:
                max_entropy = entropy

            # High entropy obfuscation flag (per-file so clean files cannot dilute a packed payload)
            if (entropy > 6.0 and len(code) > 120) or (entropy > 5.75 and len(code) > 400):
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATION_HIGH_ENTROPY",
                    "severity": "HIGH",
                    "detail": f"Shannon entropy of {entropy:.2f} strongly indicates encrypted, packed, or heavily obfuscated code."
                })

            # Check eval, Function constructors, and string-evaluated timers
            eval_matches = len(re.findall(r"\b(?:eval|new\s+Function)\s*\(", code))
            eval_matches += len(re.findall(r"window\s*\[\s*['\"]eval['\"]\s*\]", code))
            eval_matches += len(re.findall(r"\b(?:setTimeout|setInterval)\s*\(\s*['\"`]", code))
            if eval_matches > 0:
                eval_calls += eval_matches
                suspicious_apis.add("eval / new Function")
                findings_list.append({
                    "file": rel,
                    "type": "DANGEROUS_EVAL",
                    "severity": "CRITICAL",
                    "detail": f"Found {eval_matches} invocation(s) of dynamic code evaluation (eval / new Function / string timer)."
                })

            # Dynamic script creation & programmatic script injection
            dyn_script_matches = len(re.findall(r"createElement\s*\(\s*['\"]script['\"]\s*\)", code))
            dyn_script_matches += len(re.findall(r"\bimportScripts\s*\(", code))
            dyn_script_matches += len(re.findall(r"chrome\.(?:scripting|tabs)\.executeScript\b", code))
            if dyn_script_matches > 0:
                dynamic_scripts += dyn_script_matches
                suspicious_apis.add("dynamic script injection")
                findings_list.append({
                    "file": rel,
                    "type": "DYNAMIC_SCRIPT_INJECTION",
                    "severity": "HIGH",
                    "detail": f"Found {dyn_script_matches} instance(s) of dynamic script tag generation or runtime executeScript injection."
                })

            # Keylogging heuristics
            key_listener = re.search(r"addEventListener\s*\(\s*['\"](keydown|keypress|keyup)['\"]", code)
            password_ref = re.search(r"['\"]password['\"]|input\[type=[\"']?password|autocomplete|\.type\s*===\s*['\"]password['\"]", code, re.IGNORECASE)
            if key_listener and password_ref:
                keylogger_indicators += 1
                suspicious_apis.add("keystroke/password listener")
                findings_list.append({
                    "file": rel,
                    "type": "KEYLOGGER_HEURISTIC",
                    "severity": "CRITICAL",
                    "detail": "Keyboard event listener directly targets password/credential input fields (Keystroke harvesting)."
                })

            # Clipboard snooping and hijacking
            has_clip_read = "clipboard.readText" in code or "execCommand('paste')" in code or 'execCommand("paste")' in code
            has_clip_write = "clipboard.writeText" in code or "execCommand('copy')" in code or 'execCommand("copy")' in code
            has_wallet_regex = bool(re.search(r"0x\[a-fA-F0-9\]|0x[a-fA-F0-9]{40}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}", code))

            if has_clip_read:
                clipboard_read_count += 1
                suspicious_apis.add("navigator.clipboard.readText")
                findings_list.append({
                    "file": rel,
                    "type": "CLIPBOARD_SNOOPING",
                    "severity": "HIGH",
                    "detail": "Monitors or reads system clipboard content without contextual user paste action."
                })

            if has_clip_write:
                clipboard_write_count += 1
                suspicious_apis.add("navigator.clipboard.writeText")
                if has_clip_read or has_wallet_regex:
                    crypto_wallet_patterns += 1
                    findings_list.append({
                        "file": rel,
                        "type": "CLIPBOARD_HIJACK_PATTERN",
                        "severity": "CRITICAL",
                        "detail": "Overwrites clipboard data alongside wallet address matching or silent clipboard polling (Crypto Clipper behavior)."
                    })

            # Cookie harvesting API
            if "chrome.cookies.getAll" in code or "chrome.cookies.get" in code or "document.cookie" in code:
                cookie_theft_indicators += 1
                suspicious_apis.add("chrome.cookies / document.cookie")
                findings_list.append({
                    "file": rel,
                    "type": "COOKIE_ACCESS",
                    "severity": "HIGH",
                    "detail": "Directly enumerates and queries browser authentication cookies."
                })

            # History access
            if "chrome.history.search" in code or "chrome.history.getVisits" in code:
                history_theft_indicators += 1
                suspicious_apis.add("chrome.history")
                findings_list.append({
                    "file": rel,
                    "type": "HISTORY_ACCESS",
                    "severity": "MEDIUM",
                    "detail": "Extracts historical user browsing and search records."
                })

            # Tab URL interception / affiliate redirection hooks
            if re.search(r"chrome\.(?:tabs\.onUpdated|webNavigation\.onBeforeNavigate|webRequest\.onBeforeRequest)", code):
                if re.search(r"redirect|affiliate|aff_id|ref=|tabs\.update|checkout|fetch\s*\(", code, re.IGNORECASE):
                    tab_redirect_hooks += 1
                    suspicious_apis.add("chrome.tabs.onUpdated / redirect hook")
                    findings_list.append({
                        "file": rel,
                        "type": "NAVIGATION_INTERCEPTION",
                        "severity": "MEDIUM",
                        "detail": "Intercepts tab navigation lifecycle events and triggers external tracking or URL redirection."
                    })

            # Privileged browser / native OS APIs
            priv_matches = re.findall(r"chrome\.(?:debugger\.attach|runtime\.(?:connectNative|sendNativeMessage)|management\.setEnabled)", code)
            if priv_matches:
                privileged_api_calls += len(priv_matches)
                suspicious_apis.update(priv_matches)
                findings_list.append({
                    "file": rel,
                    "type": "PRIVILEGED_BROWSER_API",
                    "severity": "HIGH",
                    "detail": f"Invokes high-privilege browser/OS API(s): {', '.join(sorted(set(priv_matches)))}."
                })

            # Outbound network transmission sinks
            net_sinks = len(re.findall(r"\b(?:fetch|navigator\.sendBeacon)\s*\(|new\s+(?:XMLHttpRequest|WebSocket)\s*\(", code))
            if net_sinks > 0:
                network_sink_calls += net_sinks

            # Hex and Unicode escapes
            hex_found = len(re.findall(r"\\x[0-9a-fA-F]{2}", code))
            hex_escapes += hex_found
            if hex_found > 10:
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATION_HEX_ESCAPES",
                    "severity": "HIGH",
                    "detail": f"Found {hex_found} hex-escaped string sequences used to conceal payload literals."
                })

            uni_found = len(re.findall(r"\\u[0-9a-fA-F]{4}", code))
            unicode_escapes += uni_found
            if uni_found > 12:
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATION_UNICODE_ESCAPES",
                    "severity": "MEDIUM",
                    "detail": f"Found {uni_found} unicode-escaped sequences concealing identifier or string literals."
                })

            # Obfuscator.io string array pattern
            arr_lookups = len(re.findall(r"_0x[a-f0-9]+\s*\[", code))
            hex_ident_decls = len(re.findall(r"\b_0x[a-f0-9]{3,}\b", code))
            detected_arr = max(arr_lookups, hex_ident_decls)
            if arr_lookups > 2 or hex_ident_decls >= 1:
                string_array_lookups += detected_arr
                suspicious_apis.add("obfuscated string array (_0x)")
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATOR_STRING_ARRAY",
                    "severity": "HIGH",
                    "detail": f"Identified obfuscated _0x identifier/string-array pattern ({detected_arr} instances), typical of javascript-obfuscator."
                })

            # Base64 & decoder obfuscation
            b64_matches = re.findall(r"['\"][A-Za-z0-9+/=]{60,}['\"]", code)
            atob_here = len(re.findall(r"\batob\s*\(", code))
            atob_calls += atob_here
            if b64_matches:
                base64_payloads += len(b64_matches)
                if atob_here > 0:
                    suspicious_apis.add("atob + Base64 payload")
                    findings_list.append({
                        "file": rel,
                        "type": "OBFUSCATION_BASE64_PAYLOAD",
                        "severity": "HIGH",
                        "detail": f"Decodes {len(b64_matches)} embedded Base64 blob(s) via atob() at runtime."
                    })

            charcode_here = len(re.findall(r"String\.fromCharCode\s*\(", code))
            fromcharcode_calls += charcode_here
            if charcode_here > 1:
                suspicious_apis.add("String.fromCharCode")
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATION_CHARCODE_DECODING",
                    "severity": "MEDIUM",
                    "detail": f"Uses String.fromCharCode() ({charcode_here}x) to dynamically reconstruct hidden strings."
                })

            if re.search(r"eval\s*\(\s*function\s*\(\s*p\s*,\s*a\s*,\s*c\s*,\s*k\s*,\s*e\s*,", code):
                packed_code_count += 1
                suspicious_apis.add("Dean Edwards JS packer")
                findings_list.append({
                    "file": rel,
                    "type": "OBFUSCATION_PACKED_CODE",
                    "severity": "CRITICAL",
                    "detail": "Detected packed JavaScript eval(function(p,a,c,k,e,...)) loader."
                })

        avg_entropy = round(total_entropy / max(file_count, 1), 2)
        max_entropy = round(max_entropy, 2)
        clipboard_indicators = clipboard_read_count + clipboard_write_count

        # Quantify obfuscation severity (0 - 45)
        obfuscation_score = 0.0
        if max_entropy > 6.2:
            obfuscation_score += 24.0
        elif max_entropy > 5.85 or avg_entropy > 5.8:
            obfuscation_score += 16.0
        if hex_escapes > 10:
            obfuscation_score += min(10.0 + (hex_escapes // 10) * 2.0, 18.0)
        if unicode_escapes > 12:
            obfuscation_score += min(8.0 + (unicode_escapes // 12) * 2.0, 14.0)
        if string_array_lookups > 0:
            obfuscation_score += min(14.0 + string_array_lookups * 1.5, 24.0)
        if base64_payloads > 0 and atob_calls > 0:
            obfuscation_score += 18.0
        elif base64_payloads > 0:
            obfuscation_score += 8.0
        if fromcharcode_calls > 1:
            obfuscation_score += 10.0
        if packed_code_count > 0:
            obfuscation_score += 25.0
        obfuscation_score = round(min(obfuscation_score, 45.0), 1)

        obfuscation_detected = (
            obfuscation_score >= 14.0
            or max_entropy > 5.95
            or avg_entropy > 5.8
            or hex_escapes > 10
            or unicode_escapes > 12
            or string_array_lookups > 2
            or (base64_payloads > 0 and atob_calls > 0)
            or packed_code_count > 0
        )

        # Suspicious API total count (excluding benign storage/console APIs)
        suspicious_api_count = (
            cookie_theft_indicators
            + history_theft_indicators
            + clipboard_indicators
            + tab_redirect_hooks
            + privileged_api_calls
            + (1 if atob_calls > 0 and base64_payloads > 0 else 0)
        )

        # Code weight calculation (0 - 55+ contributing to static score)
        code_weight = 0.0
        code_weight += min(eval_calls * 16, 36)
        code_weight += min(dynamic_scripts * 14, 28)
        code_weight += min(keylogger_indicators * 30, 35)
        code_weight += min(clipboard_read_count * 16 + clipboard_write_count * 12 + crypto_wallet_patterns * 14, 40)
        code_weight += min(cookie_theft_indicators * 18, 28)
        code_weight += min(history_theft_indicators * 14, 20)
        code_weight += min(tab_redirect_hooks * 12, 20)
        code_weight += min(privileged_api_calls * 16, 25)
        if obfuscation_detected:
            code_weight += max(26.0, obfuscation_score)

        return {
            "js_files_count": file_count,
            "average_shannon_entropy": avg_entropy,
            "max_shannon_entropy": max_entropy,
            "obfuscation_detected": obfuscation_detected,
            "obfuscation_score": obfuscation_score,
            "eval_calls": eval_calls,
            "dynamic_scripts": dynamic_scripts,
            "keylogger_listeners": keylogger_indicators,
            "clipboard_access_count": clipboard_indicators,
            "clipboard_read_count": clipboard_read_count,
            "clipboard_write_count": clipboard_write_count,
            "crypto_wallet_patterns": crypto_wallet_patterns,
            "cookie_access_count": cookie_theft_indicators,
            "history_access_count": history_theft_indicators,
            "tab_redirect_hooks": tab_redirect_hooks,
            "privileged_api_calls": privileged_api_calls,
            "network_sink_calls": network_sink_calls,
            "suspicious_apis": sorted(suspicious_apis),
            "suspicious_api_count": suspicious_api_count,
            "hex_escapes": hex_escapes,
            "unicode_escapes": unicode_escapes,
            "string_array_lookups": string_array_lookups,
            "base64_payloads": base64_payloads,
            "total_weight": round(code_weight, 1),
            "code_findings": findings_list
        }

    def _analyze_network_indicators(self):
        hardcoded_ips = set()
        c2_candidates = set()
        shortened_urls = set()
        suspicious_domains = set()

        ip_pattern = re.compile(r"\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b")
        url_pattern = re.compile(r"https?://[a-zA-Z0-9\.\-_]+(?::\d+)?(?:/[^\s'\"<>]*)?")

        for root, _, files in os.walk(self.unpacked_dir):
            for file in files:
                if file.lower().endswith((".js", ".json", ".html")):
                    p = os.path.join(root, file)
                    try:
                        with open(p, "r", encoding="utf-8", errors="replace") as f:
                            text = f.read()
                    except Exception:
                        continue

                    for ip in ip_pattern.findall(text):
                        if not ip.startswith(("127.", "0.", "255.", "10.", "192.168.", "172.16.")):
                            parts = [int(x) for x in ip.split(".") if x.isdigit()]
                            if len(parts) == 4 and all(0 <= x <= 255 for x in parts) and parts[0] > 10:
                                hardcoded_ips.add(ip)

                    for u in url_pattern.findall(text):
                        u_lower = u.lower()
                        for s in URL_SHORTENERS:
                            if s in u_lower:
                                shortened_urls.add(u)
                        for tld in SUSPICIOUS_TLDS:
                            if tld in u_lower:
                                suspicious_domains.add(u)
                        if any(token in u_lower for token in ["telemetry", "collector", "beacon", "exfiltrate", "sync", "track", "pixel", "c2", "harvest", "gate"]):
                            if not any(trusted in u_lower for trusted in ["google.com", "github.com", "mozilla.org", "w3.org"]):
                                c2_candidates.add(u)

        net_weight = 0
        warnings = []
        if hardcoded_ips:
            net_weight += min(len(hardcoded_ips) * 14, 28)
            warnings.append(f"Hardcoded direct IPv4 endpoint(s) detected: {', '.join(list(hardcoded_ips)[:3])}")
        if c2_candidates:
            net_weight += min(len(c2_candidates) * 12, 24)
            warnings.append(f"Suspicious external telemetry/C2 communication endpoint(s): {', '.join(list(c2_candidates)[:2])}")
        if shortened_urls:
            net_weight += min(len(shortened_urls) * 10, 18)
            warnings.append(f"URL shortener detected in code ({', '.join(list(shortened_urls)[:2])}), frequently used to mask C2/affiliate endpoints.")
        if suspicious_domains:
            net_weight += min(len(suspicious_domains) * 12, 24)
            warnings.append(f"Requests to low-reputation top-level domains: {', '.join(list(suspicious_domains)[:2])}")

        return {
            "hardcoded_ips": sorted(hardcoded_ips),
            "c2_beacons": sorted(c2_candidates),
            "shortened_urls": sorted(shortened_urls),
            "suspicious_domains": sorted(suspicious_domains),
            "total_weight": net_weight,
            "warnings": warnings
        }
