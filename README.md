# MY PROJECT

**Full-Stack 2025–2026 AI/ML, Cybersecurity, Cloud & Core Engineering Monorepo**  
**Author:** G Chandravardhan Reddy (`192425037`, B.Tech Artificial Intelligence & Machine Learning)

This repository consolidates all **16 full-stack engineering applications** built across core computer science, data science, cybersecurity, cloud, NLP, and AI/ML domains into one clean, production-structured codebase.

---

## Quick Index

| Directory | Course | Application | Local Live URL |
| :--- | :--- | :--- | :--- |
| `CLOUD-PROJECT` | CSA1502 — Cloud Computing | **DisasterMesh Cloud AI** | `http://127.0.0.1:8001` |
| `CV-PROJECT` | ITA0514 — Computer Vision | **RoadGuard Vision 2025** | `http://127.0.0.1:8002` |
| `FODS-PROJECT` | DSA0402 — Foundations of Data Science | **ClimaPulse FODS** | `http://127.0.0.1:8003` |
| `DSA-PROJECT` | CSA04 — Data Structures & Algorithms | **GridBalance DSA** | `http://127.0.0.1:8004` |
| `OS-PROJECT` | CSA0465 — Operating Systems | **SchedulAI Kernel** | `http://127.0.0.1:8005` |
| `DBMS-PROJECT` | CSA0529 — Database Management Systems | **QueryMind SQL AI** | `http://127.0.0.1:8006` |
| `CN-PROJECT` | CSA0706 — Computer Networks | **NetSentinel AI** | `http://127.0.0.1:8007` |
| `SE-PROJECT` | CSA1009 — Software Engineering | **ReleaseGuard SE** | `http://127.0.0.1:8008` |
| `AI-PROJECT` | MLA0109 — Artificial Intelligence & Expert Systems | **TriageMind Expert AI** | `http://127.0.0.1:8009` |
| `COMPILER-PROJECT` | CSA1405 — Compiler Design | **PromptShield Compiler** | `http://127.0.0.1:8010` |
| `BEEE-PROJECT` | EEA0116 — Basic Electrical & Electronics Engineering | **MicrogridSense BEEE** | `http://127.0.0.1:8011` |
| `ML-PROJECT` | MLA0202 — Machine Learning | **SalesPulse ML** | `http://127.0.0.1:8012` |
| `TINS-PROJECT` | CSA6304 — Threat Intelligence & Network Security | **ExtensionWatch TINS** | `http://127.0.0.1:5001` |
| `CNS-PROJECT` | CSA5119 — Cryptography and Network Security | **CryptoVote CNS** | `http://127.0.0.1:5002` |
| `ENGINEERING-PORTFOLIO` | Unified B.Tech AI & ML Portfolio | **Engineering Showcase & Lab Portfolio** | `http://127.0.0.1:5173` |
| `NLP-PROJECT` | DSA0310 — Natural Language Processing | **NeuroSum AI** | `Local Full-Stack App` |

---

## Detailed Project Breakdown (What It Is · What We Used · What We Implemented · What We Contributed)

### 1. DisasterMesh Cloud AI (`CLOUD-PROJECT`)
- **Course:** CSA1502 — Cloud Computing | **Local Server:** `http://127.0.0.1:8001`
- **What it is:** A 2025–2026 multi-region cloud orchestration and disaster-response command platform designed to prevent SOS emergency system downtime during extreme cyclones, floods, and substation blackouts through predictive auto-scaling and carbon-aware region failover.
- **What we used:** Python 3, FastAPI, Pydantic, Pandas, NumPy, Scikit-Learn (RandomForest, GradientBoosting, ExtraTrees, LogisticRegression), React 18, TypeScript, Tailwind CSS, Three.js (RoomEnvironment PBR, UnrealBloomPass HDR glow, custom GLSL molten planet shader), and a thread-safe persistent JSON document store (`disastermesh_db.json`).
- **What we implemented:** Multi-region health switchboard (`ap-south-1`, `ap-southeast-1`, `eu-west-1`, `us-east-1`), SHAP-style disaster severity scoring & routing (`/api/triage`), predictive vs reactive autoscaler cost/carbon/SLA benchmark (`/api/autoscale/benchmark`), full-viewport interactive 3D orbital satellite globe (`ThreeOrbitalGlobe.tsx`) with raycasted click-to-toggle nodes, plus CSV/JSON dataset upload & EDA profiler (`/api/datasets/*`), 4-model ML arena (`/api/lab/train`), batch anomaly scorer (`/api/lab/batch-score`), and JSON DB studio (`/api/db/studio`).
- **What we contributed:** Recovered deleted CSA1502 coursework context, engineered the end-to-end failover & predictive autoscaler backend algorithms, designed the Volcanic Copper & Obsidian Lusion-inspired 3D WebGL UI, integrated persistent multi-collection JSON database CRUD, and wrote automated FastAPI pipeline & workbench verification tests (`test_pipeline.py`).

