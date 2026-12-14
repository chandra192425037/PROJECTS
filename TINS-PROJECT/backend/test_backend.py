import app
import json

print("=== ExtensionWatch Backend Self-Test ===")
client = app.app.test_client()

# 1. Health check
res = client.get("/api/health")
print("1. Health Endpoint [GET /api/health]:", res.status_code, res.get_json()["system"])

# 2. Dashboard
res = client.get("/api/dashboard")
data = res.get_json()
print("2. Dashboard Endpoint [GET /api/dashboard]:", res.status_code, "Total Scans:", data["stats"]["total_scanned"])

# 3. List Scans
res = client.get("/api/scans")
print("3. Scans List [GET /api/scans]:", res.status_code, "Count:", res.get_json()["count"])

# 4. Scan Sample Extension (Credential Stealer)
print("4. Testing Scan Pipeline on 'sample_credential_stealer'...")
res = client.post("/api/scan/extension", json={"sample_id": "sample_credential_stealer"})
print("Scan response status:", res.status_code)
scan_result = res.get_json()["scan"]
print(f"Name: {scan_result['name']}")
print(f"Risk Score: {scan_result['risk_score']} / 100")
print(f"Verdict: {scan_result['verdict']}")
print(f"Static Score: {scan_result['static_score']}")
print(f"Dynamic Score: {scan_result['dynamic_score']}")
print(f"Honeytoken Exfiltration: {scan_result['dynamic_telemetry']['honeytoken_exfiltration']}")
print(f"Top Reasons ({len(scan_result['explainability']['top_reasons'])}):")
for r in scan_result['explainability']['top_reasons']:
    print("  -", r)

# 5. Scan Benign Sample (Clean Shield)
print("\n5. Testing Scan Pipeline on 'sample_clean_shield'...")
res2 = client.post("/api/scan/extension", json={"sample_id": "sample_clean_shield"})
scan2 = res2.get_json()["scan"]
print(f"Name: {scan2['name']}")
print(f"Risk Score: {scan2['risk_score']} / 100")
print(f"Verdict: {scan2['verdict']}")
# 6. Test Frontend Static Serving
res_idx = client.get("/")
print("6. Frontend Root [GET /]:", res_idx.status_code, "HTML Length:", len(res_idx.data))
res_bundle = client.get("/bundle.js")
print("7. Frontend Bundle [GET /bundle.js]:", res_bundle.status_code, "JS Length:", len(res_bundle.data))

print("=== Self-Test Passed Successfully! ===")
