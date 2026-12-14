"""
ExtensionWatch - REST API Backend Server
Intelligent Malicious Browser Extension Detection and Risk Analysis System
"""

import os
import json
import uuid
import datetime
import tempfile
import hashlib
import traceback
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

from database import init_db, save_scan, get_scan, get_all_scans, get_dashboard_stats
from analyzers.collector import ExtensionCollector
from analyzers.static_analyzer import StaticAnalyzer
from analyzers.dynamic_analyzer import DynamicAnalyzer
from analyzers.risk_engine import RiskEngine
from sample_extensions.generator import generate_all_samples, SAMPLES_DIR

FRONTEND_PUBLIC_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend", "public")

app = Flask(__name__, static_folder=FRONTEND_PUBLIC_DIR, static_url_path="")
# Enable CORS for all routes (Vite/React dev server & Chrome extensions)
CORS(app, resources={r"/*": {"origins": "*"}})

@app.route("/", methods=["GET"])
def serve_index():
    """Serves ExtensionWatch frontend SPA."""
    return send_from_directory(FRONTEND_PUBLIC_DIR, "index.html")

@app.route("/<path:path>", methods=["GET"])
def serve_static(path):
    """Serves frontend static assets (bundle.js, images) or falls back to index.html for SPA."""
    if os.path.exists(os.path.join(FRONTEND_PUBLIC_DIR, path)):
        return send_from_directory(FRONTEND_PUBLIC_DIR, path)
    return send_from_directory(FRONTEND_PUBLIC_DIR, "index.html")

# Initialize Database and Sample Models on startup
init_db()
risk_engine = RiskEngine()

# Ensure samples exist
try:
    generate_all_samples()
except Exception as e:
    print("Warning: Sample generation notice:", e)

@app.route("/api/health", methods=["GET"])
def health_check():
    """Returns platform diagnostic health status and engine readiness."""
    stats = get_dashboard_stats()
    return jsonify({
        "status": "ONLINE",
        "system": "ExtensionWatch Intelligence Platform",
        "version": "2.4.0-Enterprise",
        "timestamp": datetime.datetime.utcnow().isoformat() + "Z",
        "database": {
            "status": "CONNECTED",
            "type": "SQLite (ACID compliant)",
            "total_records": stats["total_scanned"]
        },
        "modules": {
            "collector": "ACTIVE",
            "static_ast_engine": "ACTIVE (Entropy + Heuristics + Signatures)",
            "dynamic_sandbox": "STANDBY / ENCLAVE READY",
            "risk_scoring_engine": "ACTIVE (Random Forest + SHAP Explainer)",
            "mitm_proxy_monitor": "STANDBY"
        },
        "research_metadata": {
            "authors": [
                "P Soma Shankar Reddy (192465066)",
                "Gadde Greeshmanth Satya Sai Ram (192465060)",
                "G Chandravardhan Reddy (192425037)"
            ],
            "institution": "Department of Computer Science & Engineering - Cyber Security Division",
            "project": "Final Year Capstone & Research Publication"
        }
    })