### 2. RoadGuard Vision 2025 (`CV-PROJECT`)
- **Course:** ITA0514 — Computer Vision | **Local Server:** `http://127.0.0.1:8002`
- **What it is:** An autonomous highway hazard perception & edge deployment workbench tailored for Indian monsoon roads—detecting waterlogged potholes, pedestrians, barricades, and heavy vehicles under clear, dense fog, and night rain degradation.
- **What we used:** Python 3, FastAPI, Pillow (PIL), NumPy, Pandas, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (`MeshPhysicalMaterial` transmissive glass cuboids, RoomEnvironment studio reflections, glowing circular LiDAR sprite clouds), and persistent JSON DB (`roadguard_cv_db.json`).
- **What we implemented:** Synthetic weather-degraded scene generator & real dashcam photo upload inference (`/api/detect/scene`, `/api/detect/upload`), annotated image bounding-box rendering, VisionOS daylight Spatial LiDAR 3D corridor (`ThreeLidarViewport.tsx`) with hover raycast distance/confidence inspection and sweeping sonar pulse, FP32/FP16/INT8 Jetson/Snapdragon quantization analyzer, dataset upload/EDA, ML hazard classifier arena, batch anomaly scanner, and JSON DB studio.
- **What we contributed:** Restored deleted files from `ITA0514-COMPUTER-VISION` git history, built the real-world monsoon road vision engine and INT8 trade-off module, crafted the Apple VisionOS platinum-alabaster 2030 UI, and added persistence + automated API test verification.

### 3. ClimaPulse FODS (`FODS-PROJECT`)
- **Course:** DSA0402 — Foundations of Data Science | **Local Server:** `http://127.0.0.1:8003`
- **What it is:** A coastal urban flood and hydrological climate risk analytics platform modeling Chennai Adyar-Cooum basin dynamics, rainfall anomaly spikes, soil moisture saturation, and urban impervious surface runoff.
- **What we used:** Python 3, FastAPI, Pandas, NumPy, SciPy, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (72×72 vertex-colored terrain elevation mesh, transmissive jade-glass rising water table, rain particle emitter), Instrument Serif + Plus Jakarta Sans typography, and persistent JSON DB (`climapulse_fods_db.json`).
- **What we implemented:** Monsoon multi-regressor benchmark engine (`/api/benchmark/default`, `/api/benchmark/upload`), interactive 50/50 architectural hydrological terrain digital twin (`ThreeTerrainMesh.tsx`), seasonal Z-spike decomposition chart, urban imperviousness What-If flood probability simulator, universal CSV/JSON EDA profiler with Pearson correlation heatmap, 4-model ML arena, batch gauge scorer, and JSON DB studio.
- **What we contributed:** Built the complete climate regression & synthetic/uploaded CSV statistical profiler, designed the Awwwards botanical editorial monograph UI, coupled UI sliders directly to the 3D water table elevation and rain density, and validated all routes via pytest.

### 4. GridBalance DSA (`DSA-PROJECT`)
- **Course:** CSA04 — Data Structures & Algorithms | **Local Server:** `http://127.0.0.1:8004`
- **What it is:** A 2025 smart renewable microgrid dispatch solver applying graph algorithms and dynamic programming to balance intermittent solar/wind generation across hospitals, metro traction, and municipal substations.
- **What we used:** Python 3, FastAPI, NumPy, Pandas, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (faceted `OctahedronGeometry` PBR substations, `UnrealBloomPass` neon energy orbs, raycast endpoint picking), and JSON DB (`gridbalance_dsa_db.json`).
- **What we implemented:** Dijkstra minimum-loss shortest-path router and Edmonds-Karp max-flow solver (`/api/grid/analyze`), 0/1 Knapsack dynamic programming priority load-shedding optimizer (`/api/grid/knapsack`), empirical Big-O vertex/edge runtime scaling benchmarker (`/api/benchmark`), interactive Obsidian-Volt 3D kinetic topology (`ThreePowerGrid.tsx`), plus dataset EDA, overload ML arena, batch scorer, and JSON DB studio.
- **What we contributed:** Engineered clean Python implementations of Dijkstra, Edmonds-Karp, and 0/1 DP Knapsack tailored to real grid MW constraints, connected raycasted 3D substation clicking to live source/target re-solving, and shipped end-to-end persistence and tests.

