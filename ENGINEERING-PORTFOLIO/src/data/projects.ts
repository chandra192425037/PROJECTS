export type DomainCategory =
  | 'Deep Learning'
  | 'Computer Vision'
  | 'Cloud & Security'
  | 'Systems & Simulation';

export interface EngineeringProject {
  id: string;
  title: string;
  tagline: string;
  category: DomainCategory;
  story: string;
  pipeline: string;
  whatIDid: string[];
  stack: string[];
  highlight: string;
  image: string;
  repoUrl: string;
  liveUrl?: string;
}

export const GITHUB_USER = 'chandra192425037';

export const PORTFOLIO_PROFILE = {
  fullName: 'G Chandravardhan Reddy',
  subtitle: 'I am an AI and ML student',
  degreeLine: '3rd Year AI & ML Student · Saveetha School of Engineering',
  location: 'Chennai, India',
  email: 'gcreddy8125@gmail.com',
  avatarUrl: 'https://avatars.githubusercontent.com/u/201321227?v=4',
  githubUrl: 'https://github.com/chandra192425037',
  projectsRepoUrl: 'https://github.com/chandra192425037/PROJECTS',
};

export const WHAT_I_WORK_ON = [
  {
    title: 'Machine Learning & NLP',
    summary:
      'I build text summarization pipelines, fraud and hazard detectors, calibrated predictors, and explainable ML workflows using PyTorch, Transformers, and scikit-learn.',
  },
  {
    title: 'Computer Vision & 3D Data',
    summary:
      'I train vision models for degraded weather roads, simulate quantized INT8 inference speed, and pair them with Three.js spatial views.',
  },
  {
    title: 'Cloud Systems & Security',
    summary:
      'I engineer multi-region autoscalers, browser extension threat analyzers, cryptographic voting suites, and static prompt-injection compilers.',
  },
];

const repoLink = (dir: string) => `https://github.com/${GITHUB_USER}/PROJECTS/tree/main/${dir}`;