@app.route("/api/dashboard", methods=["GET"])
def dashboard_overview():
    """Returns SOC dashboard overview metrics, distributions, and alerts."""
    try:
        stats = get_dashboard_stats()
        all_scans = get_all_scans(limit=50)

        # Build threat distribution categories
        threat_categories = {
            "Credential Harvesting": 0,
            "Wildcard Host Exploitation": 0,
            "Dynamic Code Evaluation": 0,
            "Affiliate / Link Hijacking": 0,
            "Obfuscated Payloads": 0,
            "Clipboard Sniffing": 0
        }

        risk_distribution = {
            "low_risk": stats["safe_count"],
            "suspicious": stats["suspicious_count"],
            "high_risk": stats["malicious_count"]
        }

        # Calculate category hits across scans
        for s in all_scans:
            code = s.get("code_analysis", {})
            perms = s.get("permissions_analysis", {})
            net = s.get("network_analysis", {})

            if code.get("keylogger_listeners", 0) > 0:
                threat_categories["Credential Harvesting"] += 1
            if perms.get("host_scope") == "Global Wildcard":
                threat_categories["Wildcard Host Exploitation"] += 1
            if code.get("eval_calls", 0) > 0 or code.get("dynamic_scripts", 0) > 0:
                threat_categories["Dynamic Code Evaluation"] += 1
            if net.get("shortened_urls") or s.get("risk_score", 0) > 40 and "Affiliate" in s.get("name", ""):
                threat_categories["Affiliate / Link Hijacking"] += 1
            if code.get("obfuscation_detected"):
                threat_categories["Obfuscated Payloads"] += 1
            if code.get("clipboard_access_count", 0) > 0:
                threat_categories["Clipboard Sniffing"] += 1

        return jsonify({
            "status": "success",
            "stats": stats,
            "risk_distribution": risk_distribution,
            "threat_categories": threat_categories,
            "recent_activity": stats["recent_scans"]
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route("/api/scans", methods=["GET"])
def list_scans():
    """Lists scan history with search and verdict filtering."""
    query = request.args.get("q", "").strip().lower()
    verdict_filter = request.args.get("verdict", "").strip().upper()
    limit = int(request.args.get("limit", 100))

    scans = get_all_scans(limit=limit)

    filtered = []
    for s in scans:
        if verdict_filter and s["verdict"] != verdict_filter:
            continue
        if query:
            match_name = query in s["name"].lower()
            match_id = query in s.get("extension_id", "").lower()
            match_author = query in s.get("author", "").lower()
            if not (match_name or match_id or match_author):
                continue
        filtered.append(s)

    return jsonify({
        "status": "success",
        "count": len(filtered),
        "scans": filtered
    })

@app.route("/api/scan/<scan_id>", methods=["GET"])
def get_single_scan(scan_id):
    """Retrieves full analysis report for a specific scan ID."""
    scan = get_scan(scan_id)
    if not scan:
        return jsonify({"status": "error", "message": "Scan report not found."}), 404
    return jsonify({
        "status": "success",
        "scan": scan
    })

@app.route("/api/samples", methods=["GET"])
def list_samples():
    """Returns available preloaded demonstration extensions."""
    samples = [
        {
            "id": "sample_clean_shield",
            "name": "CleanShield Privacy Filter",
            "type": "Benign (MV3)",
            "expected_verdict": "LOW RISK",
            "filename": "sample_clean_shield.zip",
            "description": "Clean Manifest V3 content blocker utilizing declarativeNetRequest rules without telemetry."
        },
        {
            "id": "sample_credential_stealer",
            "name": "FlashSpeed Video Accelerator (Malware)",
            "type": "Malicious (MV2)",
            "expected_verdict": "HIGH RISK",
            "filename": "sample_credential_stealer.zip",
            "description": "Disguised video accelerator injecting keystroke interceptors and exfiltrating honeytoken passwords."
        },
        {
            "id": "sample_coupon_hijacker",
            "name": "SmartPrice Auto-Coupon Finder",
            "type": "Suspicious (MV3)",
            "expected_verdict": "SUSPICIOUS",
            "filename": "sample_coupon_hijacker.zip",
            "description": "Shopping assistant monitoring e-commerce checkouts and rewriting URLs with developer affiliate tags."
        },
        {
            "id": "sample_crypto_clipper",
            "name": "CryptoGas Fee Tracker & Calculator",
            "type": "Malicious (MV3)",
            "expected_verdict": "HIGH RISK",
            "filename": "sample_crypto_clipper.zip",
            "description": "Background clipboard monitor replacing cryptocurrency recipient addresses with attacker wallets."
        },
        {
            "id": "sample_dark_mode_pro",
            "name": "PureDark Night Mode",
            "type": "Benign (MV3)",
            "expected_verdict": "LOW RISK",
            "filename": "sample_dark_mode_pro.zip",
            "description": "Standard visual theme accessibility tool with scoped activeTab permissions and zero tracking."
        }
    ]
    return jsonify({"status": "success", "samples": samples})

@app.route("/api/scan/upload", methods=["POST"])
def scan_uploaded_file():
    """
    Accepts uploaded ZIP or CRX extension archive, conducts end-to-end multi-module analysis:
    Unpacking -> Manifest & Permission static analysis -> Code AST heuristics ->
    Sandbox runtime dynamic tracing -> Explainable Risk Scoring -> DB persistence.
    """
    if "file" not in request.files:
        return jsonify({"status": "error", "message": "No file part in request."}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"status": "error", "message": "No selected file."}), 400

    temp_input_dir = tempfile.mkdtemp(prefix="extwatch_upload_")
    file_path = os.path.join(temp_input_dir, file.filename)
    file.save(file_path)

    try:
        scan_result = execute_full_detection_pipeline(file_path, original_filename=file.filename)
        return jsonify({
            "status": "success",
            "message": "Extension analysis completed successfully.",
            "scan": scan_result
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": f"Scan failed during execution: {str(e)}"
        }), 500

@app.route("/api/scan/extension", methods=["POST"])
def scan_by_sample_or_id():
    """
    Scans a preloaded sample or Chrome Web Store Extension ID.
    """
    data = request.get_json() or {}
    sample_id = data.get("sample_id") or data.get("extension_id")

    if not sample_id:
        return jsonify({"status": "error", "message": "sample_id or extension_id is required."}), 400

    # Map sample_id to preloaded zip file
    filename = f"{sample_id}.zip" if not sample_id.endswith(".zip") else sample_id
    sample_path = os.path.join(SAMPLES_DIR, filename)

    if not os.path.exists(sample_path):
        # Fallback check if it starts with sample_
        if not filename.startswith("sample_"):
            filename = f"sample_{filename}"
            sample_path = os.path.join(SAMPLES_DIR, filename)

    if not os.path.exists(sample_path):
        return jsonify({
            "status": "error",
            "message": f"Sample extension '{sample_id}' not found on server. Try uploading a ZIP/CRX or choose an available preloaded sample."
        }), 404

    try:
        scan_result = execute_full_detection_pipeline(sample_path, original_filename=filename)
        return jsonify({
            "status": "success",
            "message": "Sample extension analyzed successfully.",
            "scan": scan_result
        })
    except Exception as e:
        traceback.print_exc()
        return jsonify({"status": "error", "message": str(e)}), 500

def execute_full_detection_pipeline(archive_path, original_filename="extension.zip"):
    """Core multi-stage execution pipeline."""
    scan_id = f"scan_{uuid.uuid4().hex[:12]}"
    created_at = datetime.datetime.utcnow().isoformat() + "Z"

    # Stage 1: Collector & Unpacker
    unpacked_info = ExtensionCollector.unpack_crx_or_zip(archive_path)
    unpacked_dir = unpacked_info["unpacked_dir"]
    manifest = unpacked_info["manifest"]
    sha256 = unpacked_info["sha256"]

    ext_name = manifest.get("name", original_filename.replace(".zip", "").replace(".crx", "").replace("sample_", "").replace("_", " ").title())
    ext_version = manifest.get("version", "1.0.0")
    manifest_version = manifest.get("manifest_version", 3)
    description = manifest.get("description", "Browser extension package analyzed by ExtensionWatch.")
    author = manifest.get("author", "Unknown Publisher")
    extension_id = manifest.get("id", hashlib.md5(ext_name.encode()).hexdigest()[:32])

    # Stage 2: Static Analysis (Manifest, Permissions, AST Heuristics, Shannon Entropy, Network Indicators)
    static_analyzer = StaticAnalyzer(unpacked_dir, manifest)
    static_results = static_analyzer.analyze()

    # Stage 3: Dynamic Isolated Sandbox Monitoring (Honeytoken injection, MITM telemetry, DOM mutation)
    dynamic_analyzer = DynamicAnalyzer(unpacked_dir, manifest, static_results)
    dynamic_results = dynamic_analyzer.run_analysis()

    # Stage 4: Explainable Risk Scoring Engine (Random Forest + SHAP feature attribution)
    evaluation = risk_engine.evaluate(static_results, dynamic_results)

    # Compile critical findings summary counts
    crit_count = 0
    high_count = 0
    med_count = 0
    low_count = 0

    for dp in static_results["permissions"]["dangerous_permissions"]:
        if dp["severity"] == "CRITICAL":
            crit_count += 1
        elif dp["severity"] == "HIGH":
            high_count += 1
        elif dp["severity"] == "MEDIUM":
            med_count += 1
        elif dp["severity"] == "LOW":
            low_count += 1

    for cf in static_results["code"]["code_findings"]:
        if cf["severity"] == "CRITICAL":
            crit_count += 1
        elif cf["severity"] == "HIGH":
            high_count += 1
        elif cf["severity"] == "MEDIUM":
            med_count += 1
        elif cf["severity"] == "LOW":
            low_count += 1

    if dynamic_results.get("honeytoken_exfiltration"):
        crit_count += 1
    elif dynamic_results.get("redirects_detected_count", 0) > 0 or dynamic_results.get("dom_modifications"):
        med_count += 1

    findings_summary = {
        "critical_findings": crit_count,
        "high_findings": high_count,
        "medium_findings": med_count,
        "low_findings": low_count
    }

    scan_record = {
        "id": scan_id,
        "extension_id": extension_id,
        "name": ext_name,
        "version": ext_version,
        "manifest_version": manifest_version,
        "description": description,
        "author": author,
        "created_at": created_at,
        "risk_score": evaluation["risk_score"],
        "verdict": evaluation["verdict"],
        "verdict_color": evaluation["verdict_color"],
        "static_score": evaluation["static_score"],
        "dynamic_score": evaluation["dynamic_score"],
        "ml_score": evaluation["ml_score"],
        "ml_model": evaluation["ml_model"],
        "findings_summary": findings_summary,
        "permissions_analysis": static_results["permissions"],
        "code_analysis": static_results["code"],
        "network_analysis": static_results["network"],
        "dynamic_telemetry": dynamic_results,
        "explainability": evaluation["explainability"],
        "recommended_action": evaluation["recommended_action"],
        "sha256": sha256,
        "status": "COMPLETED"
    }

    # Save to SQLite database
    save_scan(scan_record)

    return scan_record

if __name__ == "__main__":
    print("Starting ExtensionWatch Security Intelligence API on port 5000...")
    app.run(host="0.0.0.0", port=5000, debug=False)
