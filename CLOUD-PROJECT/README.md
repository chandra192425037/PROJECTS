# DisasterMesh Cloud AI (`CSA1502-Cloud-Computing`)

**Author:** G Chandravardhan Reddy (`192425037`) · B.Tech AI & ML, SIMATS Engineering  
**Domain:** 2025 Real-World Cloud Computing, FinOps & AI Emergency Response Orchestration

## Overview
**DisasterMesh Cloud AI** solves a real-world 2025 cloud reliability problem: during extreme weather and power-grid emergencies, SOS portals face 10x–50x request spikes and regional zone outages. The platform combines:
1. **ML Incident Severity & Feature Attribution Engine** (`backend/app/services/severity_ml.py`) — calibrated multi-factor severity scoring (`0–100`) with additive driver explanations.
2. **Online Ridge AR(4) Predictive Auto-Scaler** (`backend/app/services/autoscaler.py`) — benchmarks **Static Over-Provisioning**, **Reactive HPA**, and **Predictive ML Auto-Scaling** on SLA Violation %, P95 Latency, Dropped SOS Requests, Cost ($/hr), and Carbon (`gCO2`).
3. **Multi-Region Carbon- & Latency-Aware Failover Router** (`backend/app/services/dispatcher.py`) — simulates regional `HEALTHY / DEGRADED / OFFLINE` transitions with automatic failover.

## Run Locally
```bash
# Backend
cd backend
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload

# Frontend
cd frontend
npm install && npm run dev

# Tests
pytest test_pipeline.py -q
```