### 5. SchedulAI Kernel (`OS-PROJECT`)
- **Course:** CSA0465 — Operating Systems | **Local Server:** `http://127.0.0.1:8005`
- **What it is:** An operating system kernel simulator benchmarking ML-assisted Shortest Job First (ML-SJF) CPU scheduling against FCFS, SJF, and Round Robin, alongside virtual memory page-replacement policies and deadlock safety avoidance.
- **What we used:** Python 3, FastAPI, NumPy, Pandas, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (anodized aluminum substrate, copper L3 ring bus, transmissive sapphire core voxel stacks), IBM Plex typography, and JSON DB (`schedulai_os_db.json`).
- **What we implemented:** Multi-algorithm CPU scheduler & FIFO/LRU/Optimal page-fault trace simulator (`/api/simulate`), interactive 3D Silicon Core Die (`ThreeKernelVoxels.tsx`), Banker's Algorithm safe-sequence deadlock verifier, kernel burst trace CSV/JSON EDA profiler, starvation prediction ML arena, batch PID anomaly scanner, and persistent JSON DB studio.
- **What we contributed:** Implemented the deterministic scheduler & virtual memory trace comparison engine, designed the Dieter Rams / Teenage Engineering cream anodized hardware interface, added the interactive Banker's resource allocation lab, and verified execution with automated pytest coverage.

### 6. QueryMind SQL AI (`DBMS-PROJECT`)
- **Course:** CSA0529 — Database Management Systems | **Local Server:** `http://127.0.0.1:8006`
- **What it is:** An intelligent relational database workbench featuring Natural-Language-to-SQL translation, real SQLite execution-plan inspection, full-table-scan detection with index recommendations, and ACID rollback atomicity proof.
- **What we used:** Python 3, FastAPI, SQLite 3, Pandas, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (transmissive B+Tree glass crystal pyramid with animated root-to-leaf seek rays), and JSON audit store (`querymind_audit_db.json`).
- **What we implemented:** NL-to-SQL parser & safe read-only SQL executor (`/api/nl2sql`, `/api/sql/execute`), SQLite `EXPLAIN QUERY PLAN` analyzer, ACID constraint-violation atomicity rollback demo (`/api/acid/demo`), interactive 3D B+Tree Schema Visualizer (`ThreeBTreeSchema.tsx`) that changes illumination mode on full scans, OLTP slow-query dataset EDA, SLA-breach ML arena, batch query scorer, and JSON DB studio.
- **What we contributed:** Built the dual SQLite + JSON audit architecture, engineered safe SQL validation & plan analysis, crafted the Porcelain-Violet Spatial IDE UI, and verified ACID atomicity & query endpoints via pytest.

### 7. NetSentinel AI (`CN-PROJECT`)
- **Course:** CSA0706 — Computer Networks | **Local Server:** `http://127.0.0.1:8007`
- **What it is:** A Zero-Trust encrypted network intrusion & routing cockpit detecting SYN floods and high-entropy C2 TLS exfiltration flows while calculating IPv4 CIDR subnets and congestion-weighted OSPF shortest paths.
- **What we used:** Python 3, FastAPI, Scikit-Learn, Pandas, NumPy, React 18, TypeScript, Tailwind CSS, Three.js (iridescent `TorusKnotGeometry` core, `UnrealBloomPass`, dual green-pass / coral-deflect particle stream firewall), and JSON DB (`netsentinel_cn_db.json`).
- **What we implemented:** ML packet-flow threat classifier, IPv4 CIDR subnetting calculator, and OSPF congestion router (`/api/network/analyze`), 3D Quantum Packet Shield (`ThreePacketShield.tsx`), Zero-Trust firewall rule policy matrix, CICFlow NetFlow dataset EDA profiler, IDS 4-model ML arena, batch flow anomaly sweeper, and JSON DB studio.
- **What we contributed:** Developed the flow feature classifier + CIDR/OSPF networking utilities, engineered the Bioluminescent Jade SOC 3D defense scene linked to live anomaly probabilities, and added automated verification tests.

