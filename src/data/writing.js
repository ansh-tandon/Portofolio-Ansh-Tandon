// Writing on Medium, shown as "episodes". From https://medium.com/feed/@anshtandon1503 (newest first).
// `title` is exactly as published; `short` is the display title. `minutes` is an estimate, null when unknown.
export const writing = [
  {
    id: 'llm-inference-server',
    title: 'Building an OpenAI-Compatible LLM Inference Server from Scratch: CPU vs GPU, AWS, FastAPI & vLLM Explained',
    short: 'An OpenAI-compatible LLM server from scratch',
    url: 'https://medium.com/@anshtandon1503/building-an-openai-compatible-llm-inference-server-from-scratch-cpu-vs-gpu-aws-fastapi-vllm-bddfe114c4e7',
    date: '2026-07-30',
    minutes: 13,
    tags: ['LLM', 'MLOps', 'Model deployment', 'vLLM'],
    summary: 'Serving an LLM on AWS twice: on CPU with Hugging Face and FastAPI, then on a T4 GPU with vLLM, including the GPU-quota, SSH and disk-space problems along the way.'
  },
  {
    id: 'ai-trinity',
    title: 'The AI Trinity: How Generative AI, Agentic AI, and Vibe Coding Are Redefining Human Potential',
    short: 'The AI Trinity',
    url: 'https://medium.com/@anshtandon1503/the-ai-trinity-how-generative-ai-agentic-ai-and-vibe-coding-are-redefining-human-potential-c1e712922f3f',
    date: '2025-08-03',
    minutes: 7,
    tags: ['Agentic AI', 'Generative AI', 'Vibe coding'],
    summary: 'An essay on generative AI, agentic AI and building software by describing it, with examples, a sample startup case, the skills involved and a getting-started guide.'
  },
  {
    id: 'lgmvip',
    title: 'LGMVIP-THE INTERNSHIP EXPERIENCE BLOG',
    short: 'My LetsGrowMore internship',
    url: 'https://medium.com/@anshtandon1503/lgmvip-the-internship-experience-blog-8a41b6cc4c4b',
    date: '2023-03-31',
    minutes: 2,
    tags: ['Data science', 'Internship'],
    summary: 'A data-science virtual internship in March 2023: Iris classification, then an analysis of a terrorism dataset.'
  },
  {
    id: 'neural-networks',
    title: 'Neural Networks & it’s Working',
    short: 'How neural networks work',
    url: 'https://medium.com/@anshtandon1503/neural-networks-its-working-5ec188e600d2',
    date: '2023-02-20',
    minutes: null,
    tags: ['Deep learning', 'Neural networks'],
    summary: 'An introduction to neural networks: the main types, weights and biases, activation and loss functions, and optimizers.'
  },
  {
    id: 'logistic-regression',
    title: 'Customer Purchasing Prediction using Logistic Regression',
    short: 'Predicting purchases with logistic regression',
    url: 'https://medium.com/@anshtandon1503/customer-purchasing-prediction-using-logistic-regression-b47e5d0ab1af',
    date: '2023-01-19',
    minutes: null,
    tags: ['Machine learning', 'Python'],
    summary: 'Logistic regression explained, then used to predict purchases from a social-network ads dataset.'
  },
  {
    id: 'tesla-stock',
    title: 'Predicting Closing Values for TESLA Stocks',
    short: 'Predicting Tesla closing prices',
    url: 'https://medium.com/@anshtandon1503/predicting-closing-values-for-tesla-stocks-8f828422cf7f',
    date: '2023-01-17',
    minutes: null,
    tags: ['Machine learning', 'Python'],
    summary: 'Linear regression on open, high, low and volume to predict Tesla’s closing price, with error metrics and plots.'
  }
]

export const formatDate = iso =>
  new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
