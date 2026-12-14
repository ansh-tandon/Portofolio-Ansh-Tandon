// Recruiter playlists: the same tracks, reordered for the role being hired.
// Track ids come from albums in portfolio.js.

export const playlists = [
  {
    id: 'ai-engineer',
    role: 'AI / LLM Engineer',
    hue: 18,
    pitch: 'Production LLM systems: multi-agent LangGraph workflows, hybrid RAG, a hardened multi-provider gateway and evals, all measured in latency and accuracy.',
    highlights: ['LangGraph', 'Hybrid RAG', 'Tool calling', 'Prompt caching', 'vLLM', 'Golden-set evals'],
    tracks: ['agentic-sales', 'hybrid-rag', 'llm-gateway', 'voice-agent', 'polyglot', 'ibm-qa']
  },
  {
    id: 'backend',
    role: 'Backend / Platform Engineer',
    hue: 210,
    pitch: 'Python backends that stay up: FastAPI and Django Channels, PostgreSQL and Redis, seven ECS Fargate services, circuit breakers and about 3,900 tests.',
    highlights: ['FastAPI', 'Django Channels', 'PostgreSQL', 'Redis', 'AWS ECS', 'Celery'],
    tracks: ['llm-gateway', 'crm-migration', 'voice-agent', 'agentic-sales', 'depgraph', 'ibm-qa']
  },
  {
    id: 'ml-research',
    role: 'ML / Research Engineer',
    hue: 280,
    pitch: 'Models with numbers attached: audio-visual liveness against deepfakes, QLoRA fine-tuning for Indian languages, XGBoost with SHAP, and two published papers.',
    highlights: ['PyTorch', 'AV-HuBERT', 'QLoRA', 'XGBoost', 'SHAP', 'Published research'],
    tracks: ['liveness', 'polyglot', 'depgraph', 'hybrid-rag', 'lionsense', 'xai']
  },
  {
    id: 'voice',
    role: 'Voice & Real-Time AI',
    hue: 160,
    pitch: 'Speech in, speech out, fast: a full-duplex voice agent at ~580 ms p95, barge-in, SSE streaming, and lip-sync liveness from audio and video.',
    highlights: ['WebRTC', 'Twilio Media Streams', 'Deepgram STT', 'Silero VAD', 'TTS', 'SSE'],
    tracks: ['voice-agent', 'liveness', 'agentic-sales', 'llm-gateway']
  },
  {
    id: 'data',
    role: 'Data Engineer',
    hue: 48,
    pitch: 'Pipelines you can trust and undo: 5.03M rows migrated in five minutes with reversible cutovers, idempotent Airflow DAGs and a Neo4j knowledge graph.',
    highlights: ['dlt', 'Airflow', 'PostgreSQL', 'Neo4j', 'DuckDB', 'MLflow'],
    tracks: ['crm-migration', 'depgraph', 'hybrid-rag', 'polyglot']
  }
]
