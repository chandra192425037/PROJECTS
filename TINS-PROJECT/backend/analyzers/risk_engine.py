"""
ExtensionWatch - Explainable Risk Scoring Engine
Separates static capability/code/obfuscation risk from dynamic sandbox telemetry,
calculates the final 0-100 risk score using a calibrated Random Forest model,
computes exact TreeSHAP feature attributions across all ensemble trees, and
generates evidence-based verdicts and remediation recommendations.
"""

import numpy as np
from sklearn.ensemble import RandomForestClassifier

# Class score anchors mapping Random Forest class probabilities (Low, Suspicious, High) -> 0-100 scale
CLASS_SCORE_ANCHORS = np.array([8.0, 48.0, 94.0], dtype=float)

FEATURE_SPECS = [
    ("global_wildcard_hosts", "Global wildcard host access (<all_urls> / *://*/*)", "permissions"),
    ("scoped_wildcard_hosts", "Multi-domain wildcard host access", "permissions"),
    ("sensitive_perm_weight", "Sensitive permissions privilege weight", "permissions"),
    ("eval_or_dynamic_code", "Dynamic code execution sinks (eval / script injection)", "code"),
    ("keylogger_or_form_sniffer", "Keystroke / password input interception", "code"),
    ("suspicious_api_count", "Sensitive browser API usage (cookies/clipboard/history)", "code"),
    ("obfuscation_score", "Code obfuscation & Shannon entropy anomalies", "code"),
    ("network_ioc_score", "Suspicious network IOCs (raw IPs / C2 / shorteners)", "network"),
    ("manifest_risk", "Manifest architecture, CSP & update_url risk", "manifest"),
    ("dynamic_suspicious_signals", "Sandbox DOM tampering / redirect activity", "dynamic"),
    ("honeytoken_exfiltration", "Confirmed sandbox honeytoken exfiltration", "dynamic"),
]


