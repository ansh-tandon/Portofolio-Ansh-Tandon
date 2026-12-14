// Everything on the site comes from this file. Edit here, not in the components.

export const profile = {
  name: 'Ansh Tandon',
  role: 'Software Engineer (AI)',
  tagline: 'I build software that listens and answers: real-time voice agents, multi-agent LangGraph workflows and hybrid RAG, running in production.',
  location: 'Hyderabad, India',
  photo: 'ansh.jpg',
  portrait: 'ansh-portrait.jpg', // pre-cropped and sharpened from photo; use this wherever the face is shown
  email: 'anshtandon1503@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/ansh-tandon-a94639221/',
    github: 'https://github.com/ansh-tandon',
    medium: 'https://medium.com/@anshtandon1503',
    resume: 'Ansh_Tandon_Resume.pdf'
  },
  stats: [
    { value: '580 ms', label: 'p95 voice-agent latency' },
    { value: '5.03M', label: 'rows migrated in ~5 min' },
    { value: '9.51', label: 'B.Tech CGPA, SRM' },
    { value: '2×', label: 'Employee of the Month' }
  ]
}

// Two versions of each logo:
//  `logo`  - shown in one colour (CSS mask) on the dark page; `ratio` is its width / height,
//            `scale` evens out how heavy each mark looks at the same height.
//  `color` - the real brand colours, shown on a white tile; `colorRatio` is its width / height.
export const orgs = {
  valuelabs: { name: 'ValueLabs', logo: 'logos/valuelabs.svg', ratio: 5.39, scale: 0.82, color: 'logos/valuelabs-color.svg', colorRatio: 5.08, url: 'https://www.valuelabs.com' },
  ibm: { name: 'IBM', logo: 'logos/ibm.svg', ratio: 2.68, scale: 1, color: 'logos/ibm.svg', colorRatio: 2.68, url: 'https://www.ibm.com' },
  hyperverge: { name: 'HyperVerge', logo: 'logos/hyperverge.png', ratio: 6, scale: 0.74, color: 'logos/hyperverge.png', colorRatio: 6, url: 'https://hyperverge.co' },
  iiitdwd: { name: 'IIIT Dharwad', logo: 'logos/iiitdwd.svg', ratio: 1, scale: 1.45, color: 'logos/iiitdwd.svg', colorRatio: 1, url: 'https://www.iiitdwd.ac.in' },
  srm: { name: 'SRM Institute of Science and Technology', short: 'SRM IST', logo: 'logos/srm.png', ratio: 2.08, scale: 1.3, color: 'logos/srm-color.png', colorRatio: 2.96, url: 'https://www.srmist.edu.in' }
}

// The org behind a track, read from its artist line ("ValueLabs", "M.Tech thesis · IIIT Dharwad").
export function orgFor (artist = '') {
  return Object.values(orgs).find(o => artist.includes(o.name)) || null
}

// The career timeline. Dates are from the résumé; `to: null` means it is still going.
// `track` is the work the lane plays when clicked.
export const career = [
  {
    org: 'valuelabs', kind: 'work', where: 'Hyderabad', track: 'voice-agent', award: '2× Employee of the Month',
    clips: [
      { role: 'SDE Intern', short: 'Intern', from: '2024-12', to: '2025-06' },
      { role: 'Software Engineer (AI)', short: 'Engineer (AI)', from: '2025-06', to: null }
    ]
  },
  { org: 'ibm', kind: 'work', where: 'Bangalore', track: 'ibm-qa', clips: [{ role: 'Technical Specialist', from: '2024-06', to: '2024-08' }] },
  { org: 'hyperverge', kind: 'work', where: 'Remote', track: 'liveness', clips: [{ role: 'Machine Learning Intern', from: '2024-02', to: '2024-07' }] },
  { org: 'iiitdwd', kind: 'study', where: 'Dharwad', track: 'polyglot', clips: [{ role: 'M.Tech, Data Science & AI', from: '2026-01', to: '2028-01', label: '2026 – 2028' }] },
  { org: 'srm', kind: 'study', where: 'Chennai', track: 'sih', award: 'CGPA 9.51 · Merit scholar', clips: [{ role: 'B.Tech CSE (AI & ML)', from: '2021-08', to: '2025-05' }] }
]