### 8. ReleaseGuard SE (`SE-PROJECT`)
- **Course:** CSA1009 — Software Engineering | **Local Server:** `http://127.0.0.1:8008`
- **What it is:** A 2025 CI/CD Pull Request risk gate and release engineering cockpit predicting post-merge defect probability, COCOMO II effort person-days, microservice coupling blast-radius, and DORA deployment metrics.
- **What we used:** Python 3, FastAPI, Scikit-Learn, Pandas, NumPy, React 18, TypeScript, Tailwind CSS, Three.js (mirror-chrome PBR microservice DAG spheres & orbiting canary gate ring), Syne typography, and JSON DB (`releaseguard_se_db.json`).
- **What we implemented:** PR complexity & defect risk gate evaluator (`/api/pr/evaluate`), interactive 3D release DAG (`ThreePipelineGraph.tsx`), microservice blast-radius & mutation coverage inspector, DORA metrics forecaster, PR DORA corpus upload & EDA profiler, rollback ML model arena, batch PR scanner, and JSON DB studio.
- **What we contributed:** Recovered `CSA1009--SOFTWARE-ENGINEERING-` history, built the defect-risk gate & COCOMO effort backend, created the Vercel-inspired Monochrome Release Foundry UI, and validated full-stack persistence via pytest.

### 9. TriageMind Expert AI (`AI-PROJECT`)
- **Course:** MLA0109 — Artificial Intelligence & Expert Systems | **Local Server:** `http://127.0.0.1:8009`
- **What it is:** A neuro-symbolic emergency medical triage & urban rescue dispatch system combining certainty-factor forward-chaining production rules with heuristic A* ambulance routing around flood-blocked road junctions.
- **What we used:** Python 3, FastAPI, Pandas, NumPy, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (extruded glass city blocks, `UnrealBloomPass` emergency beacon, Catmull-Rom parabolic rescue trajectory), and JSON DB (`triagemind_ai_db.json`).
- **What we implemented:** Forward-chaining rule engine with transparent certainty-factor explanation traces & blocked-junction A* dispatcher (`/api/expert/triage`), interactive 3D urban dispatch twin (`ThreeDispatchCity.tsx`), rule audit log viewer, clinical corpus EDA profiler, triage tier ML arena, batch case scorer, and JSON DB studio.
- **What we contributed:** Implemented the symbolic rule-inference + A* spatial pathfinder backend, crafted the Velvet Bordeaux tactical 2030 UI, integrated multi-dataset EDA and ML benchmarking, and verified all triage pipelines via pytest.

### 10. PromptShield Compiler (`COMPILER-PROJECT`)
- **Course:** CSA1405 — Compiler Design | **Local Server:** `http://127.0.0.1:8010`
- **What it is:** An agentic AI guardrail & DSL security compiler performing lexical tokenization, recursive-descent AST generation, Three-Address Code (TAC) intermediate representation emission, and static data-flow taint verification (`user_input` -> `sanitize()` -> `sink()`).
- **What we used:** Python 3, FastAPI, Pandas, NumPy, Scikit-Learn, React 18, TypeScript, Tailwind CSS, Three.js (brushed-chrome gyroscopic AST rings orbiting a transmissive taint-gate core), Bricolage Grotesque typography, and JSON DB (`promptshield_compiler_db.json`).
- **What we implemented:** Live DSL lexer, parser, symbol table, TAC IR generator, and static taint-flow diagnostic auditor (`/api/compile`), interactive 3D AST Gyroscope (`ThreeAstOrbit.tsx`), corpus EDA profiler, guardrail prompt-injection ML classifier arena, batch prompt scorer, and JSON DB studio.
- **What we contributed:** Built the multi-pass security compiler & IR emitter from scratch, designed the Avant-Garde Warm Paper Type-Foundry 2030 IDE, connected live syntax/taint diagnostics to the 3D scene, and verified compilation tests.