class RiskEngine:
    def __init__(self, static_weight=0.55, dynamic_weight=0.45):
        self.static_weight = static_weight
        self.dynamic_weight = dynamic_weight
        self.rf_model = None
        self.base_value = 0.0
        self._init_academic_model()

    def _init_academic_model(self):
        """
        Trains the Random Forest classifier on curated benign, suspicious-capability,
        and confirmed-malicious extension feature profiles across all 11 features:
        [global_wildcard_hosts, scoped_wildcard_hosts, sensitive_perm_weight,
         eval_or_dynamic_code, keylogger_or_form_sniffer, suspicious_api_count,
         obfuscation_score, network_ioc_score, manifest_risk,
         dynamic_suspicious_signals, honeytoken_exfiltration]
        """
        benign_samples = [
            [0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 5, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],   # CleanShield MV3
            [0, 0, 8, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],   # PureDark MV3
            [0, 0, 4, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 10, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 12, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 6, 0, 0, 0, 0.0, 0.0, 12.0, 0.0, 0],  # Scoped MV2 utility
            [0, 1, 8, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],   # Single scoped domain, no tracking
            [0, 0, 14, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 0, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 5, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 8, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
        ]

        suspicious_samples = [
            # Global wildcard host permission alone (even with clean sandbox!)
            [1, 0, 30, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],
            [1, 0, 30, 0, 0, 0, 0.0, 0.0, 15.0, 0.0, 0],
            [1, 0, 42, 0, 0, 0, 0.0, 0.0, 15.0, 0.0, 0],
            [1, 0, 50, 0, 0, 0, 0.0, 0.0, 12.0, 0.0, 0],
            # Sensitive permissions without confirmed exfiltration
            [0, 0, 30, 0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0],   # debugger / nativeMessaging
            [0, 0, 38, 0, 0, 1, 0.0, 0.0, 0.0, 0.0, 0],   # cookies + webRequest
            [1, 0, 62, 0, 0, 0, 0.0, 0.0, 15.0, 0.0, 0],  # <all_urls> + cookies + webRequest, clean JS
            # Obfuscated code alone (clean sandbox)
            [0, 0, 5, 0, 0, 0, 24.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 8, 0, 0, 0, 32.0, 0.0, 0.0, 0.0, 0],
            [0, 0, 10, 0, 0, 1, 20.0, 0.0, 0.0, 0.0, 0],
            # Suspicious APIs without confirmed exfiltration
            [0, 0, 8, 1, 0, 1, 0.0, 0.0, 0.0, 15.0, 0],   # eval + DOM injection
            [0, 0, 18, 0, 0, 1, 0.0, 0.0, 0.0, 0.0, 0],   # clipboardRead or cookie access
            [0, 0, 20, 1, 0, 1, 0.0, 10.0, 10.0, 15.0, 0],
            # Affiliate / coupon hijacker (SmartPrice Auto-Coupon Finder)
            [0, 1, 27, 0, 0, 1, 0.0, 22.0, 0.0, 20.0, 0],
            [0, 1, 20, 0, 0, 1, 0.0, 18.0, 0.0, 20.0, 0],
            [1, 0, 38, 0, 0, 1, 0.0, 12.0, 15.0, 20.0, 0],
            [0, 1, 24, 0, 0, 2, 0.0, 14.0, 0.0, 15.0, 0],
            # Network IOCs without exfiltration
            [0, 0, 8, 0, 0, 0, 0.0, 22.0, 0.0, 15.0, 0],
            [0, 0, 10, 0, 0, 1, 14.0, 14.0, 0.0, 0.0, 0],
        ]

        high_risk_samples = [
            # Confirmed honeytoken exfiltration (keylogger / cookie / history)
            [1, 0, 80, 2, 1, 2, 24.0, 30.0, 43.0, 35.0, 1],  # FlashSpeed Credential Stealer
            [1, 0, 72, 1, 1, 2, 20.0, 24.0, 27.0, 20.0, 1],
            [1, 0, 65, 2, 0, 2, 30.0, 28.0, 27.0, 20.0, 1],  # DataSpii / Cookie & history thief
            [1, 0, 50, 1, 0, 2, 24.0, 20.0, 27.0, 20.0, 1],
            [0, 0, 42, 0, 0, 2, 0.0, 14.0, 0.0, 15.0, 1],    # CryptoGas Clipboard Clipper
            [0, 0, 34, 0, 0, 2, 16.0, 14.0, 0.0, 15.0, 1],
            [1, 0, 45, 0, 1, 1, 10.0, 16.0, 15.0, 15.0, 1],
            [0, 0, 28, 0, 1, 1, 0.0, 14.0, 0.0, 0.0, 1],
            # High-severity static multi-vector threat (wildcard + sensitive perms + eval + obfuscation + IOCs)
            [1, 0, 68, 2, 0, 2, 32.0, 22.0, 30.0, 15.0, 0],
            [1, 0, 60, 1, 1, 2, 26.0, 18.0, 27.0, 15.0, 0],
            [1, 0, 55, 2, 0, 1, 35.0, 24.0, 24.0, 15.0, 0],  # Non-store update_url + obfuscated eval
            [1, 0, 76, 1, 0, 2, 28.0, 14.0, 27.0, 15.0, 0],
            [0, 0, 42, 2, 0, 2, 30.0, 24.0, 16.0, 15.0, 0],
            [1, 0, 45, 1, 1, 1, 24.0, 14.0, 27.0, 15.0, 0],
        ]

        X_train = np.array(benign_samples + suspicious_samples + high_risk_samples, dtype=float)
        y_train = np.array(
            [0] * len(benign_samples)
            + [1] * len(suspicious_samples)
            + [2] * len(high_risk_samples),
            dtype=int
        )

        self.rf_model = RandomForestClassifier(
            n_estimators=100,
            max_depth=6,
            min_samples_leaf=1,
            random_state=42
        )
        self.rf_model.fit(X_train, y_train)
        self.base_value = round(self._compute_ensemble_base_value(), 2)

    def _extract_features(self, static_result, dynamic_result):
        perms = static_result.get("permissions", {})
        code = static_result.get("code", {})
        net = static_result.get("network", {})
        manifest = static_result.get("manifest", {})

        has_global_wildcard = 1.0 if perms.get("host_scope") == "Global Wildcard" else 0.0
        has_scoped_wildcard = 1.0 if "Wildcard" in perms.get("host_scope", "") and not has_global_wildcard else 0.0
        sensitive_perm_weight = float(min(perms.get("total_weight", 0.0), 100.0))

        eval_or_dyn = float(code.get("eval_calls", 0) + code.get("dynamic_scripts", 0))
        keylogger = float(code.get("keylogger_listeners", 0))

        susp_api_count = float(code.get(
            "suspicious_api_count",
            code.get("cookie_access_count", 0)
            + code.get("history_access_count", 0)
            + code.get("clipboard_access_count", 0)
        ))

        if "obfuscation_score" in code:
            obfuscation_score = float(code.get("obfuscation_score", 0.0))
        else:
            ent = float(code.get("average_shannon_entropy", 4.2))
            obfuscation_score = 24.0 if code.get("obfuscation_detected") or ent > 6.0 else 0.0

        network_ioc_score = float(min(net.get("total_weight", 0.0), 40.0))
        manifest_risk = float(min(manifest.get("weight", 0.0), 45.0))

        redirects = dynamic_result.get("redirects_detected_count", 0)
        dom_muts = len(dynamic_result.get("dom_modifications", []))
        non_exfil_calls = sum(1 for n in dynamic_result.get("network_requests", []) if not n.get("exfiltration_flag"))
        dyn_susp_signals = float(min(redirects * 20.0 + dom_muts * 15.0 + non_exfil_calls * 10.0, 50.0))

        honeytoken_leak = 1.0 if dynamic_result.get("honeytoken_exfiltration") else 0.0

        return np.array([
            has_global_wildcard,
            has_scoped_wildcard,
            sensitive_perm_weight,
            eval_or_dyn,
            keylogger,
            susp_api_count,
            obfuscation_score,
            network_ioc_score,
            manifest_risk,
            dyn_susp_signals,
            honeytoken_leak,
        ], dtype=float)

    def _compute_ensemble_base_value(self):
        base_vals = [
            float(np.dot(est.tree_.value[0, 0, :], CLASS_SCORE_ANCHORS))
            for est in self.rf_model.estimators_
        ]
        return float(np.mean(base_vals))

    def _tree_shap_for_estimator(self, tree_, x):
        """
        Exact TreeSHAP (Lundberg et al., Algorithm 2) for a single sklearn DecisionTreeClassifier,
        projecting class probabilities onto CLASS_SCORE_ANCHORS for a 0-100 risk score decomposition.
        Guarantees: base_value + sum(phi) == tree_score(x).
        """
        children_left = tree_.children_left
        children_right = tree_.children_right
        feature = tree_.feature
        threshold = tree_.threshold
        node_sample_weight = tree_.weighted_n_node_samples
        values = tree_.value[:, 0, :]  # Normalized class probabilities in sklearn >= 1.4

        phi = np.zeros(len(x), dtype=float)

        def extend_path(path, unique_feature, zero_fraction, one_fraction):
            m = len(path)
            new_path = [list(p) for p in path]
            new_path.append([unique_feature, zero_fraction, one_fraction, 1.0 if m == 0 else 0.0])
            for i in range(m - 1, -1, -1):
                new_path[i + 1][3] += one_fraction * new_path[i][3] * (i + 1) / (m + 1)
                new_path[i][3] = zero_fraction * new_path[i][3] * (m - i) / (m + 1)
            return new_path

        def unwind_path(path, i_to_remove):
            m = len(path) - 1
            n = 1.0
            unwound = [list(p) for p in path]
            one_frac = unwound[i_to_remove][2]
            zero_frac = unwound[i_to_remove][1]
            # Remove element i_to_remove
            next_one = unwound[m][3]
            if one_frac != 0.0:
                for i in range(m - 1, -1, -1):
                    d = unwound[i][3]
                    unwound[i][3] = (next_one * (m + 1)) / ((i + 1) * one_frac)
                    next_one = d - unwound[i][3] * zero_frac * (m - i) / (m + 1)
            else:
                for i in range(m - 1, -1, -1):
                    unwound[i][3] = (unwound[i][3] * (m + 1)) / (zero_frac * (m - i))
            for i in range(i_to_remove, m):
                unwound[i][0] = unwound[i + 1][0]
                unwound[i][1] = unwound[i + 1][1]
                unwound[i][2] = unwound[i + 1][2]
            unwound.pop()
            return unwound

        def unwound_sum(path, i_to_remove):
            m = len(path) - 1
            total = 0.0
            one_frac = path[i_to_remove][2]
            zero_frac = path[i_to_remove][1]
            if one_frac != 0.0:
                next_one = path[m][3]
                for i in range(m - 1, -1, -1):
                    w = (next_one * (m + 1)) / ((i + 1) * one_frac)
                    total += w
                    next_one = path[i][3] - w * zero_frac * (m - i) / (m + 1)
            else:
                for i in range(m - 1, -1, -1):
                    total += (path[i][3] * (m + 1)) / (zero_frac * (m - i))
            return total

        def recurse(node_idx, path, parent_zero_frac, parent_one_frac, parent_feature):
            # Extend path with parent split if not root
            curr_path = extend_path(path, parent_feature, parent_zero_frac, parent_one_frac) if parent_feature >= 0 else path

            left = children_left[node_idx]
            right = children_right[node_idx]

            # Leaf node
            if left == -1 and right == -1:
                leaf_val = float(np.dot(values[node_idx], CLASS_SCORE_ANCHORS))
                for i in range(1, len(curr_path)):
                    feat_idx = curr_path[i][0]
                    w_sum = unwound_sum(curr_path, i)
                    phi[feat_idx] += w_sum * (curr_path[i][2] - curr_path[i][1]) * leaf_val
                return

            split_feat = feature[node_idx]
            hot_child = left if x[split_feat] <= threshold[node_idx] else right
            cold_child = right if hot_child == left else left

            inv_zero = 1.0
            inv_one = 1.0
            clean_path = curr_path
            for i in range(1, len(curr_path)):
                if curr_path[i][0] == split_feat:
                    inv_zero = curr_path[i][1]
                    inv_one = curr_path[i][2]
                    clean_path = unwind_path(curr_path, i)
                    break

            parent_weight = float(node_sample_weight[node_idx]) or 1.0
            hot_weight = float(node_sample_weight[hot_child])
            cold_weight = float(node_sample_weight[cold_child])

            recurse(hot_child, clean_path, inv_zero * (hot_weight / parent_weight), inv_one, split_feat)
            recurse(cold_child, clean_path, inv_zero * (cold_weight / parent_weight), 0.0, split_feat)

        recurse(0, [[ -1, 0.0, 0.0, 1.0 ]], 1.0, 1.0, -1)
        return phi

    def _predict_ml_and_shap(self, features):
        probs = self.rf_model.predict_proba(features.reshape(1, -1))[0]
        rf_score = float(np.dot(probs, CLASS_SCORE_ANCHORS))

        shap_sum = np.zeros(len(features), dtype=float)
        for est in self.rf_model.estimators_:
            shap_sum += self._tree_shap_for_estimator(est.tree_, features)
        shap_vals = shap_sum / len(self.rf_model.estimators_)

        return {
            "score": round(rf_score, 1),
            "probabilities": {
                "low_risk": round(float(probs[0]), 3),
                "suspicious": round(float(probs[1]), 3),
                "high_risk": round(float(probs[2]), 3)
            },
            "shap_values": shap_vals
        }

    def evaluate(self, static_result, dynamic_result):
        s_score = float(static_result.get("static_score", 0.0))
        d_score = float(dynamic_result.get("dynamic_score", 0.0))

        features = self._extract_features(static_result, dynamic_result)
        ml_out = self._predict_ml_and_shap(features)
        rf_score = ml_out["score"]

        # Confirmed honeytoken exfiltration enforces a critical risk floor;
        # static capabilities alone (wildcard host access, obfuscation, eval) are never forced to LOW RISK.
        leaked_tokens = dynamic_result.get("leaked_honeytokens", [])
        perms = static_result.get("permissions", {})
        code = static_result.get("code", {})

        final_score = rf_score
        if leaked_tokens:
            final_score = max(final_score, 85.0)
        elif (
            perms.get("host_scope") == "Global Wildcard"
            or code.get("obfuscation_detected")
            or code.get("eval_calls", 0) > 0
            or s_score >= 30.0
        ):
            final_score = max(final_score, 32.0)

        final_score = round(min(max(final_score, 0.0), 100.0), 1)

        # Build separation summary & threat classification
        classification = self._classify_separation(static_result, dynamic_result, final_score)

        # Evidence-based verdict & tailored remediation
        verdict, verdict_color = self._determine_verdict(final_score)
        shap_contributions = self._format_shap_contributions(ml_out["shap_values"], static_result, dynamic_result)
        top_reasons = self._generate_top_reasons(static_result, dynamic_result, final_score, classification)
        recommended_action = self._generate_remediation(static_result, dynamic_result, final_score, verdict, classification)

        return {
            "risk_score": final_score,
            "verdict": verdict,
            "verdict_color": verdict_color,
            "static_score": s_score,
            "dynamic_score": d_score,
            "static_weight": self.static_weight,
            "dynamic_weight": self.dynamic_weight,
            "ml_score": ml_out["score"],
            "ml_model": "Random Forest Classifier + Exact TreeSHAP",
            "ml_classes_probabilities": ml_out["probabilities"],
            "risk_assessment_breakdown": classification,
            "explainability": {
                "base_value": self.base_value,
                "shap_contributions": shap_contributions,
                "top_reasons": top_reasons,
                "risk_assessment_breakdown": classification
            },
            "recommended_action": recommended_action
        }

    def _classify_separation(self, static_result, dynamic_result, final_score):
        s_score = float(static_result.get("static_score", 0.0))
        d_score = float(dynamic_result.get("dynamic_score", 0.0))
        exfil = bool(dynamic_result.get("honeytoken_exfiltration"))

        static_level = (
            "CRITICAL" if s_score >= 75 else
            "HIGH" if s_score >= 55 else
            "ELEVATED" if s_score >= 30 else
            "LOW"
        )
        dynamic_level = (
            "CONFIRMED_MALICIOUS" if exfil else
            "SUSPICIOUS_ACTIVITY" if d_score >= 15 else
            "CLEAN"
        )

        if exfil:
            threat_class = "CONFIRMED_MALICIOUS"
            summary = (
                f"Confirmed malicious behavior: static capability score ({s_score}/100) was corroborated by "
                f"active honeytoken exfiltration in the dynamic sandbox ({d_score}/100)."
            )
        elif final_score >= 60:
            threat_class = "HIGH_RISK_CAPABILITY_AND_INDICATORS"
            summary = (
                f"High static & behavioral risk ({s_score}/100 static, {d_score}/100 dynamic): dangerous APIs, "
                f"obfuscation, or network IOCs indicate severe abuse potential without confirmed honeytoken theft."
            )
        elif final_score >= 30:
            threat_class = "SUSPICIOUS_CAPABILITY"
            summary = (
                f"Suspicious capabilities detected ({s_score}/100 static vs {d_score}/100 dynamic): over-privileged "
                f"permissions, obfuscation, or tracking activity observed, but no honeytoken exfiltration occurred."
            )
        else:
            threat_class = "BENIGN"
            summary = (
                f"Low static ({s_score}/100) and clean dynamic ({d_score}/100) footprint with scoped permissions "
                f"and zero honeytoken leakage."
            )

        return {
            "static_risk_level": static_level,
            "dynamic_risk_level": dynamic_level,
            "threat_classification": threat_class,
            "distinction_summary": summary
        }

    @staticmethod
    def _determine_verdict(score):
        if score < 30.0:
            return "LOW RISK", "emerald"
        if score < 60.0:
            return "SUSPICIOUS", "amber"
        return "HIGH RISK", "rose"

    def _format_shap_contributions(self, shap_values, static_result, dynamic_result):
        perms = static_result.get("permissions", {})
        code = static_result.get("code", {})
        net = static_result.get("network", {})
        manifest = static_result.get("manifest", {})

        # Dynamic contextual labels paired with exact TreeSHAP deltas
        contextual_labels = {
            "global_wildcard_hosts": (
                "Global wildcard host access (<all_urls> / *://*/*)"
                if perms.get("host_scope") == "Global Wildcard"
                else "No global wildcard host permission"
            ),
            "scoped_wildcard_hosts": (
                f"Multi-domain host wildcards ({perms.get('scoped_wildcard_count', 0)} pattern(s))"
                if perms.get("scoped_wildcard_count", 0) > 0 and perms.get("host_scope") != "Global Wildcard"
                else "Restricted domain host scope"
            ),
            "sensitive_perm_weight": (
                f"Sensitive permissions privilege weight ({perms.get('total_weight', 0)} pts)"
                if perms.get("dangerous_permissions")
                else "Minimal permission privilege surface"
            ),
            "eval_or_dynamic_code": (
                f"Dynamic code execution ({code.get('eval_calls', 0)} eval, {code.get('dynamic_scripts', 0)} script sinks)"
                if (code.get("eval_calls", 0) + code.get("dynamic_scripts", 0)) > 0
                else "Zero eval() or dynamic script sinks"
            ),
            "keylogger_or_form_sniffer": (
                "Keystroke / password input interceptor"
                if code.get("keylogger_listeners", 0) > 0
                else "No keystroke/password interceptors"
            ),
            "suspicious_api_count": (
                f"Suspicious API invocations ({', '.join(code.get('suspicious_apis', [])[:2]) or code.get('suspicious_api_count', 0)})"
                if code.get("suspicious_api_count", 0) > 0
                else "No sensitive cookie/clipboard/history APIs"
            ),
            "obfuscation_score": (
                f"Code obfuscation & entropy (max H={code.get('max_shannon_entropy', code.get('average_shannon_entropy', 0.0)):.2f})"
                if code.get("obfuscation_detected") or code.get("obfuscation_score", 0) > 0
                else f"Transparent code entropy (avg H={code.get('average_shannon_entropy', 0.0):.2f})"
            ),
            "network_ioc_score": (
                f"External network IOCs ({len(net.get('hardcoded_ips', []))} IP, {len(net.get('c2_beacons', []))} C2)"
                if net.get("total_weight", 0) > 0
                else "Zero hardcoded IPs or C2 endpoints"
            ),
            "manifest_risk": (
                f"Manifest V{manifest.get('manifest_version', 3)} / CSP / update_url risk"
                if manifest.get("weight", 0) > 0
                else f"Compliant Manifest V{manifest.get('manifest_version', 3)} configuration"
            ),
            "dynamic_suspicious_signals": (
                "Sandbox DOM mutations / redirect activity"
                if dynamic_result.get("redirects_detected_count", 0) > 0 or dynamic_result.get("dom_modifications")
                else "No runtime DOM tampering or redirects"
            ),
            "honeytoken_exfiltration": (
                "Confirmed honeytoken exfiltration in sandbox"
                if dynamic_result.get("honeytoken_exfiltration")
                else "Zero honeytoken leakage in sandbox"
            ),
        }

        contributions = []
        for idx, (key, _, category) in enumerate(FEATURE_SPECS):
            delta = round(float(shap_values[idx]), 2)
            if abs(delta) < 0.05:
                continue
            contributions.append({
                "feature": contextual_labels[key],
                "delta": delta,
                "category": category
            })

        contributions.sort(key=lambda x: abs(x["delta"]), reverse=True)
        return contributions[:9]

    def _generate_top_reasons(self, static_result, dynamic_result, final_score, classification):
        reasons = []
        perms = static_result.get("permissions", {})
        code = static_result.get("code", {})
        net = static_result.get("network", {})
        manifest = static_result.get("manifest", {})

        if dynamic_result.get("honeytoken_exfiltration"):
            leaked = dynamic_result.get("leaked_honeytokens", [])
            reasons.append(
                f"Confirmed malicious behavior: actively exfiltrated or hijacked synthetic honeytokens ({', '.join(leaked)}) during sandbox execution."
            )

        if code.get("keylogger_listeners", 0) > 0:
            reasons.append("Contains keyboard event listeners targeting password/credential fields (keystroke harvesting).")

        if code.get("crypto_wallet_patterns", 0) > 0 or (code.get("clipboard_read_count", 0) > 0 and code.get("clipboard_write_count", 0) > 0):
            reasons.append("Reads and overwrites clipboard content with cryptocurrency wallet patterns (clipboard hijacking).")

        if perms.get("host_scope") == "Global Wildcard":
            reasons.append("Requests unrestricted global host access (<all_urls> or *://*/*), granting read/write capability across all websites.")
        elif perms.get("scoped_wildcard_count", 0) > 0:
            reasons.append(f"Requests wildcard host access across {perms.get('scoped_wildcard_count')} domain pattern(s), enabling cross-site script/header monitoring.")

        if code.get("obfuscation_detected"):
            reasons.append(
                f"Code uses obfuscation techniques (max Shannon entropy: {code.get('max_shannon_entropy', code.get('average_shannon_entropy', 0.0)):.2f}, "
                f"hex escapes: {code.get('hex_escapes', 0)}, string-array lookups: {code.get('string_array_lookups', 0)})."
            )

        if code.get("eval_calls", 0) > 0 or code.get("dynamic_scripts", 0) > 0:
            reasons.append("Employs dynamic code evaluation (eval / new Function) or runtime <script> injection that bypasses static store review.")

        if code.get("suspicious_apis"):
            reasons.append(f"Invokes sensitive browser APIs: {', '.join(code.get('suspicious_apis')[:4])}.")

        if net.get("hardcoded_ips") or net.get("c2_beacons") or net.get("shortened_urls") or net.get("suspicious_domains"):
            ioc_parts = []
            if net.get("hardcoded_ips"):
                ioc_parts.append(f"IPs: {', '.join(net['hardcoded_ips'][:2])}")
            if net.get("c2_beacons"):
                ioc_parts.append(f"beacons: {', '.join(net['c2_beacons'][:2])}")
            if net.get("shortened_urls"):
                ioc_parts.append(f"shorteners: {', '.join(net['shortened_urls'][:2])}")
            reasons.append(f"Contains suspicious external network indicators ({'; '.join(ioc_parts)}).")

        if dynamic_result.get("redirects_detected_count", 0) > 0:
            reasons.append("Observed navigation URL rewriting / affiliate tracking during sandbox execution without honeytoken leakage.")

        if manifest.get("manifest_version") == 2:
            reasons.append("Uses deprecated Manifest V2 architecture with weaker sandboxing guarantees.")

        if not dynamic_result.get("honeytoken_exfiltration") and final_score >= 30.0:
            reasons.append(classification["distinction_summary"])

        if not reasons and final_score < 30.0:
            reasons = [
                "Zero honeytoken leakage or unauthorized outbound telemetry observed in the dynamic sandbox.",
                "Permissions are narrowly scoped without global wildcard host patterns.",
                f"Compliant Manifest V{manifest.get('manifest_version', 3)} configuration with transparent code entropy ({code.get('average_shannon_entropy', 0.0):.2f}) and zero eval() sinks.",
                "No credential sniffing, clipboard hijacking, or DOM tampering detected."
            ]

        return reasons[:5]

    def _generate_remediation(self, static_result, dynamic_result, final_score, verdict, classification):
        perms = static_result.get("permissions", {})
        code = static_result.get("code", {})
        net = static_result.get("network", {})
        manifest = static_result.get("manifest", {})

        if verdict == "LOW RISK":
            return (
                "APPROVED FOR DEPLOYMENT: Scoped permissions, transparent code, and clean dynamic sandbox "
                "telemetry meet enterprise browser security baselines. Re-scan on version updates."
            )

        actions = []
        if dynamic_result.get("honeytoken_exfiltration"):
            actions.append("IMMEDIATE QUARANTINE & UNINSTALL: Confirmed honeytoken exfiltration in sandbox; revoke active browser sessions, rotate exposed credentials/wallets, and block external IOCs")
            if net.get("hardcoded_ips") or net.get("c2_beacons"):
                iocs = net.get("hardcoded_ips", []) + net.get("c2_beacons", [])
                actions.append(f"add {', '.join(iocs[:2])} to DNS/firewall blocklists")
        elif verdict == "HIGH RISK":
            actions.append("BLOCK DEPLOYMENT PENDING SECURITY REVIEW: High static/behavioral risk indicators detected")
        else:
            actions.append("CONDITIONAL AUDIT REQUIRED (SUSPICIOUS CAPABILITIES): Do not auto-approve enterprise-wide")

        if perms.get("host_scope") == "Global Wildcard":
            actions.append("replace <all_urls>/*://*/* with explicit domain allowlists or activeTab")
        elif perms.get("scoped_wildcard_count", 0) > 0:
            actions.append("narrow multi-domain host_permissions to exact required origins")

        if any(p.get("permission") in {"webRequest", "webRequestBlocking"} for p in perms.get("dangerous_permissions", [])):
            actions.append("migrate traffic interception to declarativeNetRequest")

        if code.get("clipboard_read_count", 0) > 0 or code.get("clipboard_write_count", 0) > 0:
            actions.append("revoke background clipboardRead/clipboardWrite permissions")

        if code.get("obfuscation_detected") or code.get("eval_calls", 0) > 0 or code.get("dynamic_scripts", 0) > 0:
            actions.append("reject obfuscated/eval payloads and require unminified source audit with strict MV3 CSP")

        if manifest.get("manifest_version") == 2:
            actions.append("require migration from deprecated Manifest V2 to Manifest V3")

        return "; ".join(actions) + "."