// Each album is a section of the site; each track is one piece of work.
// `metric` fills the duration column; `lyrics` light up line by line while it plays.
export const albums = [
  {
    id: 'work',
    title: 'In Production',
    kind: 'Album',
    years: '2024 – now',
    blurb: 'Two years of putting language models in front of real users at ValueLabs, IBM and HyperVerge.',
    hue: 18,
    tracks: [
      {
        id: 'voice-agent',
        title: 'Real-Time Voice Agent',
        artist: 'ValueLabs',
        metric: '580 ms',
        metricLabel: 'p95 latency over WebRTC (620 ms over Twilio)',
        summary: 'A full-duplex speech-to-speech agent that picks up a phone call and answers in about half a second.',
        lyrics: [
          'Full-duplex streaming on Django Channels, over ASGI and WebSockets',
          'Takes Twilio Media Streams at 8 kHz μ-law, and WebRTC through aiortc',
          'Deepgram streaming STT hears you; Silero VAD lets you barge in mid-sentence',
          'Answers with OpenAI TTS-1 or ElevenLabs, logged through Celery and DRF',
          '60% cheaper, about $0.12 a minute',
          '42% of tier-one calls handled without a human, 30+ sessions at once'
        ],
        credits: ['Django Channels', 'aiortc', 'PyAV / FFmpeg', 'Deepgram', 'Silero VAD', 'Redis', 'Celery']
      },
      {
        id: 'agentic-sales',
        title: 'Agentic Sales Workflows',
        artist: 'ValueLabs',
        metric: '19 nodes',
        metricLabel: 'in the LangGraph entity-research pipeline',
        summary: 'AiDE Sales: a tool-calling assistant and two LangGraph research agents that write reports on their own.',
        lyrics: [
          'A sales assistant making up to 14 tool calls across 8 rounds every turn',
          'Parallel reads, streamed live over FastAPI SSE',
          'Confirm-before-write action cards, so nothing changes without a yes',
          'A 19-node LangGraph pipeline running 11 Tavily searches in parallel',
          '12-section PDF reports delivered over Redis pub/sub',
          'A 22-node stateful research agent on a PostgreSQL checkpointer'
        ],
        credits: ['LangGraph', 'FastAPI SSE', 'Tavily', 'Redis', 'PostgreSQL']
      },
      {
        id: 'hybrid-rag',
        title: 'Hybrid RAG & Deal Coach',
        artist: 'ValueLabs',
        metric: '87.5%',
        metricLabel: 'review agreement, up from 33%',
        summary: 'Retrieval that mixes vectors and keywords, and a deal coach that has to show its evidence.',
        lyrics: [
          'Hybrid RAG on pgvector: 1536-dim HNSW cosine fused with full-text by RRF',
          '1,200-character chunks, and a keyword fallback after 6 seconds',
          'Turn-tainting controls against prompt injection',
          'A four-tier, permission-scoped deal coach over 5,027 lost and 6,204 won deals',
          'Agreement with human reviewers from 33% to 87.5%, with 98.4% of claims grounded',
          'Coach API scaled from 3.4 to 15 requests a second'
        ],
        credits: ['PostgreSQL 16', 'pgvector', 'pg_trgm', 'Evidence-hash caching']
      },
      {
        id: 'crm-migration',
        title: 'CRM Migration',
        artist: 'ValueLabs',
        metric: '5.03M',
        metricLabel: 'rows moved from Salesforce in about 5 minutes',
        summary: 'An incremental Salesforce-to-PostgreSQL pipeline with a cutover you could always undo.',
        lyrics: [
          'Incremental dlt pipeline across 31 Salesforce objects',
          '20K chunks through raw, silver and serving layers',
          'Index guards after every sync',
          '318K accounts and 1.02M contacts among 5.03M rows, in about five minutes',
          'Three reversible cutover switches: legacy, shadow, live',
          'Plus Microsoft Graph (on-behalf-of auth), HubSpot, S3 and Redmine'
        ],
        credits: ['dlt', 'PostgreSQL', 'Microsoft Graph', 'HubSpot', 'AWS S3']
      },
      {
        id: 'llm-gateway',
        title: 'Multi-Provider LLM Gateway',
        artist: 'ValueLabs',
        metric: '65 ms',
        metricLabel: 'worst-case global search, down from 9.5 s',
        summary: 'One hardened gateway in front of OpenAI, Anthropic and Gemini.',
        lyrics: [
          'Provider-agnostic: OpenAI, Anthropic and Gemini behind one door',
          'Circuit breakers (3 failures, 30 seconds out) and automatic failover',
          'Prompt-cache shaping: from 0 to 14,619 of 14,708 tokens cached',
          'Per-user Redis rate limits across 7 ECS Fargate services',
          'About 3,900 tests and golden-set evals; 47/47 scenarios, 280/280 load-test turns',
          'Global search from 9.5 s to about 65 ms over 1.02M contacts'
        ],
        credits: ['AWS ECS Fargate', 'RDS', 'ElastiCache', 'Prometheus', 'GitLab CI']
      },
      {
        id: 'ibm-qa',
        title: 'Auditable Q&A',
        artist: 'IBM',
        metric: '−65%',
        metricLabel: 'p95 latency on repeat questions',
        summary: 'Eight weeks with an enterprise client: answers over 400+ internal SOPs, each one cited.',
        lyrics: [
          'A question-answering microservice over 400+ internal SOPs on IBM Cloud',
          'IBM watsonx.ai foundation models with LangChain',
          'Structured JSON answers, and guards that insist on citing a source',
          'Containerised Python services with Redis caching inside a strict VPC',
          'Repeat-query latency down 65%, manual lookup time down 45%',
          'UAT sign-off from all four client stakeholders'
        ],
        credits: ['Python', 'watsonx.ai', 'LangChain', 'Redis', 'Docker']
      },
      {
        id: 'liveness',
        title: 'Lip-Sync Liveness',
        artist: 'HyperVerge',
        metric: '0.94 AUC',
        metricLabel: 'ROC-AUC against four deepfake systems',
        summary: 'Proving you are real by reading your lips while you say a one-time code.',
        lyrics: [
          'You say a six-digit OTP; the model checks your mouth moved the way it sounds',
          'dlib 68-point landmarks and OpenCV crop the mouth region',
          'AV-HuBERT aligns lips with phonemes through a contrastive cosine-margin loss',
          'Tested against Roop, FaceDancer and Wav2Lip with GAN and ESRGAN',
          '91.4% accuracy, 0.94 ROC-AUC, 6.8% EER on a 105-video set',
          'Shipped on ONNX Runtime at about 320 ms per check'
        ],
        credits: ['PyTorch', 'fairseq', 'AV-HuBERT', 'OpenCV', 'dlib', 'ONNX Runtime']
      }
    ]
  },
  {
    id: 'projects',
    title: 'After Hours',
    kind: 'EP',
    years: '2026',
    blurb: 'A thesis on what Indian languages cost an LLM, and a knowledge graph of the open-source supply chain.',
    hue: 196,
    tracks: [
      {
        id: 'polyglot',
        title: 'Polyglot-Harness',
        artist: 'M.Tech thesis · IIIT Dharwad',
        metric: '2–4×',
        metricLabel: 'token inflation for Indian-language text',
        summary: 'A token-budget-aware LLM inference harness for Hindi, Gujarati and code-mixed text. Open-source Python library.',
        link: 'https://github.com/ansh-tandon',
        lyrics: [
          'Profiled Devanagari, Gujarati and code-mixed Hindi/Gujarati-English input',
          '2–4× more tokens than English, and silent factual failures from naive routing',
          'A transliteration-aware semantic cache that matches Romanised and Devanagari queries in under 18 ms',
          'QLoRA fine-tuning of Qwen-2.5-7B and Llama-3.1-8B, served on vLLM with PagedAttention',
          'Streaming FastAPI gateway with shadow routing and fault-injection tests',
          'OpenTelemetry traces, and cost-versus-faithfulness Pareto fronts from DuckDB'
        ],
        credits: ['Python 3.13', 'vLLM', 'PEFT / TRL', 'FastAPI', 'DuckDB', 'OpenTelemetry', 'React', 'TypeScript']
      },
      {
        id: 'depgraph',
        title: 'DepGraph',
        artist: 'Personal project',
        metric: '0.82',
        metricLabel: 'PR-AUC, up from 0.58',
        summary: 'A knowledge graph of open-source dependencies, and a model of which vulnerabilities get exploited.',
        link: 'https://github.com/ansh-tandon',
        lyrics: [
          'Idempotent Airflow DAGs polling OSV.dev and deps.dev',
          'Packages, versions, maintainers and CVEs as a Neo4j graph',
          'PageRank for blast radius, betweenness for bridges, Louvain for communities',
          'XGBoost and LightGBM with SMOTE in stratified 5-fold CV, tuned by Optuna, explained by SHAP',
          'PR-AUC 0.58 → 0.82, minority recall 46% → 76%, 31% fewer false alarms',
          'MLflow, Evidently drift checks, served under 40 ms p95'
        ],
        credits: ['Airflow', 'Neo4j GDS', 'XGBoost', 'LightGBM', 'SHAP', 'MLflow', 'FastAPI']
      }
    ]
  },
  {
    id: 'bsides',
    title: 'B-Sides',
    kind: 'Compilation',
    years: '2023 – 2026',
    blurb: 'Published papers, hackathons and recognition.',
    hue: 280,
    tracks: [
      {
        id: 'lionsense',
        title: 'LionSense',
        artist: 'Springer · LNEE 2024',
        metric: '86.8%',
        metricLabel: 'lion classification accuracy (75.44% detection)',
        summary: 'Detecting and classifying individual lions with YOLOv5: a model per facial feature, combined into one pipeline.',
        link: 'https://link.springer.com/chapter/10.1007/978-981-97-4654-5_6',
        lyrics: [
          'Lion detection and classification with YOLOv5 and bounding boxes',
          'EfficientNet-B3 pre-trained weights in place of the YOLOv5 defaults',
          'Hand-labelled and annotated lion images for training',
          'Separate models for eyes, ears, nose, whiskers and the full face',
          'Full face and whiskers combined in one pipeline: 86.8% classification, 75.44% detection',
          'Springer, Lecture Notes in Electrical Engineering (AEOTIT), pp. 55–67'
        ],
        credits: ['YOLOv5', 'EfficientNet-B3', 'PyTorch', 'Computer vision']
      },
      {
        id: 'xai',
        title: 'Illuminating the Black Box',
        artist: 'IJACEN · 2024',
        metric: 'Survey',
        metricLabel: 'IJACEN Vol. 12, Issue 3, pp. 21–27',
        summary: 'A survey of explainable AI: how it makes black-box models understandable, where it is used, and where it is heading.',
        link: 'https://ijacen.iraj.in/paperdetails/20639',
        lyrics: [
          'Why deep learning models behave like black boxes',
          'Feature attribution, model visualisation, local and global explanations',
          'Explainability in healthcare diagnostics, finance and law',
          'Transparency against model complexity, privacy and security',
          'Next: standard metrics for explanations, causal inference, user-centred interfaces',
          'International Journal of Advance Computational Engineering and Networking, June 2024'
        ],
        credits: ['XAI', 'Feature attribution', 'SHAP', 'LIME']
      },
      {
        id: 'sih',
        title: 'Smart India Hackathon',
        artist: '2023 · National finalist',
        metric: 'Top 24',
        metricLabel: 'teams nationally',
        summary: 'An end-to-end deployed AI/ML predictive platform.',
        lyrics: ['National finalist, top 24 teams in India', 'An end-to-end, deployed AI/ML predictive platform'],
        credits: ['ML', 'Deployment']
      },
      {
        id: 'smart-campus',
        title: 'Smart Campus Hackathon',
        artist: '2023 · Semi-finalist',
        metric: 'Top 7',
        metricLabel: 'teams',
        summary: 'Real-time multi-person detection and attendance tracking.',
        lyrics: ['Semi-finalist, top 7 teams', 'Automated, real-time multi-person detection and attendance'],
        credits: ['Computer vision']
      },
      {
        id: 'nasscom',
        title: 'Great Academic Challenge',
        artist: 'NASSCOM · 2023',
        metric: 'AQI',
        metricLabel: 'and heat-wave forecasting',
        summary: 'Custom ML models predicting heat waves and AQI for Tier-2 cities in Telangana.',
        lyrics: ['Custom ML models forecasting heat waves and AQI', 'For Tier-2 cities in Telangana'],
        credits: ['Forecasting', 'ML']
      },
      {
        id: 'eotm',
        title: 'Employee of the Month',
        artist: 'ValueLabs · 2025 & 2026',
        metric: '2×',
        metricLabel: 'times',
        summary: 'Recognised twice at ValueLabs.',
        lyrics: ['Employee of the Month at ValueLabs, in 2025 and again in 2026'],
        credits: ['ValueLabs']
      }
    ]
  }
]