### 11. MicrogridSense BEEE (`BEEE-PROJECT`)
- **Course:** EEA0116 — Basic Electrical & Electronics Engineering | **Local Server:** `http://127.0.0.1:8011`
- **What it is:** A campus solar-inverter electrical engineering lab combining ESP32 harmonic telemetry fault classification, 3-phase AC waveform synthesis, 4-band resistor color decoding, Star-Delta network impedance transformation, and Solar MPPT tracking.
- **What we used:** Python 3, FastAPI, Scikit-Learn, Pandas, NumPy, React 18, TypeScript, Tailwind CSS, Three.js (volumetric `TubeGeometry` 3-phase helical coils around a metallic stator ring with RoomEnvironment reflections), and JSON DB (`microgridsense_beee_db.json`).
- **What we implemented:** Power-quality fault ML classifier, resistor decoder & Star-Delta solver (`/api/circuit/analyze`), interactive 3D 3-Phase AC Coil Lab (`ThreeMicrogridWave.tsx`), Solar MPPT irradiance power estimator, microgrid harmonic dataset EDA profiler, 4-model fault ML arena, batch cycle anomaly scorer, and JSON DB studio.
- **What we contributed:** Engineered the electrical fault classifier and circuit equations, designed the Dieter Rams / Braun Solar Parchment precision interface, coupled RMS voltage & THD% directly to 3D helical distortion, and verified all calculations via pytest.

### 12. SalesPulse ML (`ML-PROJECT`)
- **Course:** MLA0202 — Machine Learning | **Local Server:** `http://127.0.0.1:8012`
- **What it is:** A leakage-safe retail demand forecasting & ML experiment platform eliminating temporal future-leakage pitfalls while benchmarking multiple ensemble and linear models on omnichannel Amazon sales time-series data.
- **What we used:** Python 3, FastAPI, custom `sales_forecasting` package, Scikit-Learn, Pandas, NumPy, React 18, TypeScript, Tailwind CSS, Three.js (iridescent liquid-chrome `MeshPhysicalMaterial` non-convex loss manifold with `UnrealBloomPass` glowing AdamW/SGD/GBDT optimizer spheres), and JSON DB (`salespulse_ml_db.json`).
- **What we implemented:** Chronological split & automated future-leakage verification pipeline (`/api/ml/run`, `/api/ml/upload`), interactive 3D racing gradient-descent manifold (`ThreeLossManifold.tsx`), temporal leakage audit report, promo/ad-spend price elasticity What-If simulator, universal CSV/JSON EDA profiler, 4-model ML arena, batch outlier scorer, and JSON DB studio.
- **What we contributed:** Recovered deleted files from `MLA0202-Assessment-Tool`, wrapped the `sales_forecasting` core in a full FastAPI API + JSON experiment store, crafted the Liquid-Chrome Studio Noir 2030 UI, and validated both the 9-test core pipeline and API endpoints (10 passed).

### 13. ExtensionWatch TINS (`TINS-PROJECT`)
- **Course:** CSA6304 — Threat Intelligence & Network Security | **Local Server:** `http://127.0.0.1:5001`
- **What it is:** An enterprise Chromium extension security auditing platform detecting credential theft, session hijacking, and obfuscated data exfiltration across Manifest V2/V3 `.crx` / `.zip` packages.
- **What we used:** Python 3, Flask, Flask-CORS, Scikit-Learn (RandomForest), SQLite, HTML/JS/CSS frontend bundle with Three.js animated backdrop, and sample Chromium extension packages.
- **What we implemented:** Static Manifest + AST permission & Shannon entropy analyzer (`static_analyzer.py`), dynamic honeytoken sandbox telemetry analyzer (`dynamic_analyzer.py`), multi-criteria SHAP-attributed risk scoring engine (`risk_engine.py`, 55% Static / 45% Dynamic), scanner dashboard, and Chrome extension popup companion (`chrome_extension/`).
- **What we contributed:** Authored the full-stack static/dynamic risk engine & Chromium extension scanner architecture (preserved with its original UI/UX intact as requested) and verified end-to-end backend analysis (`test_backend.py` self-test passing).

### 14. CryptoVote CNS (`CNS-PROJECT`)
- **Course:** CSA5119 — Cryptography and Network Security | **Local Server:** `http://127.0.0.1:5002`
- **What it is:** An end-to-end cryptographically verifiable online voting system preventing vote tampering, voter impersonation, double voting, and premature tally leaks.
- **What we used:** Python 3, Flask 3.1+, Flask-SQLAlchemy, Flask-Login, PyCryptodome (RSA-2048 OAEP & PSS, AES-256-GCM, PBKDF2-HMAC-SHA256, SHA-256), SQLite, Bootstrap 5, Chart.js, and Pytest (56 comprehensive security & crypto tests).
- **What we implemented:** Two-factor OTP voter verification & PBKDF2 key hardening, AES-256-GCM encrypted voter private-key storage, blind-at-rest RSA-2048 OAEP ballot encryption, RSA-PSS non-repudiation signatures, immutable SHA-256 hash-chained receipt audit ledger, and election-closed authority decryption/tallying.
- **What we contributed:** Recovered 36 deleted files from `CSA5119-Cryptogarphy-and-Network-Security`, secured private key handling (`.gitignore` excludes `keys/*.pem`), preserved the existing UI/UX cleanly, and verified all 56 automated security/cryptographic unit & integration tests passing.

