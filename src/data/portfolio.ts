export interface ProjectMetric {
  label: string;
  value: string;
  accent?: "terracotta" | "sage" | "ochre";
}

export interface ProjectArchitectureStep {
  stage: string;
  module: string;
  detail: string;
  tensorShape?: string;
}

export interface ProjectData {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  status: string;
  accent: "terracotta" | "sage" | "ochre";
  tags: string[];
  summary: string;
  highlights: string[];
  metrics: ProjectMetric[];
  datasetAudit: string;
  evalSplit: string;
  architecture: ProjectArchitectureStep[];
  simulatorType: "resqnet" | "ndi" | "fakeddit" | "mlsuite";
  gridSpan: string;
}

export const CANDIDATE = {
  name: "Aviral Jain",
  shortName: "AJ",
  headline:
    "Data Science Undergraduate | Applied Machine Learning, NLP & Multimodal AI",
  thesis:
    "Engineering leakage-resistant ML pipelines, interpretable NLP diagnostics, and multimodal inference systems grounded in rigorous data auditing.",
  location: "Bhopal, Madhya Pradesh, India",
  email: "jainaviral511@gmail.com",
  phone: "+91-7987228569",
  github: "https://github.com/Aviraljain15",
  githubHandle: "Aviraljain15",
  linkedin: "https://www.linkedin.com/in/aviral-jain15/",
  linkedinHandle: "aviral-jain15",
  leetcode: "https://leetcode.com/u/avi_jain15/",
  leetcodeHandle: "avi_jain15",
  bio: "B.Tech Data Science student specializing in Machine Learning, NLP, and Multimodal AI. Experienced in developing end-to-end ML pipelines, feature engineering, leakage-resistant model evaluation, and REST API integration. Built applied ML systems and research prototypes across disaster detection, cognitive-risk analysis, and misinformation detection.",
  availability: "Open to ML / AI Research & Engineering Internships",
};

export const HERO_METRICS = [
  {
    value: "96.3%",
    label: "ResQNet Val Accuracy",
    sub: "11,623 images • 7 classes",
    accent: "sage" as const,
  },
  {
    value: "292",
    label: "Patient-Level NDI Split",
    sub: "234 train / 58 test • 0 leakage",
    accent: "terracotta" as const,
  },
  {
    value: "400+",
    label: "LeetCode Solved",
    sub: "Handle: avi_jain15",
    accent: "ochre" as const,
  },
  {
    value: "2,100+",
    label: "Hacksagon 2026 Pool",
    sub: "National Finalist",
    accent: "ochre" as const,
  },
];

