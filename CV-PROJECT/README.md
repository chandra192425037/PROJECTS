# RoadGuard Vision 2025 (`ITA0514-Computer-Vision`)

**Author:** G Chandravardhan Reddy (`192425037`) · B.Tech AI & ML, SIMATS Engineering  
**Domain:** 2025 Real-Time Road Hazard, Safety & Multi-Object Computer Vision Workbench

## Features
- **Hybrid Detection Engine** (`backend/app/services/vision_engine.py`): Sobel gradient edge extraction, color-saliency foreground clustering, aspect/spectral classification (`vehicle`, `pedestrian`, `two_wheeler`, `road_hazard`), Non-Maximum Suppression (NMS), and IoU evaluation.
- **Adverse Weather Robustness**: Clear, Monsoon Rain, and Dense Fog dashcam synthesis + real image upload (`PNG`/`JPG`).
- **3-Architecture Benchmark**: Compares Classical Haar/HOG, Edge-CNN, and Hybrid Multi-Scale Saliency + NMS.

## Run Locally
```bash
cd backend && uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
cd frontend && npm install && npm run dev
pytest test_pipeline.py -q
```