### 15. Engineering Showcase & Lab Portfolio (`ENGINEERING-PORTFOLIO`)
- **Course:** Unified B.Tech AI & ML Portfolio | **Local Server:** `http://127.0.0.1:5173`
- **What it is:** A central interactive engineering portfolio showcasing all AI/ML, Cybersecurity, Cloud, and Systems projects, verified technical skill stacks, and live launcher links.
- **What we used:** React 18, TypeScript, Vite, Tailwind CSS, Three.js, GSAP (ScrollTrigger), Lenis smooth scroll, Framer Motion, and Lucide React.
- **What we implemented:** Interactive holographic project cards, magnetic buttons, odometer engineering metrics, scroll-velocity skill marquee, WebGL backdrop shaders, and categorized project explorer linking live ports (`8001`–`8012`, `5001`, `5002`) and GitHub repos.
- **What we contributed:** Designed and built the consolidated React + GSAP + Three.js + Lenis showcase cataloging the complete 3-year B.Tech AI & ML engineering portfolio.

### 16. NeuroSum AI (`NLP-PROJECT`)
- **Course:** DSA0310 — Natural Language Processing
- **What it is:** A hybrid extractive-abstractive text summarization & factual verification research laboratory eliminating LLM hallucinations by coupling DistilBERT + Bi-TLSTM + GAN-RL salience selection with LLM synthesis and atomic claim source grounding.
- **What we used:** Python 3.14, FastAPI, Uvicorn, SQLite, PyTorch, HuggingFace Transformers (DistilBERT), Scikit-Learn, SciPy, NLTK, spaCy, rouge-score, pypdf, React 19, TypeScript, Vite 8, Tailwind CSS, Framer Motion, Three.js, jsPDF, and Lucide React.
- **What we implemented:** 3-stage summarization & verification pipeline (`extractive`, `abstractive`, `verification`, `evaluation`), safe CSV/XLSX/TXT/PDF dataset ingestion with strict disjoint Train/Val/Test splitting, controlled 3-model benchmarking (Extractive-Only vs Abstractive-Only vs Proposed Hybrid with ROUGE-1/2/L, BERTScore, FCS %), side-by-side experiment history comparisons, interactive 3D neural particle network, and IEEE/ACM-style PDF/CSV report export.
- **What we contributed:** Architected the hybrid GAN-RL + LLM + atomic-claim NLI verification pipeline, implemented leak-free dataset splitting and 3-model experimentation lab routes, built the React 19 + Three.js + jsPDF research UI, and integrated SQLite checkpoint persistence.


---

## Shared Architecture Highlights (12 Core Subject Workbenches)

Every FastAPI subject project (`CLOUD` through `ML`) includes a self-contained **Universal Data Science & ML Workbench** (`backend/app/services/workbench_engine.py` + `backend/app/routers/workbench_router.py` + `frontend/src/components/WorkbenchModules.tsx`) exposing:
- **Dataset Upload & Automated EDA (`/api/datasets/upload`, `/api/datasets/load-sample`):** Drag-and-drop `.csv`/`.json` ingestion computing column data types, missing values, quartiles, skewness, 8-bin histograms, IQR outlier counts, and numeric Pearson correlation matrices.
- **4-Model Scikit-Learn Training Arena (`/api/lab/train`):** Live hyperparameter tuning (`test_size`, `n_estimators`, `max_depth`, `StandardScaler`/`RobustScaler`) benchmarking `RandomForest`, `GradientBoosting`, `ExtraTrees`, and `LogisticRegression`/`Ridge` side-by-side with feature importance rankings.
- **Batch Anomaly Sweeper (`/api/lab/batch-score`):** Multivariate Z-score outlier risk scoring across dataset rows.
- **Persistent JSON Document Studio (`/api/db/studio`):** Multi-collection inspection, filtering, record deletion, and full JSON/CSV snapshot export backed by thread-safe JSON storage under `backend/data/`.