export const PROJECTS: ProjectData[] = [
  {
    id: "resqnet",
    code: "SYS-01 // MULTIMODAL CV + NLP",
    title: "ResQNet — Multimodal Disaster Detection & Severity Assessment System",
    subtitle: "Emergency Triage & Media Authenticity Pipeline",
    status: "HACKSAGON 2026 Finalist",
    accent: "sage",
    tags: [
      "Computer Vision",
      "Multimodal AI",
      "FastAPI",
      "CLIP",
      "MobileNetV2",
      "OpenCV",
    ],
    summary:
      "End-to-end multimodal emergency intelligence system combining visual disaster classification, CLIP authenticity gating, TF-IDF text filtering, and temporal video severity curves.",
    highlights: [
      "Achieved 96.3% validation accuracy by fine-tuning MobileNetV2 on 11,623 images across 7 disaster categories.",
      "Built a multimodal inference pipeline integrating CLIP-based image authenticity filtering and TF-IDF text classification to filter out misleading/irrelevant disaster media.",
      "Engineered modular FastAPI REST endpoints and video inference pipelines with temporal severity trend analysis for emergency response coordination.",
    ],
    metrics: [
      { label: "Val Accuracy", value: "96.3%", accent: "sage" },
      { label: "Dataset Scale", value: "11,623 imgs", accent: "ochre" },
      { label: "Disaster Classes", value: "7", accent: "terracotta" },
    ],
    datasetAudit:
      "Audited 11,623 disaster images across 7 emergency classes, paired with CLIP zero-shot image-text alignment gating and TF-IDF contextual filters to reject off-topic or recycled media.",
    evalSplit:
      "Stratified validation split across all 7 disaster categories with temporal frame-sampling evaluation on video streams via OpenCV.",
    architecture: [
      {
        stage: "01. Media Ingestion",
        module: "OpenCV Frame Sampler + Text Tokenizer",
        detail:
          "Extracts key frames from emergency feeds and normalizes accompanying report captions.",
        tensorShape: "[B, 3, 224, 224]",
      },
      {
        stage: "02. Authenticity Gate",
        module: "CLIP ViT Alignment + TF-IDF Classifier",
        detail:
          "Scores image-text semantic congruence and filters misleading or irrelevant disaster posts.",
        tensorShape: "cos(v_img, v_txt) ∈ [-1, 1]",
      },
      {
        stage: "03. Hazard Classifier",
        module: "Fine-tuned MobileNetV2",
        detail:
          "Classifies verified feeds across 7 disaster categories at 96.3% validation accuracy.",
        tensorShape: "logits ∈ ℝ⁷",
      },
      {
        stage: "04. Severity API",
        module: "FastAPI REST + Temporal Trend Engine",
        detail:
          "Aggregates frame-level confidence trajectories into actionable severity curves for responders.",
        tensorShape: "JSON / REST",
      },
    ],
    simulatorType: "resqnet",
    gridSpan: "lg:col-span-7",
  },
  {
    id: "ndi",
    code: "RES-02 // COGNITIVE NLP + XAI",
    title: "Narrative Degradation Index (NDI) — Cognitive-Risk NLP Research Prototype",
    subtitle: "Interpretable Linguistic Biomarkers on Speech Transcripts",
    status: "Ongoing Research",
    accent: "terracotta",
    tags: [
      "NLP Research",
      "Healthcare AI",
      "spaCy",
      "Sentence Transformers",
      "XGBoost",
      "SHAP",
    ],
    summary:
      "Leakage-free cognitive-risk modeling framework translating speech transcripts into 16 quantitative linguistic features with patient-level evaluation and SHAP attributions.",
    highlights: [
      "Designed a 16-feature linguistic framework quantifying lexical diversity, syntactic complexity, referential coherence, disfluencies, and information density from speech transcripts.",
      "Established a strict patient-level evaluation split covering 292 patients (234 train / 58 test) on the Pitt Cookie Theft dataset to eliminate subject-level data leakage.",
      "Developing an interpretable cognitive-risk assessment pipeline combining linguistic feature extraction, XGBoost, and SHAP explainability.",
    ],
    metrics: [
      { label: "Feature Framework", value: "16 dims", accent: "terracotta" },
      { label: "Cohort Size", value: "292 patients", accent: "sage" },
      { label: "Strict Split", value: "234 / 58", accent: "ochre" },
    ],
    datasetAudit:
      "Audited longitudinal speaker identifiers in the Pitt Cookie Theft corpus to prevent multiple recordings from the same participant from straddling train and test folds.",
    evalSplit:
      "Strict patient-grouped split: 234 training patients / 58 held-out test patients across 292 total subjects.",
    architecture: [
      {
        stage: "01. Transcript Parsing",
        module: "spaCy Dependency & POS Pipeline",
        detail:
          "Tokenizes speech transcripts, extracting syntactic parse depth, clause ratios, and disfluency markers.",
        tensorShape: "Doc → Tree",
      },
      {
        stage: "02. Semantic Coherence",
        module: "Sentence Transformers",
        detail:
          "Computes adjacent-utterance cosine coherence and information unit coverage.",
        tensorShape: "[N_utt, 384]",
      },
      {
        stage: "03. 16-Feature Vector",
        module: "Linguistic Feature Extractor",
        detail:
          "Encodes lexical diversity, referential coherence, syntactic complexity, disfluencies, and information density.",
        tensorShape: "x ∈ ℝ¹⁶",
      },
      {
        stage: "04. Interpretable Risk",
        module: "XGBoost + SHAP Attributions",
        detail:
          "Produces Narrative Degradation Index scores accompanied by per-feature SHAP explanations.",
        tensorShape: "φ_i ∈ ℝ¹⁶",
      },
    ],
    simulatorType: "ndi",
    gridSpan: "lg:col-span-5",
  },
  {
    id: "fakeddit",
    code: "RES-03 // DATA AUDITING + MISINFO",
    title: "Multimodal Fake News Detection — Leakage-Resistant Research Project",
    subtitle: "Uncovering Subreddit-Label Spurious Correlations in Fakeddit",
    status: "Ongoing Research",
    accent: "ochre",
    tags: [
      "Misinformation AI",
      "Data Auditing",
      "Scikit-learn",
      "TF-IDF",
      "Computer Vision",
    ],
    summary:
      "Systematic audit of benchmark misinformation datasets exposing subreddit source leakage, anchored by a clean TF-IDF + Logistic Regression baseline and cross-modal fusion study.",
    highlights: [
      "Audited the Fakeddit dataset and uncovered strong subreddit-label correlations, exposing hidden source leakage that artificially inflates standard benchmark accuracy.",
      "Established a clean TF-IDF + Logistic Regression baseline achieving 83.35% validation accuracy and 0.8284 macro-F1.",
      "Investigating leakage-resistant evaluation protocols and cross-modal text-image fusion to measure true generalization in multimodal learning.",
    ],
    metrics: [
      { label: "Clean Val Acc", value: "83.35%", accent: "ochre" },
      { label: "Macro-F1", value: "0.8284", accent: "sage" },
      { label: "Audit Target", value: "Fakeddit", accent: "terracotta" },
    ],
    datasetAudit:
      "Identified deterministic or near-deterministic subreddit-to-veracity mappings in Fakeddit metadata that let naive models memorize community style rather than verify claims.",
    evalSplit:
      "Clean TF-IDF + Logistic Regression baseline benchmarked alongside subreddit-debiased evaluation splits to isolate genuine semantic generalization.",
    architecture: [
      {
        stage: "01. Source Audit",
        module: "Subreddit Mutual Information Scan",
        detail:
          "Quantifies spurious correlation between origin community metadata and ground-truth labels.",
        tensorShape: "I(Subreddit; Y)",
      },
      {
        stage: "02. Clean Text Baseline",
        module: "TF-IDF + Logistic Regression",
        detail:
          "Establishes an uninflated benchmark at 83.35% validation accuracy and 0.8284 macro-F1.",
        tensorShape: "Sparse [N, V]",
      },
      {
        stage: "03. Debiased Splitting",
        module: "Leakage-Resistant Protocol",
        detail:
          "Evaluates cross-community generalization under held-out source distributions.",
        tensorShape: "Split_clean",
      },
      {
        stage: "04. Cross-Modal Fusion",
        module: "Text-Image Representation Alignment",
        detail:
          "Tests whether visual signals improve robustness when text-only shortcuts are removed.",
        tensorShape: "z_text ⊕ z_img",
      },
    ],
    simulatorType: "fakeddit",
    gridSpan: "lg:col-span-5",
  },
  {
    id: "mlsuite",
    code: "ENG-04 // APPLIED ML SUITE",
    title:
      "Applied Machine Learning Suite — Main Flow Services and Technologies Pvt. Ltd.",
    subtitle: "8 End-to-End ML Pipelines Across 10 Datasets",
    status: "Production Track",
    accent: "sage",
    tags: [
      "End-to-End ML",
      "Time-Series",
      "ARIMA",
      "Feature Engineering",
      "Scikit-learn",
    ],
    summary:
      "Comprehensive suite of 8 applied machine learning workflows spanning supervised prediction, unsupervised clustering, NLP sentiment classification, and ARIMA forecasting.",
    highlights: [
      "Completed 8 end-to-end ML projects across 10 datasets, spanning regression, classification, clustering, NLP sentiment analysis, and ARIMA-based time-series forecasting.",
      "Executed systematic EDA, feature engineering, dimensionality reduction (PCA), hyperparameter tuning (GridSearchCV), and cross-validation.",
    ],
    metrics: [
      { label: "Projects Built", value: "8", accent: "sage" },
      { label: "Datasets", value: "10", accent: "ochre" },
      { label: "Tuning", value: "GridSearchCV", accent: "terracotta" },
    ],
    datasetAudit:
      "Standardized exploratory data analysis, missing-value imputation, outlier diagnostics, and stationarity checks across 10 heterogeneous tabular, text, and temporal datasets.",
    evalSplit:
      "k-Fold Cross-Validation with GridSearchCV parameter sweeps and rolling-origin validation for ARIMA time-series horizons.",
    architecture: [
      {
        stage: "01. Exploratory EDA",
        module: "Pandas + NumPy + Matplotlib",
        detail:
          "Profiles distributions, correlations, and temporal stationarity across 10 datasets.",
        tensorShape: "Table [N, D]",
      },
      {
        stage: "02. Feature Engineering",
        module: "Scaling + PCA Reduction",
        detail:
          "Applies domain transformations and principal component analysis to compress correlated features.",
        tensorShape: "[N, k]",
      },
      {
        stage: "03. Model Optimization",
        module: "Scikit-learn + GridSearchCV",
        detail:
          "Systematically tunes regression, classification, clustering, and sentiment estimators via CV.",
        tensorShape: "CV(θ*)",
      },
      {
        stage: "04. Temporal Modeling",
        module: "ARIMA Forecasting",
        detail:
          "Models autoregressive and moving-average dynamics for time-series prediction tasks.",
        tensorShape: "ARIMA(p,d,q)",
      },
    ],
    simulatorType: "mlsuite",
    gridSpan: "lg:col-span-7",
  },
];