// Unlocked by typing "sudo hire ansh" anywhere. Not listed anywhere and not in the normal play order.
export const bonusAlbum = {
  id: 'bonus',
  title: 'Hidden Track',
  kind: 'Bonus',
  years: 'unlocked',
  hue: 140,
  hidden: true,
  tracks: [
    {
      id: 'sudo-hire',
      title: 'sudo hire ansh',
      artist: 'Hidden track · you found it',
      metric: '200 OK',
      metricLabel: 'permission granted',
      summary: 'A bonus track for anyone curious enough to type a command into a portfolio.',
      lyrics: [
        'recruiter@portfolio:~$ sudo hire ansh',
        'recruiter is in the sudoers file. This incident will not be reported.',
        'Resolving dependencies for ansh-tandon@latest',
        'Voice agents answering in 580 ms, p95',
        '5.03 million rows migrated in about five minutes',
        'A search taken from 9.5 seconds to 65 milliseconds',
        '3,900 tests, and cutovers you can reverse',
        'Install complete. Next step: anshtandon1503@gmail.com'
      ],
      credits: ['bash', 'sudo', 'Curiosity']
    }
  ]
}

export const linerNotes = {
  paragraphs: [
    'Hi, I’m Ansh. I’m a software engineer at ValueLabs in Hyderabad, and since 2026 an M.Tech student in Data Science and AI at IIIT Dharwad.',
    'Most of what I build talks. A voice agent that answers a phone call in about 600 milliseconds. A sales assistant that streams its thinking as it works. A deal coach that has to show its evidence before anyone trusts it.',
    'I like the unglamorous parts as much as the demo: circuit breakers, cutovers you can reverse, 3,900 tests, a search that went from 9.5 seconds to 65 milliseconds.',
    'My thesis asks why Hindi and Gujarati cost two to four times more tokens than English, and what a model server should do about it.'
  ],
  education: [
    { school: 'IIIT Dharwad', detail: 'M.Tech, Data Science and Artificial Intelligence', years: '2026 – 2028' },
    { school: 'SRM Institute of Science and Technology, Chennai', detail: 'B.Tech, CSE (AI and ML) · First class with distinction · CGPA 9.51 · Merit scholar', years: '2021 – 2025' }
  ],
  skills: [
    { group: 'Generative AI', items: ['LangGraph', 'LangChain', 'Multi-agent systems', 'Tool calling', 'MCP', 'Hybrid RAG', 'GraphRAG', 'vLLM', 'QLoRA', 'RAGAS', 'DeepEval'] },
    { group: 'Backend & streaming', items: ['FastAPI', 'Django Channels', 'WebRTC', 'Twilio', 'Deepgram', 'Celery', 'Airflow', 'dlt'] },
    { group: 'ML', items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'XGBoost', 'LightGBM', 'SHAP', 'OpenCV'] },
    { group: 'Data & cloud', items: ['PostgreSQL', 'pgvector', 'Redis', 'Neo4j', 'DuckDB', 'AWS', 'Docker', 'MLflow', 'OpenTelemetry'] }
  ]
}