export const ENGINEERING_PROJECTS: EngineeringProject[] = [
  {
    id: 'NLP-PROJECT',
    title: 'NeuroSum AI',
    tagline: 'Fact-checked hybrid text summarizer',
    category: 'Deep Learning',
    story:
      'I built a three-stage NLP engine that tackles LLM hallucinations. Instead of letting a language model guess freely, my pipeline extracts key factual sentences first, prunes duplicates, and checks every generated claim against the source.',
    pipeline: 'DistilBERT Extractor -> Redundancy Filter -> Summary Writer -> Claim Fact Checker',
    whatIDid: [
      'I built the GAN-RL salience extractor and wrote the claim-verification scorer to catch unsupported facts.',
      'I added leak-free upload splits for CSV, Excel, TXT, and PDF files so training and validation never mix.',
      'I wired a side-by-side 3-model evaluation benchmark tracking ROUGE and BERTScore with CSV and PDF export.',
    ],
    stack: ['PyTorch', 'Transformers', 'FastAPI', 'React', 'Three.js'],
    highlight: 'Fact-Checked Summarizer',
    image: 'images/proj-nlp.jpg',
    repoUrl: repoLink('NLP-PROJECT'),
  },
  {
    id: 'ML-PROJECT',
    title: 'SalesPulse Forecaster',
    tagline: 'Leak-safe retail demand & loss visualizer',
    category: 'Deep Learning',
    story:
      'I created a demand forecasting workspace that protects time-series data from future leakage while letting me compare linear and tree-based models side by side across shifting promo cycles.',
    pipeline: 'Chronological Split Guard -> Lag Features -> 4-Model Training Bench + Interactive Loss View',
    whatIDid: [
      'I enforced chronological date splits and rolling lag engineering so future prices never leak into training.',
      'I built a live 3D loss manifold in Three.js showing how AdamW and SGD move down optimization valleys.',
      'I added CSV/JSON dataset uploads, correlation heatmaps, and promotional elasticity simulations.',
    ],
    stack: ['scikit-learn', 'Pandas', 'FastAPI', 'Three.js', 'TypeScript'],
    highlight: 'Zero-Leak Forecasting',
    image: 'images/proj-data.jpg',
    repoUrl: repoLink('ML-PROJECT'),
    liveUrl: 'http://127.0.0.1:8012',
  },
  {
    id: 'CV-PROJECT',
    title: 'RoadGuard Vision',
    tagline: 'Monsoon highway hazard & LiDAR perception',
    category: 'Computer Vision',
    story:
      'I trained a road perception engine designed for messy weather—spotting flooded potholes, stray obstacles, and vehicles under heavy monsoon glare and fog.',
    pipeline: 'Weather Stress Generator -> Hazard Detector + 3D Point-Cloud View -> Edge INT8 Profiler',
    whatIDid: [
      'I built synthetic fog and rain-glare test generators alongside direct road-photo hazard inspection.',
      'I created an interactive 3D LiDAR point-cloud view where you inspect obstacle distance and confidence.',
      'I added a hardware profiler comparing frame rates and latency across FP32, FP16, and INT8 precision.',
    ],
    stack: ['FastAPI', 'Pillow', 'scikit-learn', 'Three.js', 'React'],
    highlight: '154 FPS INT8 Profiler',
    image: 'images/proj-vision.jpg',
    repoUrl: repoLink('CV-PROJECT'),
    liveUrl: 'http://127.0.0.1:8002',
  },
  {
    id: 'AI-PROJECT',
    title: 'TriageMind Dispatch',
    tagline: 'Explainable emergency triage & flood routing',
    category: 'Deep Learning',
    story:
      'I built an emergency dispatch assistant that pairs transparent production rules with real-time A* pathfinding to route ambulances around flooded city junctions.',
    pipeline: 'Rule-Chain Engine -> Step-by-Step Trace -> Dynamic A* Route Finder',
    whatIDid: [
      'I wrote the forward-chaining certainty engine so every triage score shows the exact rules that triggered.',
      'I coded obstacle-aware A* ambulance routing paired with a live 3D rescue path preview.',
      'I included patient dataset exploration, classifier benchmarks, and batch anomaly detection.',
    ],
    stack: ['Python', 'FastAPI', 'scikit-learn', 'Three.js'],
    highlight: 'Explainable A* Routing',
    image: 'images/proj-nlp.jpg',
    repoUrl: repoLink('AI-PROJECT'),
    liveUrl: 'http://127.0.0.1:8009',
  },
  {
    id: 'CLOUD-PROJECT',
    title: 'DisasterMesh Cloud',
    tagline: 'Multi-region failover & carbon-aware autoscaler',
    category: 'Cloud & Security',
    story:
      'I engineered a cloud failover simulator that keeps emergency SOS workloads alive during regional outages by shifting traffic dynamically toward healthy, lower-carbon zones.',
    pipeline: 'Severity Classifier -> Multi-Region Traffic Router -> Predictive Pod Scaler',
    whatIDid: [
      'I built an interactive 3D zone view where I can knock regions offline and watch failover recover live.',
      'I compared predictive vs reactive scaling across latency, cost savings, SLA misses, and carbon output.',
      'I backed the simulator with JSON document persistence and automated FastAPI test coverage.',
    ],
    stack: ['FastAPI', 'NumPy', 'scikit-learn', 'Three.js', 'GLSL'],
    highlight: 'Carbon-Aware Failover',
    image: 'images/proj-cloud.jpg',
    repoUrl: repoLink('CLOUD-PROJECT'),
    liveUrl: 'http://127.0.0.1:8001',
  },
  {
    id: 'FODS-PROJECT',
    title: 'ClimaPulse Twin',
    tagline: 'Hydro-climate rainfall & flood basin modeler',
    category: 'Computer Vision',
    story:
      'I created a hydrological forecasting tool that models how sudden monsoon rainstorms raise river stages across urban catchment basins.',
    pipeline: 'Data Cleaning & Imputation -> Rainfall Regression -> 3D Flood Basin Terrain',
    whatIDid: [
      'I built a vertex-displaced 3D water basin where sliders raise storm intensity and water levels live.',
      'I added seasonal extreme-rain spike diagnostics and runoff What-If scenario testing.',
      'I wired CSV uploads for skewness, distribution histograms, and feature correlation heatmaps.',
    ],
    stack: ['Pandas', 'SciPy', 'scikit-learn', 'FastAPI', 'Three.js'],
    highlight: '3D Catchment Flood Twin',
    image: 'images/proj-data.jpg',
    repoUrl: repoLink('FODS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8003',
  },
  {
    id: 'CN-PROJECT',
    title: 'NetSentinel ZeroTrust',
    tagline: 'Encrypted traffic anomaly detector & OSPF lab',
    category: 'Cloud & Security',
    story:
      'I built a network defense workbench that flags SYN floods and high-entropy encrypted exfiltration flows while computing minimum-congestion OSPF routes.',
    pipeline: 'Flow Feature Classifier -> Subnet Planner -> Congestion-Weighted OSPF',
    whatIDid: [
      'I trained flow models using packet rate, SYN ratio, and Shannon TLS entropy alongside CIDR planning.',
      'I built a 3D live packet view separating clean traffic from deflected threat streams.',
      'I added batch NetFlow anomaly sweeps and persisted telemetry inspection.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'Three.js', 'React'],
    highlight: 'TLS Entropy Defense',
    image: 'images/proj-cloud.jpg',
    repoUrl: repoLink('CN-PROJECT'),
    liveUrl: 'http://127.0.0.1:8007',
  },
  {
    id: 'TINS-PROJECT',
    title: 'ExtensionWatch AI',
    tagline: 'Malicious Chrome extension scanner',
    category: 'Cloud & Security',
    story:
      'I developed a security auditor that unpacks Chrome extensions and catches hidden credential theft, DOM keylogging, and obfuscated data leaks.',
    pipeline: 'Static Code & Entropy Audit -> Dynamic Sandbox Traps -> SHAP Risk Score',
    whatIDid: [
      'I combined static AST permission checks with dynamic honeytoken traps for suspicious scripts.',
      'I backed each 0–100 risk rating with SHAP explanations stored cleanly in SQLite history.',
      'I packaged an accompanying Chrome extension popup UI connected to the Flask scanner.',
    ],
    stack: ['Flask', 'scikit-learn', 'SQLite', 'Three.js', 'Chrome MV3'],
    highlight: 'Static + Sandbox Audit',
    image: 'images/proj-cloud.jpg',
    repoUrl: repoLink('TINS-PROJECT'),
    liveUrl: 'http://127.0.0.1:5001',
  },
  {
    id: 'CNS-PROJECT',
    title: 'CryptoVote Guard',
    tagline: 'Auditable encrypted electronic voting app',
    category: 'Cloud & Security',
    story:
      'I built an end-to-end cryptographic voting platform where ballots remain sealed under RSA and AES keys until closing time, while voters verify their receipts independently.',
    pipeline: 'OTP Identity Gate -> RSA-2048 Ballot Seal -> Hash Receipt Chain -> Authority Tally',
    whatIDid: [
      'I implemented blind-at-rest RSA-2048 OAEP vote sealing with signed cryptographic voter receipts.',
      'I protected authority keys using PBKDF2-HMAC-SHA256 (600k iterations) and AES-256-GCM wrapping.',
      'I verified the full flow with 56 automated pytest security tests.',
    ],
    stack: ['Flask', 'PyCryptodome', 'SQLAlchemy', 'Pytest'],
    highlight: '56 Verified Security Tests',
    image: 'images/proj-cloud.jpg',
    repoUrl: repoLink('CNS-PROJECT'),
    liveUrl: 'http://127.0.0.1:5002',
  },
  {
    id: 'COMPILER-PROJECT',
    title: 'PromptShield Compiler',
    tagline: 'Static taint guardrail for agent prompts',
    category: 'Cloud & Security',
    story:
      'I wrote a domain-specific static analyzer that tokenizes and parses agent prompt scripts to block unsanitized user inputs from reaching tool execution sinks.',
    pipeline: 'Lexer -> Recursive Parser -> Symbol Table -> Taint-Flow Pass',
    whatIDid: [
      'I implemented the complete lexer, parser, symbol table, 3-address IR emitter, and taint checker.',
      'I linked compilation pass/fail states to a responsive 3D syntax visualizer.',
      'I added an injection dataset explorer and a 4-model guardrail classification benchmark.',
    ],
    stack: ['Python', 'FastAPI', 'React', 'Three.js', 'scikit-learn'],
    highlight: 'AST Taint Guardrail',
    image: 'images/proj-nlp.jpg',
    repoUrl: repoLink('COMPILER-PROJECT'),
    liveUrl: 'http://127.0.0.1:8010',
  },
  {
    id: 'DBMS-PROJECT',
    title: 'QueryMind Studio',
    tagline: 'Natural language to SQL & query plan tuner',
    category: 'Systems & Simulation',
    story:
      'I created an interactive SQL workbench that converts plain English questions into safe read-only queries, inspects index usage via EXPLAIN plans, and demonstrates ACID rollbacks.',
    pipeline: 'NL-to-SQL Parser -> Read-Only SQLite Sandbox -> EXPLAIN Analyzer',
    whatIDid: [
      'I built the NL-to-SQL translator alongside a live rollback transaction proof endpoint.',
      'I created a 3D B+Tree visual showing how indexed lookups beat full-table scans.',
      'I paired query telemetry with workload exploration and SLA-breach prediction.',
    ],
    stack: ['FastAPI', 'SQLite', 'scikit-learn', 'Three.js', 'React'],
    highlight: 'NL-to-SQL + ACID Lab',
    image: 'images/proj-systems.jpg',
    repoUrl: repoLink('DBMS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8006',
  },
  {
    id: 'DSA-PROJECT',
    title: 'GridBalance Engine',
    tagline: 'Smart microgrid flow & knapsack optimizer',
    category: 'Systems & Simulation',
    story:
      'I engineered a power routing optimizer combining Dijkstra minimum-loss paths, Edmonds-Karp max-flow capacity planning, and 0/1 Knapsack peak-shaving.',
    pipeline: 'Dijkstra Pathing -> Max-Flow Solver -> 0/1 Knapsack Dispatch',
    whatIDid: [
      'I coded the graph flow and knapsack solvers plus live empirical runtime scaling charts.',
      'I wired 3D substation clicking directly to live source/destination rerouting.',
      'I included grid overload ML predictors and node anomaly sweeps.',
    ],
    stack: ['FastAPI', 'Python', 'React', 'Three.js'],
    highlight: 'Graph Flow & DP Solver',
    image: 'images/proj-systems.jpg',
    repoUrl: repoLink('DSA-PROJECT'),
    liveUrl: 'http://127.0.0.1:8004',
  },
  {
    id: 'OS-PROJECT',
    title: 'SchedulAI Kernel',
    tagline: 'ML CPU scheduler & deadlock safety simulator',
    category: 'Systems & Simulation',
    story:
      'I built a kernel scheduling simulator comparing ML-estimated Shortest Job First against FCFS and Round Robin alongside LRU/Optimal page replacement and deadlock checks.',
    pipeline: 'ML Burst Estimator -> Scheduler Trace -> Banker Deadlock Matrix',
    whatIDid: [
      'I implemented CPU turnaround comparisons and resident memory page-fault trace charts.',
      'I added an interactive Banker safety-sequence verifier with a 3D multi-core chip view.',
      'I trained burst-time classifiers inside the built-in kernel trace workbench.',
    ],
    stack: ['FastAPI', 'NumPy', 'scikit-learn', 'Three.js', 'React'],
    highlight: 'ML Scheduler + Deadlock',
    image: 'images/proj-systems.jpg',
    repoUrl: repoLink('OS-PROJECT'),
    liveUrl: 'http://127.0.0.1:8005',
  },
  {
    id: 'SE-PROJECT',
    title: 'ReleaseGuard AI',
    tagline: 'Pull-request regression gate & delivery metrics',
    category: 'Systems & Simulation',
    story:
      'I created a release safety predictor that estimates post-merge regression risk from PR size, code churn, complexity, and test coverage before deploying.',
    pipeline: 'PR Risk Classifier -> Effort Estimator -> Microservice Blast Map',
    whatIDid: [
      'I built the pull-request merge gate, effort estimator, and change-failure rate model.',
      'I linked service dependency risk scores to an interactive 3D release cluster view.',
      'I added PR complexity dataset diagnostics and rollback forecasting.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'React', 'Three.js', 'TypeScript'],
    highlight: 'Predictive Merge Gate',
    image: 'images/proj-systems.jpg',
    repoUrl: repoLink('SE-PROJECT'),
    liveUrl: 'http://127.0.0.1:8008',
  },
  {
    id: 'BEEE-PROJECT',
    title: 'MicrogridSense AI',
    tagline: 'Harmonic power-fault classifier & solar tracker',
    category: 'Systems & Simulation',
    story:
      'I built an electrical telemetry tool that detects inverter harmonic faults from RMS voltage and distortion readings alongside solar MPPT tracking.',
    pipeline: 'Harmonic Feature Extractor -> Fault Classifier -> Solar MPPT Estimator',
    whatIDid: [
      'I trained the power-quality fault classifier and implemented solar MPPT & circuit solvers.',
      'I created volumetric 3D 3-phase coils that respond to live voltage and distortion sliders.',
      'I wired telemetry CSV inspection, anomaly flagging, and persistent scan records.',
    ],
    stack: ['FastAPI', 'scikit-learn', 'Three.js', 'React'],
    highlight: '3-Phase Fault Detector',
    image: 'images/proj-systems.jpg',
    repoUrl: repoLink('BEEE-PROJECT'),
    liveUrl: 'http://127.0.0.1:8011',
  },
];