export interface SkillToken {
  id: string;
  label: string;
  domain: "ML & Vision" | "NLP & XAI" | "Data & Stats" | "Backend & Core";
  accent: "terracotta" | "sage" | "ochre";
}

export const SKILL_TOKENS: SkillToken[] = [
  { id: "python", label: "Python", domain: "Backend & Core", accent: "ochre" },
  { id: "sql", label: "SQL", domain: "Backend & Core", accent: "ochre" },
  { id: "sklearn", label: "Scikit-learn", domain: "ML & Vision", accent: "sage" },
  { id: "tf", label: "TensorFlow", domain: "ML & Vision", accent: "sage" },
  { id: "xgboost", label: "XGBoost", domain: "ML & Vision", accent: "sage" },
  { id: "mobilenet", label: "MobileNetV2", domain: "ML & Vision", accent: "sage" },
  { id: "clip", label: "CLIP", domain: "ML & Vision", accent: "sage" },
  { id: "opencv", label: "OpenCV", domain: "ML & Vision", accent: "sage" },
  { id: "hf", label: "Hugging Face", domain: "ML & Vision", accent: "sage" },
  { id: "spacy", label: "spaCy", domain: "NLP & XAI", accent: "terracotta" },
  {
    id: "st",
    label: "Sentence Transformers",
    domain: "NLP & XAI",
    accent: "terracotta",
  },
  { id: "tfidf", label: "TF-IDF", domain: "NLP & XAI", accent: "terracotta" },
  { id: "shap", label: "SHAP", domain: "NLP & XAI", accent: "terracotta" },
  {
    id: "ling",
    label: "16-Feature NLP",
    domain: "NLP & XAI",
    accent: "terracotta",
  },
  { id: "pandas", label: "Pandas", domain: "Data & Stats", accent: "ochre" },
  { id: "numpy", label: "NumPy", domain: "Data & Stats", accent: "ochre" },
  { id: "pca", label: "PCA", domain: "Data & Stats", accent: "ochre" },
  { id: "arima", label: "ARIMA", domain: "Data & Stats", accent: "ochre" },
  {
    id: "leakage",
    label: "Leakage-Free Eval",
    domain: "Data & Stats",
    accent: "terracotta",
  },
  { id: "fastapi", label: "FastAPI", domain: "Backend & Core", accent: "sage" },
  { id: "flask", label: "Flask", domain: "Backend & Core", accent: "sage" },
  {
    id: "rest",
    label: "REST APIs",
    domain: "Backend & Core",
    accent: "sage",
  },
  {
    id: "leetcode",
    label: "400+ LeetCode",
    domain: "Backend & Core",
    accent: "ochre",
  },
  {
    id: "iitm",
    label: "IIT Madras BS",
    domain: "Data & Stats",
    accent: "terracotta",
  },
];

