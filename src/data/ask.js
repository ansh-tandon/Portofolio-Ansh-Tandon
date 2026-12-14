// "Ask the Artist": what the AI version of Ansh can answer.
// Answers come only from this file and portfolio.js. Anything else gets an honest "ask me directly".
// `keys` are words or phrases that point to the topic; `tracks` attach clickable track cards.

export const starters = [
  'Who are you?',
  'What are you building right now?',
  'What’s the project you’re proudest of?',
  'Have you worked with LangGraph?',
  'Tell me about your thesis',
  'How do I contact you?'
]

export const topics = [
  {
    id: 'hello',
    keys: ['hello', 'hi', 'hey', 'who are you', 'who is this', 'introduce', 'yourself', 'about yourself', 'tell me about ansh'],
    answer: 'Hi, I’m an AI version of Ansh, and I answer only from his portfolio. Ansh is a Software Engineer working on AI at ValueLabs in Hyderabad, and an M.Tech student at IIIT Dharwad. He builds software that listens and answers: real-time voice agents, multi-agent LangGraph workflows and hybrid RAG.',
    follow: ['What are you building right now?', 'What’s your tech stack?', 'Where did you study?']
  },
  {
    id: 'now',
    keys: ['right now', 'currently', 'current job', 'current role', 'what do you do', 'job', 'work at', 'valuelabs', 'day job', 'position'],
    answer: 'At ValueLabs I’m a Software Engineer focused on AI, since June 2025, after six months as an SDE intern. I build agentic sales workflows on LangGraph, hybrid RAG with a deal coach on top, a multi-provider LLM gateway, a CRM migration pipeline, and a real-time speech-to-speech voice agent.',
    tracks: ['agentic-sales', 'voice-agent', 'llm-gateway'],
    follow: ['How fast is the voice agent?', 'How does your RAG work?', 'Tell me about the LLM gateway']
  },
  {
    id: 'proud',
    keys: ['proud', 'proudest', 'best project', 'favourite project', 'favorite project', 'hardest', 'most difficult', 'challenging', 'biggest', 'impressive'],
    answer: 'The real-time voice agent. It picks up a phone call and answers in about 580 milliseconds at p95 over WebRTC, lets you interrupt mid-sentence, costs about 12 cents a minute, and handles 42% of tier-one calls without a human. Close second: taking global search from 9.5 seconds to about 65 milliseconds.',
    tracks: ['voice-agent', 'llm-gateway'],
    follow: ['How does the voice agent work?', 'Tell me about the LLM gateway']
  },
  {
    id: 'voice',
    keys: ['voice', 'speech', 'call', 'phone', 'twilio', 'webrtc', 'latency', 'real time', 'realtime', 'deepgram', 'barge', 'tts', 'stt', 'audio'],
    answer: 'The voice agent is a full-duplex streaming pipeline on Django Channels. It takes Twilio Media Streams and WebRTC, hears you with Deepgram streaming speech-to-text, uses Silero VAD so you can barge in, and replies with OpenAI or ElevenLabs voices. It runs at about 580 ms p95 on WebRTC and 620 ms on Twilio, with 30-plus sessions at once.',
    tracks: ['voice-agent'],
    follow: ['What did it save?', 'Have you done other audio work?']
  },
  {
    id: 'saved',
    keys: ['save', 'saved', 'cost', 'cheaper', 'deflection', 'impact', 'business'],
    answer: 'The voice agent cut cost by about 60%, to roughly 12 cents a minute, and deflected 42% of tier-one calls. Elsewhere, the deal coach lifted agreement with human reviewers from 33% to 87.5%, and the CRM migration moved 5.03 million rows in about five minutes.',
    tracks: ['voice-agent', 'hybrid-rag', 'crm-migration']
  },
  {
    id: 'rag',
    keys: ['rag', 'retrieval', 'pgvector', 'vector', 'embedding', 'search', 'hnsw', 'rrf', 'deal coach', 'grounded', 'hallucination', 'prompt injection'],
    answer: 'My hybrid RAG runs on pgvector: 1536-dimension HNSW cosine search fused with Postgres full-text using reciprocal rank fusion, with a keyword fallback after six seconds and turn-tainting controls against prompt injection. On top sits a permission-scoped deal coach that went from 33% to 87.5% agreement with reviewers, with 98.4% of claims grounded.',
    tracks: ['hybrid-rag'],
    follow: ['How do you evaluate LLM systems?', 'Tell me about the LLM gateway']
  },
  {
    id: 'agents',
    keys: ['langgraph', 'agent', 'agents', 'agentic*', 'agentic', 'multi agent', 'multi-agent', 'tool calling', 'tools', 'langchain', 'workflow', 'mcp'],
    answer: 'Yes, a lot of LangGraph. At ValueLabs I built a tool-calling sales assistant that makes up to 14 tool calls across 8 rounds per turn, a 19-node entity-research graph running 11 searches in parallel into PDF reports, and a 22-node stateful research agent on a PostgreSQL checkpointer. Writes always need a confirm first.',
    tracks: ['agentic-sales'],
    follow: ['How does your RAG work?', 'How do you evaluate LLM systems?']
  },
  {
    id: 'gateway',
    keys: ['gateway', 'openai', 'anthropic', 'gemini', 'provider', 'circuit breaker', 'failover', 'rate limit', 'caching', 'cache', 'reliability', 'scale', 'scaling', 'performance', 'fast'],
    answer: 'The gateway puts OpenAI, Anthropic and Gemini behind one door, with circuit breakers, failover, Prometheus telemetry and per-user Redis rate limits across seven ECS Fargate services. Prompt-cache shaping took cached tokens from zero to 14,619 of 14,708, and global search went from 9.5 seconds to about 65 milliseconds.',
    tracks: ['llm-gateway'],
    follow: ['How do you test it?', 'What’s your cloud experience?']
  },
  {
    id: 'testing',
    keys: ['test', 'tests', 'testing', 'eval', 'evals', 'evaluat*', 'quality', 'golden', 'load test', 'ragas', 'deepeval'],
    answer: 'About 3,900 tests plus golden-set evals on the gateway, 47 of 47 scenarios passing, and 280 of 280 load-test turns with zero errors. For my thesis I’m building an LLM-as-a-judge harness that plots cost against faithfulness, and my toolkit includes RAGAS and DeepEval.',
    tracks: ['llm-gateway', 'polyglot']
  },
  {
    id: 'crm',
    keys: ['migration', 'salesforce', 'crm', 'dlt', 'etl', 'pipeline', 'cutover', 'hubspot', 'data engineering'],
    answer: 'I built an incremental Salesforce-to-PostgreSQL pipeline with dlt across 31 objects, through raw, silver and serving layers. It moved 5.03 million rows, including 1.02 million contacts, in about five minutes, and the cutover ran on three reversible switches, legacy, shadow and live, so nothing was a one-way door.',
    tracks: ['crm-migration']
  },
  {
    id: 'thesis',
    keys: ['thesis', 'polyglot', 'harness', 'm.tech', 'mtech', 'masters', 'indian language', 'hindi', 'gujarati', 'multilingual', 'tokenizer', 'token', 'vllm', 'qlora', 'fine tune', 'fine-tune', 'finetune'],
    answer: 'My M.Tech thesis is Polyglot-Harness, a token-budget-aware inference harness. Hindi, Gujarati and code-mixed text cost two to four times more tokens than English, and routing them naively to small models causes silent factual errors. I’m building a transliteration-aware semantic cache that matches queries in under 18 ms, QLoRA fine-tuning of Qwen and Llama, and serving on vLLM.',
    tracks: ['polyglot'],
    follow: ['Tell me about DepGraph', 'Where did you study?']
  },
  {
    id: 'depgraph',
    keys: ['depgraph', 'supply chain', 'neo4j', 'graph', 'knowledge graph', 'vulnerability', 'cve', 'security', 'airflow', 'xgboost', 'shap', 'mlops'],
    answer: 'DepGraph is a knowledge graph of the open-source supply chain in Neo4j, fed by Airflow from OSV.dev and deps.dev, with PageRank for blast radius. On top, an XGBoost and LightGBM model predicts exploitability, explained with SHAP. PR-AUC went from 0.58 to 0.82 and false-positive alerts dropped 31%.',
    tracks: ['depgraph']
  },
  {
    id: 'ibm',
    keys: ['ibm', 'watsonx', 'watson', 'sop', 'enterprise', 'client', 'consulting'],
    answer: 'At IBM, over eight weeks in 2024, I built an auditable question-answering service over 400-plus internal SOPs on IBM Cloud with watsonx.ai and LangChain. Answers come back as structured JSON with source citations. Redis caching cut repeat-query latency by 65%, and all four client stakeholders signed off in UAT.',
    tracks: ['ibm-qa']
  },
  {
    id: 'hyperverge',
    keys: ['hyperverge', 'deepfake', 'liveness', 'lip', 'lip sync', 'lipsync', 'av-hubert', 'hubert', 'face', 'vision', 'computer vision', 'opencv', 'pytorch'],
    answer: 'At HyperVerge I built lip-sync liveness: you say a six-digit code, and the model checks that your mouth moved the way those digits sound, using dlib landmarks, OpenCV and AV-HuBERT. Against four deepfake systems it reached 91.4% accuracy and 0.94 ROC-AUC at about 320 ms per check on ONNX Runtime.',
    tracks: ['liveness']
  },
  {
    id: 'education',
    keys: ['study', 'studied', 'education', 'college', 'university', 'degree', 'cgpa', 'gpa', 'grades', 'srm', 'iiit', 'dharwad', 'school', 'b.tech', 'btech'],
    answer: 'I did my B.Tech in Computer Science, specialising in AI and ML, at SRM Institute of Science and Technology in Chennai, from 2021 to 2025, on a merit scholarship, with a CGPA of 9.51. Since 2026 I’m doing an M.Tech in Data Science and AI at IIIT Dharwad.',
    follow: ['Tell me about your thesis', 'Have you published anything?']
  },
  {
    id: 'papers',
    keys: ['paper', 'papers', 'publish*', 'publication*', 'research', 'springer', 'journal', 'lionsense', 'xai', 'explainable'],
    answer: 'Two papers, both from 2024. LionSense, in Springer’s Lecture Notes in Electrical Engineering from the AEOTIT conference: it detects and classifies individual lions with YOLOv5, reaching 86.8% classification accuracy. And Illuminating the Black Box, a survey of explainable AI in the International Journal of Advance Computational Engineering and Networking.',
    action: { label: 'See the publications', href: '#/publications', icon: 'disc' },
    tracks: ['lionsense', 'xai']
  },
  {
    id: 'awards',
    keys: ['award', 'awards', 'achievement', 'achievements', 'hackathon', 'won', 'win', 'recognition', 'employee of the month', 'sih', 'smart india', 'nasscom'],
    answer: 'Employee of the Month at ValueLabs twice, in 2025 and 2026. National finalist at Smart India Hackathon 2023, in the top 24 teams. Semi-finalist at Smart Campus Hackathon 2023, top 7. And the NASSCOM Great Academic Challenge 2023, forecasting heat waves and AQI for cities in Telangana.',
    tracks: ['eotm', 'sih', 'smart-campus', 'nasscom']
  },
  {
    id: 'skills',
    keys: ['skills', 'stack', 'tech stack', 'technologies', 'tools', 'languages', 'programming', 'know', 'experience with', 'familiar', 'cloud', 'aws'],
    answer: 'Mostly Python, with SQL and some C and C++. For generative AI: LangGraph, LangChain, hybrid RAG, vLLM and QLoRA. Backend: FastAPI, Django Channels, WebRTC, Celery and Airflow. Data: PostgreSQL with pgvector, Redis, Neo4j and DuckDB. Cloud: AWS ECS Fargate, RDS, ElastiCache and S3, plus Docker, MLflow and OpenTelemetry.',
    follow: ['Have you worked with LangGraph?', 'What’s your cloud experience?']
  },
  {
    id: 'experience',
    keys: ['how long', 'years of experience', 'how many years', 'experience', 'senior', 'junior', 'level'],
    answer: 'About two years of building production LLM systems: ValueLabs since December 2024, IBM and HyperVerge in 2024 before that.',
    tracks: ['voice-agent', 'ibm-qa', 'liveness']
  },
  {
    id: 'hire',
    keys: ['hire', 'hiring', 'available', 'availability', 'open to', 'looking for', 'job change', 'notice', 'relocate', 'remote', 'salary', 'role for', 'opportunit*', 'interview'],
    answer: 'I’m a Software Engineer at ValueLabs and studying for my M.Tech at IIIT Dharwad. For roles, timing or anything about fit, please ask me directly. Use Book Ansh on this site, or email anshtandon1503@gmail.com. If you’re hiring, the recruiter playlists also show the most relevant work for each role.',
    action: { label: 'Book Ansh', href: '#/contact' },
    follow: ['How do I contact you?', 'What’s your tech stack?']
  },
  {
    id: 'contact',
    keys: ['contact', 'email', 'mail', 'reach', 'linkedin', 'github', 'connect', 'talk to', 'get in touch', 'resume', 'cv'],
    answer: 'Email anshtandon1503@gmail.com, or use Book Ansh on this site and your email app opens with the message written. I’m also on LinkedIn and GitHub, and the résumé is one click away in the player bar.',
    action: { label: 'Book Ansh', href: '#/contact' }
  },
  {
    id: 'writing',
    keys: ['medium', 'blog', 'blogs', 'article', 'articles', 'write', 'writing', 'wrote', 'written', 'writer', 'field notes'],
    answer: 'I write on Medium about what I build. The latest is a hands-on case study: an OpenAI-compatible LLM inference server on AWS, first on CPU with FastAPI, then on a T4 GPU with vLLM, quota and disk-space problems included. Earlier pieces cover generative and agentic AI, how neural networks work, and a few classic ML walkthroughs.',
    action: { label: 'Read Field Notes', href: '#/writing', icon: 'medium' }
  },
  {
    id: 'location',
    keys: ['where', 'location', 'based', 'live', 'city', 'hyderabad', 'india'],
    answer: 'I work in Hyderabad, India, and study at IIIT Dharwad.'
  },
  {
    id: 'site',
    keys: ['this site', 'this website', 'portfolio', 'how did you build', 'built this', 'music', 'album', 'why music'],
    answer: 'This site is my career as an album. Every role and project is a track, the duration column holds its headline number, and the lyrics are what I shipped. It’s built with Vue and Vite, and the music is generated live in your browser with Web Audio. You’re talking to a small, local version of the kind of voice agent I build at work.'
  }
]

export const unknownAnswer =
  'That isn’t on my record, and I only answer from this portfolio, so I won’t guess. Ask me directly at anshtandon1503@gmail.com, or try one of these.'
