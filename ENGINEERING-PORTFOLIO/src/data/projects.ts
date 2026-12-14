export type DomainCategory = 'AI & Deep Learning' | 'Computer Vision & Data' | 'Cloud & Security' | 'Systems & Simulation';

export interface EngineeringProject {
  id: string;
  title: string;
  tagline: string;
  category: DomainCategory;
  whatItIs: string;
  architecture: string;
  contributions: string[];
  stack: string[];
  metricBadge: string;
  accentFrom: string;
  accentTo: string;
  repoUrl: string;
  liveUrl?: string;
}

export const GITHUB_USER = 'chandra192425037';
export const PORTFOLIO_PROFILE = {
  fullName: 'G Chandravardhan Reddy',
  regNo: '192425037',
  year: '3rd Year B.Tech Student',
  department: 'Department of Artificial Intelligence & Machine Learning',
  institution: 'Saveetha School of Engineering (SIMATS)',
  location: 'Chennai, India',
  email: 'gcreddy8125@gmail.com',
  avatarUrl: 'https://avatars.githubusercontent.com/u/201321227?v=4',
  githubUrl: 'https://github.com/chandra192425037',
  projectsRepoUrl: 'https://github.com/chandra192425037/PROJECTS',
  subjectsRepoUrl: 'https://github.com/chandra192425037/SUBJECTS',
};

export const SKILLS_GROUPS = [
  {
    group: 'AI, Machine Learning & Deep Learning',
    items: [
      'PyTorch, DistilBERT & GAN-RL Sequence Models',
      'scikit-learn Ensembles, Calibration & TreeSHAP',
      'Leakage-Safe Time-Series & Demand Forecasting',
      'Neuro-Symbolic Rule Engines & A* Heuristic Pathing',
      'Automated Pandas/NumPy EDA & Outlier Profiling',
    ],
  },
  {
    group: 'Computer Vision, Cloud & AI Security',
    items: [
      'Highway LiDAR Fusion & FP32/FP16/INT8 Quantization',
      'Multi-Region Predictive Cloud Auto-Scaling & FinOps',
      'Zero-Trust Encrypted TLS/QUIC Anomaly Defense',
      'Static Prompt-Taint Compilers for Agentic Safety',
      'ML Browser Threat Auditing & End-to-End Crypto',
    ],
  },
  {
    group: 'Full-Stack 3D Spatial Engineering',
    items: [
      'Python 3.14, FastAPI, Flask, SQLite & JSON Document DBs',
      'React 18/19, TypeScript & Tailwind CSS',
      'Three.js PBR, RoomEnvironment, UnrealBloom & GLSL',
      'GSAP ScrollTrigger, Framer Motion & Lenis',
      'Automated Pytest Suites & Production Build Pipelines',
    ],
  },
];