export const SKILL_MATRIX = [
  {
    category: "Languages",
    accent: "ochre" as const,
    items: ["Python", "SQL"],
  },
  {
    category: "Machine Learning & Vision",
    accent: "sage" as const,
    items: [
      "Scikit-learn",
      "TensorFlow",
      "XGBoost",
      "CNNs",
      "MobileNetV2",
      "CLIP",
      "OpenCV",
      "Hugging Face",
    ],
  },
  {
    category: "NLP & Explainable AI",
    accent: "terracotta" as const,
    items: [
      "spaCy",
      "Sentence Transformers",
      "TF-IDF",
      "SHAP",
      "Linguistic Feature Engineering",
    ],
  },
  {
    category: "Data Science & Forecasting",
    accent: "ochre" as const,
    items: [
      "Pandas",
      "NumPy",
      "Matplotlib",
      "PCA",
      "ARIMA Time-Series Forecasting",
      "Leakage-Resistant Evaluation",
    ],
  },
  {
    category: "Backend & Engineering Tools",
    accent: "sage" as const,
    items: ["FastAPI", "Flask", "REST APIs", "Git", "GitHub", "Jupyter", "VS Code"],
  },
  {
    category: "CS Fundamentals",
    accent: "terracotta" as const,
    items: [
      "Data Structures & Algorithms (400+ LeetCode)",
      "OOP",
      "DBMS",
      "Operating Systems",
    ],
  },
];

