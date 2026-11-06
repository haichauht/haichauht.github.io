import type { Project } from './types';

const GH = 'https://github.com/haichauht';

export const PROJECTS: Project[] = [
  {
    id: 'vivi',
    building: 'showroom',
    category: 'Program',
    tagline: 'AI booking agent',
    title: 'ViVi: AI Agent for VinFast Test-Drive Booking',
    subtitle: 'P-053 · VinGroup Applied AI Talent Program',
    period: 'Aug – Sep 2026',
    role: 'AI Engineer on team T-053. I owned the guardrails, the Internal Portal backend and the evaluation pipeline.',
    myRole: [
      'Built the five-layer guardrails: input guard, intent routing, a per-skill tool allowlist with hard caps, and output masking.',
      'Built the Internal Portal backend (FastAPI + PostgreSQL) with role-based access for sales staff, showroom managers and ops admins.',
      'Designed the 300-case test set and the evaluation pipeline for task success and cost per completed booking.',
    ],
    lessons: [
      'Let deterministic code, not the LLM, own every write. It made failures reproducible and testable.',
      'Report quality on a fixed regression set with a confidence interval, not on demos.',
    ],
    summary:
      'ViVi is a chat assistant that helps customers explore VinFast cars and book a test drive on their own, plus an Internal Portal for showroom staff. The agent understands free-form requests, checks real slots in the database and always asks the customer to confirm before anything is written. I built its five-layer deterministic guardrails, the role-based portal backend and the evaluation pipeline that measures task success and cost per completed booking.',
    highlights: [
      { value: '57/57', label: 'task success on the regression subset (team result)' },
      { value: '~$0.0016', label: 'LLM cost per completed booking (about, team result)' },
      { value: '300', label: 'test cases I designed for the agent' },
      { value: '5', label: 'guardrail layers around the LLM' },
    ],
    stack: ['LangGraph', 'LangChain', 'FastAPI', 'PostgreSQL 16', 'React', 'Docker', 'Cloud Run', 'GitHub Actions', 'LLM-as-a-Judge'],
    architecture: {
      rows: [
        {
          nodes: [
            { label: 'Customer web chat', detail: 'React · chat + structured actions' },
            { label: 'Internal Portal', detail: 'Sales staff · showroom managers · ops admins' },
          ],
        },
        { nodes: [{ label: 'FastAPI backend on Cloud Run', detail: 'Pydantic schemas · signed conversation token (HMAC) · rate limit' }] },
        { nodes: [{ label: 'InputGuard', detail: 'Unicode NFKC · prompt-injection rules · payload budget · 3-strike ban' }] },
        { nodes: [{ label: 'Intent classifier (LangGraph)', detail: 'Keyword fast path, LLM fallback with a schema' }] },
        {
          nodes: [
            { label: 'Booking skill ⇄ tools', detail: 'Search, hold, confirm, reschedule, cancel' },
            { label: 'Post-booking skill', detail: 'Knowledge search, customer signals' },
            { label: 'Sensitive-policy reply', detail: 'Polite refusal, then end' },
          ],
        },
        {
          nodes: [
            { label: 'Tool guard', detail: 'Per-skill allowlist · ≤ 8 reasoning loops · ≤ 3 tool calls per message' },
            { label: 'OutputGuard', detail: 'Masks phone numbers and secrets' },
          ],
        },
        {
          nodes: [
            { label: 'BookingService', detail: 'Business rules, OTP, explicit customer confirmation' },
            { label: 'Portal API', detail: 'Role- and showroom-scoped access' },
          ],
        },
        {
          nodes: [
            { label: 'PostgreSQL 16', detail: 'Bookings, slots, catalog, LangGraph checkpoints' },
            { label: 'Redis (optional)', detail: 'OTP, slot holds, queues' },
          ],
        },
      ],
      notes: [
        'The LLM only handles language. Slots, bookings and permissions are decided by code in BookingService and the database.',
        'Every write (hold, confirm, reschedule, cancel) needs an explicit confirmation step from the customer, and a tool with side effects never runs in a batch.',
        'Each skill has its own tool node, so one skill can never call another skill’s tools.',
        'Regression result (team): 57/57 tasks, Wilson 95% CI 93.7–100%, zero double bookings and zero permission violations.',
      ],
    },
    links: [
      {
        label: 'Metrics Pack (Day 23)',
        url: `${GH}/Track1_Day23_2A202601912_HuynhThiHaiChau`,
        note: 'Core action, tracking events and success metrics that separate confirmed bookings from completed test drives.',
      },
      {
        label: 'Pricing & GTM (Day 25)',
        url: `${GH}/Track1_Day25_2A202601912_HuynhThiHaiChau`,
        note: 'Cost-per-job pricing model and the 90-day rollout plan with owners and deadlines.',
      },
    ],
    codeNote: 'The application itself lives in the team’s private repository. These are my individual companion deliverables for the same project.',
  },
  {
    id: 'gsoft',
    building: 'office',
    category: 'Work',
    tagline: 'RAG chatbot on company docs',
    title: 'Company Information RAG Chatbot',
    subtitle: 'GSoft · internship',
    period: 'Sep – Dec 2025',
    role: 'AI Engineer Intern. I built the ingestion pipeline and the RAG chatbot.',
    myRole: [
      'Built the ingestion pipeline for scanned and text PDFs, Word, Excel/CSV and web pages, plus the Streamlit demo.',
      'Implemented chunking, embeddings and Milvus indexing with versioned add/update/delete, and ran local LLMs through Ollama.',
      'Benchmarked four OCR engines on Vietnamese scans and compared five chatbot platforms with cost estimates.',
    ],
    lessons: [
      'Start with a small golden set (question, answer, source) to measure retrieval recall and faithfulness before tuning anything.',
      'Pair dense search with BM25: exact terms such as document numbers and product codes are where dense retrieval misses.',
    ],
    summary:
      'A chatbot that answers questions about the company from its own documents and shows where each answer came from. The hard part was messy input (scanned PDFs, text PDFs, Word files, spreadsheets and web pages), so I built an ingestion pipeline for every format and benchmarked four OCR engines on Vietnamese scans. The knowledge base updates by file hash, so only changed documents are re-processed, and the bot runs on the OpenAI API or on local models through Ollama.',
    highlights: [
      { value: '5', label: 'document formats the bot answers from, scanned PDFs included' },
      { value: 'Per-file', label: 'updates by hash: only changed documents are re-indexed' },
      { value: '5', label: 'chatbot platforms costed to support the build-vs-buy decision' },
    ],
    stack: ['Python', 'LangChain', 'OpenAI API', 'Milvus', 'Ollama', 'PaddleOCR', 'Tesseract', 'EasyOCR', 'Streamlit'],
    architecture: {
      rows: [
        {
          nodes: [
            { label: 'PDF (text)' },
            { label: 'PDF (scan) → OCR' },
            { label: 'Word' },
            { label: 'Excel / CSV' },
            { label: 'Web pages' },
          ],
        },
        { nodes: [{ label: 'Normalize + chunk', detail: 'Unicode NFC · heading-aware chunks ≤ 1,400 chars, overlap 120' }] },
        { nodes: [{ label: 'Embeddings', detail: 'OpenAI text-embedding-3-small or multilingual MiniLM' }] },
        {
          nodes: [
            { label: 'Milvus', detail: 'HNSW (M=8, efConstruction=200), cosine' },
            { label: 'File-hash registry', detail: 'Versioned add / update / delete' },
          ],
        },
        { nodes: [{ label: 'Streamlit chat', detail: 'Question → top-k chunks → prompt with sources' }] },
        { nodes: [{ label: 'LLM', detail: 'OpenAI API or a local model via Ollama' }] },
      ],
      notes: [
        'Two separate flows: offline ingestion into the vector store, and online question answering.',
        'Every chunk carries its source, page and heading path, so answers can cite where they came from and a changed file only replaces its own chunks.',
        'Local models through Ollama keep internal documents on company machines when needed.',
      ],
    },
    links: [],
    codeNote: 'Company internal code. The repository belongs to GSoft and is not public.',
  },
  {
    id: 'labs',
    building: 'control',
    category: 'Program',
    tagline: 'LLM ops, evals & user research',
    title: 'Applied AI Labs',
    subtitle: 'Coursework · LLM integration, monitoring & user research · VinGroup Applied AI Talent Program',
    period: 'Aug 2026',
    role: 'Coursework: individual labs (Day 10, Day 13) and team labs (Day 08, Day 17–18, Day 28).',
    myRole: [
      'Day 13 (individual): structured logging with correlation IDs, PII masking, Langfuse tracing, prompt rollback, an SLO dashboard and an incident report.',
      'Day 08: the full hybrid RAG pipeline on my own branch; in the team build, generation with citations, the Streamlit UI, the golden set and the RAGAS evaluation.',
      'Day 17–18: ran one user interview, led prototype option A and facilitated two of the three usability sessions.',
    ],
    summary:
      'A month of hands-on labs that run from users to operations. On the product side I interviewed a learner, led a prototype option, facilitated two usability sessions and helped define metrics and rollout gates for an AI adoption dashboard. On the engineering side I built multi-provider LLM wrappers, a hybrid RAG pipeline and Langfuse monitoring with PII masking, prompt rollback and an incident investigation.',
    highlights: [
      { value: '30 → 100', label: 'log-validation score after structured logging (out of 100)' },
      { value: '0 / 161', label: 'PII leaks in log records after masking' },
      { value: '3', label: 'LLM providers behind one configurable wrapper' },
      { value: '4 / 4', label: 'RAGAS metrics where hybrid beat dense-only retrieval' },
    ],
    stack: ['Langfuse', 'FastAPI', 'LangChain', 'ChromaDB', 'BM25', 'RRF', 'RAGAS', 'OpenAI / Gemini / Claude APIs', 'Streamlit'],
    architecture: {
      rows: [
        { nodes: [{ label: 'User request' }] },
        { nodes: [{ label: 'FastAPI app', detail: 'Correlation ID per request · JSON logs · PII masking' }] },
        {
          nodes: [
            { label: 'LLM wrapper', detail: 'OpenAI · Gemini · Claude, chosen by config' },
            { label: 'Hybrid retriever', detail: 'Dense + BM25, fused with RRF' },
          ],
        },
        { nodes: [{ label: 'Langfuse', detail: 'Traces · prompt versions with verified rollback' }] },
        { nodes: [{ label: 'Dashboard & alerts', detail: 'Latency, errors, cost, quality · SLOs · symptom-based alerts' }] },
        { nodes: [{ label: 'Incident runbook', detail: 'Metrics → trace → logs → root cause' }] },
      ],
      notes: [
        'Product track (Day 17 → 18 → 28): one user interview, three prototype options tried in usability sessions, then an adoption dashboard with metric owners, decision rules and rollout gates.',
        'Day 08 hybrid RAG: I implemented the full pipeline on my own branch. In the team build I owned generation with citations, the Streamlit UI, the golden set and the RAGAS evaluation.',
        'Day 13 incident: a latency spike was traced from the dashboard to slow retrieval in a trace. Follow-ups were a retrieval-latency alert, caching and a latency-budget test.',
      ],
    },
    links: [
      { label: 'Day13-K3-Observability', url: `${GH}/Day13-K3-Observability`, note: 'Individual. Logging, PII masking, tracing, prompt rollback, dashboard and incident report.' },
      { label: 'K3-Day10', url: `${GH}/K3-Day10-2A202601912-HuynhThiHaiChau`, note: 'Individual. Data pipeline, multi-provider LLM wrapper, live agent and LLM judge.' },
      { label: 'K3-Day08 (hybrid RAG)', url: `${GH}/K3-Day08-Giadinhhoangtoc`, note: 'Team repository. My full pipeline is on branch 01912.' },
      { label: 'K3_Track1_Day17', url: `${GH}/K3_Track1_Day17_2A202601912_HuynhThiHaiChau`, note: 'Interview guide and user insight.' },
      { label: 'K3_Track1_Day18', url: `${GH}/K3_Track1_Day18_2A202601912_HuynhThiHaiChau`, note: 'Prototype options and usability sessions.' },
      { label: 'Day28_Track01', url: `${GH}/Day28_Track01_3thanhvien`, note: 'Team of 3. AI adoption dashboard: AS-IS/TO-BE, metrics and rollout gates.' },
    ],
  },
  {
    id: 'vric',
    building: 'tower',
    category: 'Research',
    tagline: 'User model for ads & food recs',
    title: 'User Foundation Model for GreenSM',
    subtitle: 'VRIC, VinUniversity · research internship · simulated data',
    period: 'Sep – Oct 2026',
    role: 'AI Researcher Intern. All results are on simulated data.',
    myRole: [
      'Adapted a published user foundation model to simulated ride, food and ads data, and compared it with baseline models.',
      'Improved ad click-prediction AUC from 0.700 to 0.727 on simulated data and diagnosed overfitting during training.',
      'Found and fixed two training bugs: memorized user IDs, and ad embeddings collapsing under Adam + L2.',
    ],
    lessons: [
      'A random-encoder control is cheap and shows whether pretraining really helps.',
      'Re-run every number after a bug fix: an early +0.095 AUC gain shrank once the optimizer bug was fixed.',
    ],
    summary:
      'I adapted a published user foundation model (from Grab’s engineering blog) to a super-app that combines ride-hailing, food delivery and ads. Because no real dataset shares users across those services, the project uses a deterministic simulator of 20k users over 8 weeks and pretrains a 4-layer Transformer on their event sequences. Adding the pretrained embeddings to a LightGBM baseline raised ad click-prediction AUC from 0.700 to 0.727, a statistically significant gain on simulated data, and I diagnosed overfitting along the way.',
    highlights: [
      { value: '0.700 → 0.727', label: 'ad click-prediction AUC' },
      { value: '0.747 → 0.787', label: 'food recommendation NDCG@10' },
      { value: '20k', label: 'simulated users over 8 weeks' },
      { value: '600+', label: 'automated tests' },
    ],
    stack: ['Python', 'PyTorch', 'LightGBM', 'Pandas', 'pytest', 'Kaggle T4 GPU'],
    architecture: {
      rows: [
        { nodes: [{ label: 'Deterministic simulator', detail: 'Seed 42 · 20k users × 8 weeks · 35 data checks' }] },
        {
          nodes: [
            { label: 'Pretraining events', detail: 'Weeks 1–6 only' },
            { label: 'Food task', detail: '80k requests × 10 candidates' },
            { label: 'Ads task', detail: '260k impressions' },
          ],
        },
        { nodes: [{ label: 'key:value tokenizer', detail: 'Profile + recent events → ≤ 512 tokens' }] },
        { nodes: [{ label: 'Transformer encoder, 4 layers', detail: 'Masked event modeling + next-action prediction' }] },
        { nodes: [{ label: 'User embeddings', detail: 'Long-term profile + short-term intent' }] },
        {
          nodes: [
            { label: 'LightGBM baseline + embeddings' },
            { label: 'Small heads on frozen embeddings' },
          ],
        },
        { nodes: [{ label: 'Week-8 evaluation', detail: 'NDCG@10 · AUC · paired bootstrap 95% CI · random-encoder control' }] },
      ],
      notes: [
        'Time-based split: train on weeks 1–6, validate on week 7, test on week 8, so future behavior never leaks into pretraining.',
        'A random-encoder control showed that the gain comes from pretraining, not just from extra features or parameters.',
        'Two bugs found and fixed: the model memorizing user IDs, and ad embeddings collapsing because Adam applied L2 through the gradient. The heads now use AdamW, guarded by a regression test.',
        'The simulator records true probabilities, which gives a ceiling (food NDCG@10 0.899, ads AUC 0.788) to show the remaining headroom.',
      ],
    },
    links: [
      {
        label: 'VRIC-foundation-model-ver2',
        url: `${GH}/VRIC-foundation-model-ver2`,
        note: 'Start with src/simulation, then src/foundation_input and src/models, then src/downstream and src/evaluation.',
      },
    ],
  },
  {
    id: 'viquad',
    building: 'library',
    category: 'Academic',
    tagline: 'Vietnamese question answering',
    title: 'Vietnamese Question Answering on UIT-ViQuAD 2.0',
    subtitle: 'Academic project',
    period: 'Jul 2025',
    role: 'Academic project: fine-tuning and evaluation.',
    summary:
      'Extractive question answering in Vietnamese, where some questions have no answer in the passage and the model must say so. I fine-tuned mBERT, XLM-R Base and XLM-R Large on 35,000+ questions, using a sliding window for long passages. XLM-R Large performed best with F1 0.80 and EM 0.64, about 8 F1 points above XLM-R Base.',
    highlights: [
      { value: '0.80', label: 'F1 with XLM-R Large' },
      { value: '0.64', label: 'exact match (EM)' },
      { value: '+8 F1', label: 'over XLM-R Base, from model size alone' },
    ],
    stack: ['PyTorch', 'Hugging Face Transformers', 'Kaggle (2× T4)'],
    architecture: {
      rows: [
        { nodes: [{ label: 'UIT-ViQuAD 2.0', detail: '23k+ answerable · 12k unanswerable questions' }] },
        { nodes: [{ label: 'Sliding-window tokenization', detail: 'Max 512 tokens, stride 128' }] },
        { nodes: [{ label: 'mBERT' }, { label: 'XLM-R Base' }, { label: 'XLM-R Large' }] },
        { nodes: [{ label: 'Span head', detail: 'Start and end logits per token' }] },
        { nodes: [{ label: 'Answer selection', detail: 'Best span across windows vs. no-answer score' }] },
        { nodes: [{ label: 'Evaluation', detail: 'Exact match and F1' }] },
      ],
      notes: [
        'Two controlled comparisons: mBERT vs. XLM-R Base isolates pretraining data, XLM-R Base vs. Large isolates model size.',
        'Model size mattered more than pretraining data: Large beat Base by 8 F1 points, Base beat mBERT by 2.',
        'Trained on two Kaggle T4 GPUs with early stopping.',
      ],
    },
    links: [{ label: 'GitHub profile', url: GH, note: 'My other public work.' }],
    codeNote: 'The source for this project is not public.',
  },
  {
    id: 'ir',
    building: 'court',
    category: 'Academic',
    tagline: 'Search over Vietnamese law',
    title: 'Legal Document Search: Vector Space & Language Models',
    subtitle: 'Academic project · team of 3',
    period: 'Jun 2025',
    role: 'Academic project in a team of 3.',
    summary:
      'A search engine over 24 consolidated Vietnamese legal texts, built with two classic retrieval families: TF-IDF with cosine similarity, and query-likelihood language models. Vietnamese writes many words as several syllables, so the pipeline normalizes text, segments words with underthesea and pyvi, and removes a custom list of legal stopwords. The team compared Laplace and interpolation smoothing, and unigram and bigram models, to see how each one changes the ranking.',
    highlights: [
      { value: '24', label: 'consolidated legal texts made searchable' },
      { value: 'TF-IDF + LM', label: 'two ranking approaches implemented and compared' },
    ],
    stack: ['Python', 'scikit-learn', 'underthesea', 'pyvi'],
    architecture: {
      rows: [
        { nodes: [{ label: '24 consolidated legal texts' }] },
        { nodes: [{ label: 'Normalize', detail: 'Unicode NFC, lowercase, punctuation' }] },
        {
          nodes: [
            { label: 'Word segmentation', detail: 'underthesea / pyvi' },
            { label: 'Legal stopwords', detail: 'Custom list' },
          ],
        },
        {
          nodes: [
            { label: 'TF-IDF + cosine' },
            { label: 'Query-likelihood LM', detail: 'Unigram · bigram' },
          ],
        },
        { nodes: [{ label: 'Smoothing', detail: 'Laplace vs. interpolation' }] },
        { nodes: [{ label: 'Ranked documents' }] },
      ],
      notes: [
        'Queries go through exactly the same preprocessing as documents, otherwise their terms would not match the index.',
        'This sparse-retrieval groundwork is what I later reused for the BM25 side of hybrid RAG.',
      ],
    },
    links: [{ label: 'GitHub profile', url: GH, note: 'My other public work.' }],
    codeNote: 'The source for this project is not public.',
  },
];