const repoLink = (dir: string) => `https://github.com/${GITHUB_USER}/PROJECTS/tree/main/${dir}`;

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    id: 'NLP-PROJECT',
    title: 'NeuroSum AI',
    tagline: 'Hallucination-Verified Hybrid Summarization Engine',
    category: 'AI & Deep Learning',
    whatItIs:
      'A three-stage hybrid NLP research platform solving LLM factual drift by combining extractive salient proposition selection with abstractive synthesis and atomic claim verification.',
    architecture: 'DistilBERT (768-d) + Bi-TLSTM + GAN-RL Extractor -> Cosine Redundancy Pruning -> LLM Generation -> Atomic Claim NLI Verifier',
    contributions: [
      'Built the sequential GAN-RL extractive salience selector and atomic-claim factual consistency scorer (FCS%).',
      'Engineered leak-free CSV/XLSX/TXT/PDF dataset partitioning with Train/Val/Test split controls.',
      'Delivered a 3-model comparative benchmark suite (ROUGE-1/2/L, BERTScore) and publication PDF/CSV export.',
    ],
    stack: ['PyTorch', 'Transformers', 'FastAPI', 'React 19', 'Three.js'],
    metricBadge: '3-Model Benchmark · ROUGE & FCS%',
    accentFrom: '#ff6b2b',
    accentTo: '#f43f5e',
    repoUrl: repoLink('NLP-PROJECT'),
  },
  {
    id: 'ML-PROJECT',
    title: 'SalesPulse Forecaster',
    tagline: 'Leakage-Free Retail Demand & Loss Manifold Platform',
    category: 'AI & Deep Learning',
    whatItIs:
      'An enterprise demand forecasting studio preventing subtle temporal data leakage while benchmarking ensemble and linear regressors across volatile promotional calendars.',
    architecture: 'Chronological Leakage Guard -> Lag/Calendar Engineering -> Multi-Regressor Bench + 3D Racing Loss Landscape + JSON DB',
    contributions: [
      'Designed automated chronological split enforcement and lag feature generation without future contamination.',
      'Built a Liquid-Chrome 3D loss surface simulating AdamW, SGD+Momentum, and GBDT trajectories in Three.js.',
      'Added CSV/JSON dataset upload, Pearson EDA heatmap, 4-model live training arena, and promo elasticity What-If.',
    ],
    stack: ['scikit-learn', 'Pandas', 'FastAPI', 'Three.js', 'TypeScript'],
    metricBadge: 'Zero-Leakage + 3D Loss Surface',
    accentFrom: '#ec4899',
    accentTo: '#a855f7',
    repoUrl: repoLink('ML-PROJECT'),
    liveUrl: 'http://127.0.0.1:8012',
  },
  {
    id: 'CV-PROJECT',
    title: 'RoadGuard Vision',
    tagline: 'Autonomous Highway LiDAR Fusion & Edge INT8 Lab',
    category: 'Computer Vision & Data',
    whatItIs:
      'Real-time road hazard perception engine engineered for Indian monsoon highways—detecting waterlogged potholes, pedestrians, and heavy vehicles under fog and night glare.',
    architecture: 'Weather-Degraded Image Detector + 2,600-pt 3D Spatial LiDAR Prisms + FP32/FP16/INT8 Orin Quantization Profiler',
    contributions: [
      'Built synthetic fog/night-rain stress test generation alongside live road-photo upload hazard detection.',
      'Crafted an interactive VisionOS daylight 3D LiDAR viewport with raycast obstacle distance & confidence inspection.',
      'Implemented the hardware sizing simulator comparing FPS, mAP@50, and power envelope across FP32/FP16/INT8.',
    ],
    stack: ['FastAPI', 'Pillow', 'scikit-learn', 'Three.js', 'React'],
    metricBadge: '154 FPS INT8 Edge Simulation',
    accentFrom: '#ff3b1d',
    accentTo: '#fb923c',
    repoUrl: repoLink('CV-PROJECT'),
    liveUrl: 'http://127.0.0.1:8002',
  },
  {
    id: 'AI-PROJECT',
    title: 'TriageMind Dispatch AI',
    tagline: 'Neuro-Symbolic Clinical Triage & A* Rescue Router',
    category: 'AI & Deep Learning',
    whatItIs:
      'An explainable emergency dispatch assistant uniting certainty-factor production rule chains with real-time A* ambulance pathfinding around flood-blocked urban junctions.',
    architecture: 'Forward-Chaining Certainty Engine -> Explainable Inference Trace -> Dynamic A* City Rescue Router & 3D Twin',
    contributions: [
      'Authored the forward-chaining symbolic rule trace emitting transparent rule-by-rule clinical explanations.',
      'Integrated roadblock avoidance into the A* shortest-path dispatcher paired with a 3D animated rescue drone arc.',
      'Added full dataset EDA, 4-model triage classifier arena, batch anomaly scanner, and persistent JSON DB.',
    ],
    stack: ['Python', 'FastAPI', 'scikit-learn', 'Three.js', 'UnrealBloom'],
    metricBadge: 'Auditable CF Rules + A* Dispatch',
    accentFrom: '#f43f5e',
    accentTo: '#fbbf24',
    repoUrl: repoLink('AI-PROJECT'),
    liveUrl: 'http://127.0.0.1:8009',
  },
  {
    id: 'CLOUD-PROJECT',
    title: 'DisasterMesh Cloud',
    tagline: 'Predictive Multi-Region Failover & FinOps Mesh',
    category: 'Cloud & Security',
    whatItIs:
      'A high-availability cloud orchestration platform preventing SOS emergency infrastructure outages during cyclones through carbon-aware routing and ML predictive pod scaling.',
    architecture: 'SHAP Severity Triage -> Carbon-Aware Multi-Region Orchestrator -> AR(4) Predictive Auto-Scaler + 3D Orbital Twin',
    contributions: [
      'Built an interactive 3D GLSL planet mesh with clickable datacenter satellites for live chaos failover testing.',
      'Engineered predictive vs reactive autoscaling benchmarks comparing SLA violations, P95 latency, cost, and gCO2.',
      'Added multi-collection JSON DB persistence, CSV dataset profiling, and automated FastAPI test verification.',
    ],
    stack: ['FastAPI', 'NumPy', 'scikit-learn', 'Three.js', 'GLSL'],
    metricBadge: 'Zero-Downtime Carbon Routing',
    accentFrom: '#f97316',
    accentTo: '#fbbf24',
    repoUrl: repoLink('CLOUD-PROJECT'),
    liveUrl: 'http://127.0.0.1:8001',
  },
  {
    id: 'FODS-PROJECT',
    title: 'ClimaPulse Twin',
    tagline: 'Hydro-Climate Catchment Forecasting & Anomaly Studio',
    category: 'Computer Vision & Data',
    whatItIs:
      'A coastal flood prediction and statistical diagnostics workbench modeling river stage heights, extreme rainfall bursts, and urban surface imperviousness.',
    architecture: 'Automated IQR/Missing Imputation -> Monsoon Regression Bench + 3D Hydrological Jade-Water Terrain',
    contributions: [
      'Engineered a 72×72 vertex-displaced 3D basin terrain with live water-table elevation and rainfall particle controls.',
      'Added seasonal Z-spike extreme precipitation diagnostics and catchment runoff What-If simulations.',
      'Built CSV upload profiling with 8-bin histograms, skewness metrics, and interactive Pearson correlation matrices.',
    ],
    stack: ['Pandas', 'SciPy', 'scikit-learn', 'FastAPI', 'Three.js'],
    metricBadge: 'Live 3D Flood Elevation Twin',
    accentFrom: '#10b981',
    accentTo: '#059669',
    repoUrl: repoLink('FODS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8003',
  },
  {
    id: 'CN-PROJECT',
    title: 'NetSentinel ZeroTrust',
    tagline: 'Encrypted TLS Entropy IDS & OSPF Router',
    category: 'Cloud & Security',
    whatItIs:
      'An encrypted network defense cockpit identifying SYN floods and high-entropy C2 TLS exfiltration flows while planning congestion-weighted OSPF routes.',
    architecture: 'Random Forest Flow Classifier + IPv4 CIDR Planner + OSPF Dijkstra Router + 3D Quantum Packet Shield',
    contributions: [
      'Built packet-rate, SYN ratio, and Shannon TLS entropy classification models paired with CIDR subnet planning.',
      'Visualized live clean-vs-malicious packet streams deflecting off a 3D iridescent TorusKnot firewall shield.',
      'Integrated batch NetFlow Z-score anomaly scanning and persistent JSON telemetry storage.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'Three.js', 'UnrealBloom', 'React'],
    metricBadge: 'TLS Entropy Defense + OSPF',
    accentFrom: '#14b8a6',
    accentTo: '#84cc16',
    repoUrl: repoLink('CN-PROJECT'),
    liveUrl: 'http://127.0.0.1:8007',
  },
  {
    id: 'TINS-PROJECT',
    title: 'ExtensionWatch AI',
    tagline: 'ML Malicious Chrome Extension Security Auditor',
    category: 'Cloud & Security',
    whatItIs:
      'A full-stack cybersecurity scanner unpacking Chromium MV2/MV3 extensions to catch stealthy credential theft, DOM keyloggers, and obfuscated exfiltration.',
    architecture: 'Static Manifest/AST & Entropy Engine (55%) + Honeytoken Dynamic Sandbox (45%) + Random Forest & SHAP Explainer',
    contributions: [
      'Built static AST sink & permission auditing alongside dynamic honeytoken credential interception analysis.',
      'Implemented explainable 0–100 verdict scoring backed by SHAP feature attribution and SQLite scan history.',
      'Packaged a companion Chrome MV3 popup client alongside the Flask API backend.',
    ],
    stack: ['Flask', 'scikit-learn', 'SQLite', 'Three.js', 'Chrome MV3'],
    metricBadge: '55/45 Static-Dynamic + SHAP',
    accentFrom: '#38bdf8',
    accentTo: '#6366f1',
    repoUrl: repoLink('TINS-PROJECT'),
    liveUrl: 'http://127.0.0.1:5001',
  },
  {
    id: 'CNS-PROJECT',
    title: 'CryptoVote Guard',
    tagline: 'End-to-End Auditable Cryptographic E-Voting Suite',
    category: 'Cloud & Security',
    whatItIs:
      'A tamper-evident electronic voting platform guaranteeing ballot secrecy, voter authenticity via OTP & RSA keys, and mathematical auditability without premature tally leaks.',
    architecture: 'RSA-2048 OAEP Ballot Encryption + RSA-PSS Signatures + AES-256-GCM Key Wrapping + SHA-256 Receipt Chain',
    contributions: [
      'Implemented blind-at-rest RSA-2048 OAEP encryption and authority key-lock tallying until election closure.',
      'Hardened key isolation using PBKDF2-HMAC-SHA256 (600k iterations), AES-256-GCM key wrapping, and one-time tokens.',
      'Verified complete cryptographic correctness with 56 automated pytest security & integrity tests.',
    ],
    stack: ['Flask', 'PyCryptodome', 'SQLAlchemy', 'Chart.js', 'Pytest'],
    metricBadge: '56 Verified Crypto Tests',
    accentFrom: '#06b6d4',
    accentTo: '#3b82f6',
    repoUrl: repoLink('CNS-PROJECT'),
    liveUrl: 'http://127.0.0.1:5002',
  },
  {
    id: 'COMPILER-PROJECT',
    title: 'PromptShield Compiler',
    tagline: 'Static Taint-Flow Prompt Injection Guardrail',
    category: 'Cloud & Security',
    whatItIs:
      'A domain-specific static security compiler auditing untrusted LLM/agent prompts before execution to block unsanitized taint reaching eval sinks.',
    architecture: 'Regex Lexer -> Recursive AST -> Symbol Table -> Taint Verification Pass + 3D Gyroscopic AST Rings',
    contributions: [
      'Wrote the complete lexer, parser, symbol table, TAC 3-address IR emitter, and static taint-flow pass.',
      'Built an interactive 3D AST Gyroscope reacting directly to clean vs taint-blocked compilation states.',
      'Integrated a prompt-injection corpus EDA lab and 4-model guardrail classification arena.',
    ],
    stack: ['Python', 'FastAPI', 'React', 'Three.js', 'scikit-learn'],
    metricBadge: 'Static AST Taint Verification',
    accentFrom: '#7c3aed',
    accentTo: '#10b981',
    repoUrl: repoLink('COMPILER-PROJECT'),
    liveUrl: 'http://127.0.0.1:8010',
  },
  {
    id: 'DBMS-PROJECT',
    title: 'QueryMind Studio',
    tagline: 'NL-to-SQL Copilot, Index Advisor & ACID Verifier',
    category: 'Systems & Simulation',
    whatItIs:
      'An interactive SQL workspace translating natural language questions into safe queries, diagnosing full-table scans via EXPLAIN QUERY PLAN, and proving ACID atomicity.',
    architecture: 'NL-to-SQL Translator + Read-Only SQLite Sandbox + EXPLAIN Plan Analyzer + 3D B+Tree Crystal Pyramid',
    contributions: [
      'Built the NL-to-SQL translator, SQLite query plan analyzer, and live ACID rollback transaction proof endpoint.',
      'Created a 3D translucent B+Tree index pyramid illuminating index seek paths vs sequential scans.',
      'Paired SQLite query telemetry with OLTP workload EDA and SLA-breach ML prediction.',
    ],
    stack: ['FastAPI', 'SQLite', 'scikit-learn', 'Three.js', 'React'],
    metricBadge: '3D B+Tree + Live EXPLAIN & ACID',
    accentFrom: '#8b5cf6',
    accentTo: '#ec4899',
    repoUrl: repoLink('DBMS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8006',
  },
  {
    id: 'DSA-PROJECT',
    title: 'GridBalance Engine',
    tagline: 'Renewable Smart-Grid Graph & DP Optimizer',
    category: 'Systems & Simulation',
    whatItIs:
      'An algorithmic microgrid load balancer combining Dijkstra minimum-loss routing, Edmonds-Karp max-flow capacity solving, and 0/1 Knapsack peak-shaving.',
    architecture: 'Dijkstra Router + Edmonds-Karp Max-Flow + 0/1 DP Shaver + Interactive 3D Crystal Substation Network',
    contributions: [
      'Implemented exact graph flow and knapsack optimization algorithms plus empirical Big-O vertex scaling curves.',
      'Connected 3D raycast clicking on substation towers directly to live source/target re-optimization.',
      'Integrated grid overload ML training and multi-node Z-score anomaly sweeps.',
    ],
    stack: ['FastAPI', 'Python', 'React', 'Three.js', 'JSON DB'],
    metricBadge: 'Dijkstra · Max-Flow · 0/1 DP',
    accentFrom: '#a3e635',
    accentTo: '#22c55e',
    repoUrl: repoLink('DSA-PROJECT'),
    liveUrl: 'http://127.0.0.1:8004',
  },
  {
    id: 'OS-PROJECT',
    title: 'SchedulAI Kernel',
    tagline: 'ML Quantum Scheduler & Silicon Die Simulator',
    category: 'Systems & Simulation',
    whatItIs:
      'An operating-system kernel simulator comparing ML-assisted Shortest Job First scheduling against FCFS/RR alongside FIFO/LRU/Optimal page replacement and deadlock checks.',
    architecture: 'ML-SJF Scheduler + Page-Fault Trace Profiler + Banker Deadlock Matrix + 3D Sapphire Silicon Core Die',
    contributions: [
      'Engineered deterministic CPU turnaround/waiting comparisons and resident page-frame fault simulations.',
      'Built an interactive Banker safety-sequence deadlock matrix verifier and 3D multi-core die visualizer.',
      'Added kernel burst trace dataset EDA and process starvation risk ML arena.',
    ],
    stack: ['FastAPI', 'NumPy', 'scikit-learn', 'Three.js', 'React'],
    metricBadge: "3D Silicon Die + Banker's Lab",
    accentFrom: '#ea580c',
    accentTo: '#0f766e',
    repoUrl: repoLink('OS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8005',
  },
  {
    id: 'SE-PROJECT',
    title: 'ReleaseGuard AI',
    tagline: 'Predictive CI/CD Pull-Request Gate & DORA Forecaster',
    category: 'Systems & Simulation',
    whatItIs:
      'A release intelligence gate predicting post-merge regression risk from PR size, cyclomatic complexity, churn, and test coverage alongside microservice blast-radius impact.',
    architecture: 'Logistic Defect Classifier + COCOMO Effort Estimator + DORA Forecaster + 3D Chrome Release DAG',
    contributions: [
      'Built automated merge-gate scoring, COCOMO II person-day effort estimation, and DORA change-failure modeling.',
      'Designed an interactive 3D chrome microservice constellation reflecting live release risk levels.',
      'Integrated PR complexity corpus EDA and rollback prediction benchmarking.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'React', 'Three.js', 'TypeScript'],
    metricBadge: 'Automated CI Gate + DORA',
    accentFrom: '#14b8a6',
    accentTo: '#f43f5e',
    repoUrl: repoLink('SE-PROJECT'),
    liveUrl: 'http://127.0.0.1:8008',
  },
  {
    id: 'BEEE-PROJECT',
    title: 'MicrogridSense AI',
    tagline: '3-Phase Harmonic Fault ML & Solar MPPT Bench',
    category: 'Systems & Simulation',
    whatItIs:
      'A smart power-electronics diagnostic suite classifying inverter harmonic faults from RMS voltage, THD%, and ESP32 acoustic telemetry alongside circuit solvers.',
    architecture: 'Power-Fault ML Classifier + 4-Band Resistor & Star-Delta Solver + MPPT Tracker + 3D Helical AC Coils',
    contributions: [
      'Trained the power-quality fault classifier and implemented electrical circuit & solar MPPT estimation engines.',
      'Built volumetric 3D helical 3-phase coils responding smoothly to live voltage RMS and harmonic distortion sliders.',
      'Integrated power telemetry dataset EDA, batch cycle anomaly flagging, and JSON DB persistence.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'Three.js', 'React', 'JSON DB'],
    metricBadge: '3D 3-Phase Coils + Fault ML',
    accentFrom: '#0f766e',
    accentTo: '#d97706',
    repoUrl: repoLink('BEEE-PROJECT'),
    liveUrl: 'http://127.0.0.1:8011',
  },
];
