// How each piece of work is built, as a pipeline the Now Playing panel lights up step by step
// while the track plays. Every label comes from the résumé / the track's own lyrics and credits.
// `loop` is an optional closing note (where the flow goes back to).

export const diagrams = {
  'voice-agent': {
    nodes: [
      { label: 'Caller', sub: 'Twilio Media Streams (8 kHz μ-law) or WebRTC via aiortc' },
      { label: 'Django Channels', sub: 'Full-duplex audio over ASGI WebSockets, PyAV / FFmpeg' },
      { label: 'Deepgram streaming STT', sub: 'Silero VAD for instant barge-in' },
      { label: 'LLM turn', sub: 'Streams the reply as it is written' },
      { label: 'Text to speech', sub: 'OpenAI TTS-1 or ElevenLabs' },
      { label: 'Logging', sub: 'Celery + DRF, Redis' }
    ],
    loop: 'Audio streams back to the caller · ~580 ms p95'
  },
  'agentic-sales': {
    nodes: [
      { label: 'Sales rep asks', sub: 'Streamed back over FastAPI SSE' },
      { label: 'Tool-calling assistant', sub: 'Up to 14 tool calls across 8 rounds, parallel reads' },
      { label: 'Action cards', sub: 'Confirm before anything is written' },
      { label: 'LangGraph research', sub: '19 nodes, 11 Tavily searches in parallel' },
      { label: 'Stateful agent', sub: '22 nodes on a PostgreSQL checkpointer' },
      { label: 'Report', sub: '12-section PDF delivered over Redis pub/sub' }
    ]
  },
  'hybrid-rag': {
    nodes: [
      { label: 'Question', sub: 'Turn-tainting guard against prompt injection' },
      { label: 'Vector search', sub: 'pgvector HNSW, 1536-dim cosine' },
      { label: 'Keyword search', sub: 'PostgreSQL full-text, fallback after 6 s' },
      { label: 'Fusion', sub: 'Reciprocal rank fusion of both lists' },
      { label: 'Deal coach', sub: 'Four permission-scoped tiers, evidence-hash cache' },
      { label: 'Grounded answer', sub: '98.4% of claims grounded · 87.5% reviewer agreement' }
    ]
  },
  'crm-migration': {
    nodes: [
      { label: 'Salesforce', sub: '31 objects, read incrementally' },
      { label: 'dlt pipeline', sub: '20K chunks' },
      { label: 'Raw → silver → serving', sub: 'Three PostgreSQL layers' },
      { label: 'Index guards', sub: 'Checked after every sync' },
      { label: 'Cutover switch', sub: 'Legacy → shadow → live, always reversible' }
    ],
    loop: '5.03M rows in about five minutes'
  },
  'llm-gateway': {
    nodes: [
      { label: 'App request', sub: 'One door for every product' },
      { label: 'Rate limits', sub: 'Per user, in Redis' },
      { label: 'Prompt-cache shaping', sub: '14,619 of 14,708 tokens served from cache' },
      { label: 'Circuit breaker', sub: '3 failures → 30 s out, automatic failover' },
      { label: 'Providers', sub: 'OpenAI · Anthropic · Gemini' },
      { label: 'Telemetry', sub: 'Prometheus, 7 ECS Fargate services' }
    ]
  },
  'ibm-qa': {
    nodes: [
      { label: 'Employee question', sub: 'Inside a strict VPC on IBM Cloud' },
      { label: 'Redis cache', sub: 'Repeat questions 65% faster at p95' },
      { label: 'Retrieval', sub: 'LangChain over 400+ internal SOPs' },
      { label: 'watsonx.ai', sub: 'Foundation model, structured JSON output' },
      { label: 'Citation guard', sub: 'No answer without a source' }
    ]
  },
  liveness: {
    nodes: [
      { label: 'Say a one-time code', sub: 'Six digits, on camera' },
      { label: 'Mouth crop', sub: 'dlib 68 landmarks + OpenCV' },
      { label: 'AV-HuBERT', sub: 'Aligns lip movement with the expected phonemes' },
      { label: 'Similarity score', sub: 'Contrastive cosine-margin loss' },
      { label: 'ONNX Runtime', sub: '~320 ms per check' },
      { label: 'Live or spoof', sub: '0.94 ROC-AUC against four deepfake systems' }
    ]
  },
  polyglot: {
    nodes: [
      { label: 'Indian-language prompt', sub: 'Hindi, Gujarati, code-mixed' },
      { label: 'Semantic cache', sub: 'Transliteration-aware, < 18 ms' },
      { label: 'Token-budget router', sub: 'Knows these scripts cost 2–4× more tokens' },
      { label: 'vLLM', sub: 'QLoRA-tuned Qwen-2.5-7B / Llama-3.1-8B' },
      { label: 'Streaming gateway', sub: 'FastAPI, shadow routing, fault injection' },
      { label: 'Evaluation', sub: 'OpenTelemetry traces → DuckDB Pareto fronts' }
    ]
  },
  depgraph: {
    nodes: [
      { label: 'OSV.dev + deps.dev', sub: 'Polled by idempotent Airflow DAGs' },
      { label: 'Neo4j graph', sub: 'Packages, versions, maintainers, CVEs' },
      { label: 'Graph features', sub: 'PageRank, betweenness, Louvain' },
      { label: 'Exploit model', sub: 'XGBoost / LightGBM, explained with SHAP' },
      { label: 'Serving', sub: 'FastAPI under 40 ms p95' },
      { label: 'Monitoring', sub: 'MLflow + Evidently drift checks' }
    ]
  }
}