export const ACHIEVEMENTS = [
  {
    id: "bgi",
    badge: "WINNER",
    year: "Hackathon Win",
    title: "BGI Hackathon — MKisans",
    subtitle: "Agricultural Demand & Mandi Price Forecasting",
    accent: "ochre" as const,
    description:
      "Built MKisans, an agricultural analytics solution focused on mandi demand analysis and price/demand forecasting.",
    metric: "1st Place",
  },
  {
    id: "hacksagon",
    badge: "FINALIST",
    year: "2026",
    title: "HACKSAGON 2026 — ABV-IIITM Gwalior",
    subtitle: "ResQNet Emergency Coordination Platform",
    accent: "sage" as const,
    description:
      "Built ResQNet, a disaster coordination and emergency response platform; selected as a finalist among teams from 2,100+ registrations.",
    metric: "2,100+ Teams",
  },
  {
    id: "cih",
    badge: "FINALIST",
    year: "2026",
    title: "Central India Hackathon 2026 — SCET Nagpur",
    subtitle: "Maternal Healthcare Triage & Routing",
    accent: "terracotta" as const,
    description:
      "Developed a priority-based hospital triage and routing system for maternal healthcare.",
    metric: "National Finalist",
  },
  {
    id: "leetcode",
    badge: "ALGORITHMS",
    year: "Ongoing",
    title: "Competitive Programming — LeetCode (avi_jain15)",
    subtitle: "Arrays, Strings, Trees, Recursion & DP",
    accent: "ochre" as const,
    description:
      "400+ algorithmic problems solved across Arrays, Strings, Trees, Recursion, and Dynamic Programming.",
    metric: "400+ Solved",
  },
];

export const EDUCATION = [
  {
    id: "oist",
    institution: "Oriental Institute of Science & Technology (OIST), Bhopal",
    degree: "B.Tech in Data Science",
    period: "2024 – 2028",
    accent: "sage" as const,
    detail:
      "Core focus on Machine Learning, Natural Language Processing, Multimodal AI, Data Structures & Algorithms, DBMS, and Operating Systems.",
  },
  {
    id: "iitm",
    institution: "Indian Institute of Technology Madras (IIT Madras)",
    degree: "BS in Data Science and Applications",
    period: "Foundation Level • 2025",
    accent: "terracotta" as const,
    detail:
      "Completed Foundation Level; earned Grade A in Programming in Python and English II (2025).",
  },
];
