// ==========================================================================
// GITHUB KNOWLEDGE BASE FOR TEJA AI TWIN
// Indexed directly from https://github.com/Dharmateja249
// Includes repository architectures, README documentation, and coding workflows
// ==========================================================================

const GITHUB_KNOWLEDGE = {
  profile: {
    username: "Dharmateja249",
    name: "Dharma Teja (Golla Dharmateja)",
    bio: "Software Engineer focused on fullstack and backend development — currently deep in GenAI, learning to build products that actually use it well instead of bolting a chatbot onto everything. I like taking a project from 'idea on a whiteboard' to something with a working auth flow, a real database, and a link you can click. CS undergrad at BVRIT (CGPA 8.66), and an IEEE-published researcher on the side.",
    url: "https://github.com/Dharmateja249",
    publicRepos: 10,
    primaryLanguages: ["C++", "Python", "TypeScript", "JavaScript"],
    dsaPractice: "Actively solving curated algorithmic challenges in C++ synced with NeetCode 250 (DSA_NEETCODE250)",
    currentFocus: "Building production-grade GenAI systems (Revora, StudyLM, LibrisAI) and backend microservices with rigorous test suites"
  },

  repositories: [
    {
      name: "StudyLM-Citation-Grounded-RAG-Study-Assistant",
      title: "StudyLM — Multimodal, Citation-Grounded Study Assistant",
      url: "https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant",
      language: "Python",
      stack: ["FastAPI 0.115+", "Next.js 15.1", "React 19", "TypeScript 5.7", "Python 3.12", "Neon PostgreSQL", "Qdrant Cloud Vector DB", "Gemini API"],
      description: "Answers questions from lecture PDFs, notes and YouTube video lectures with sentence-level citations verified by the backend and highlighted in the source viewer.",
      readmeHighlights: [
        "Hybrid retrieval (dense vector embeddings + BM25 keyword search) with reciprocal rank fusion (RRF) and reranking.",
        "Strict anti-hallucination guardrail: LLM returns only sentence citation IDs; backend independently resolves bounding coordinates and rejects ungrounded claims.",
        "Crash-safe PostgreSQL-backed ingestion queue with exponential retry backoff, zero-downtime re-indexing, and multi-tenant isolation via Google OAuth & JWT.",
        "Over 450 passing automated test suites verifying API contracts, queue reliability, and vector retrieval accuracy."
      ]
    },
    {
      name: "Revora",
      title: "Revora — Adaptive AI Revenue Recovery Agent for Failed Payments",
      url: "https://github.com/Dharmateja249/Revora",
      language: "Python",
      stack: ["Python 3.11+", "FastAPI", "Dual-Context RAG", "Razorpay API", "Deterministic PolicyValidator", "Pytest"],
      description: "Autonomous payment recovery system that analyzes failed transactions, combines customer payment behavior with historical recovery precedents, generates a structured recovery recommendation, validates it through deterministic safety policies, and executes only approved actions through the payment gateway.",
      readmeHighlights: [
        "Core Safety Invariant: The LLM Recommends -> The Policy Layer Governs -> Approved Actions Execute.",
        "Revora is NOT an unconstrained autonomous agent with direct financial access. The LLM acts strictly as an advisory reasoning layer; the deterministic PolicyValidator authoritatively enforces RBI/3DS2 regulatory limits, fraud declines, and retry budgets before any external gateway API call is dispatched.",
        "Dual-context retrieval fusing relational customer profiles with vector similarity search for historical recovery precedents.",
        "Backed by 898 automated Pytest test suites covering state transitions, policy invariants, and idempotent execution."
      ]
    },
    {
      name: "LibrisAI",
      title: "LibrisAI — Voice & Text AI Conversational Book Reading Platform",
      url: "https://github.com/Dharmateja249/LibrisAI",
      language: "TypeScript",
      stack: ["Next.js 16 (App Router)", "React 19", "TypeScript", "Clerk Auth", "MongoDB", "Vercel Blob", "pdfjs-dist"],
      description: "AI-powered conversational reading platform allowing users to interact with books through natural voice and text conversations, featuring automated PDF chapter parsing, secure Clerk authentication, and Vercel Blob storage.",
      readmeHighlights: [
        "Interactive voice and text conversation sessions with persistent history, enabling readers to discuss concepts, ask questions, and explore narratives.",
        "Automated PDF chapter extraction pipeline with pdfjs-dist and Vercel Blob storage, splitting texts into structured chapter segments stored in MongoDB.",
        "Full-stack Next.js 16 App Router architecture with React 19 Server Components and Clerk authentication."
      ]
    },
    {
      name: "DSA_NEETCODE250",
      title: "NeetCode 250 Problem Solutions — Algorithmic Problem Solving",
      url: "https://github.com/Dharmateja249/DSA_NEETCODE250",
      language: "C++",
      stack: ["C++", "Data Structures & Algorithms", "NeetCode.io GitHub Sync"],
      description: "Curated problem submissions for the NeetCode 250 coding interview roadmap, implemented in high-performance C++ focusing on optimal time and space complexity.",
      readmeHighlights: [
        "Covers arrays, two pointers, sliding window, stack, binary search, linked lists, trees, heaps, backtracking, graphs, dynamic programming, and bit manipulation.",
        "Synced directly from NeetCode.io with accepted solutions written in idiomatic C++."
      ]
    },
    {
      name: "GenAI-learning",
      title: "GenAI Learning & Experimentation Lab",
      url: "https://github.com/Dharmateja249/GenAI-learning",
      language: "Python",
      stack: ["Python", "LangChain", "LLMs", "RAG", "Autonomous Agents", "Prompt Engineering"],
      description: "Hands-on experiments learning Generative AI through LangChain, LLMs, RAG pipelines, agentic workflows, and practical applications."
    },
    {
      name: "collabx",
      title: "CollabX — Hackathon Teammate Matchmaker & Collaboration Hub",
      url: "https://github.com/Dharmateja249/collabx",
      language: "JavaScript",
      stack: ["React.js", "Express.js", "Socket.io", "MongoDB", "Node.js"],
      description: "Full-stack teammate-matching platform for hackathons powered by a custom compatibility algorithm (60% skills, 40% interests) with AI-ranked recommendations and real-time chat.",
      readmeHighlights: [
        "Teammate compatibility algorithm (60% skill match, 40% interest alignment) delivering AI-ranked teammate recommendations.",
        "Real-time team chat and notifications using Socket.io backed by MongoDB for reliable message persistence.",
        "15+ platform modules including AI Team Builder, Skill Gap Detector, Kanban Dashboard, and gamified Leaderboard."
      ]
    },
    {
      name: "student-mental-health-prediction-system",
      title: "Student Mental Health Prediction & Explainable AI System",
      url: "https://github.com/Dharmateja249/student-mental-health-prediction-system",
      language: "Python",
      stack: ["Python", "Scikit-learn", "Streamlit", "Random Forest", "SMOTE", "SHAP"],
      description: "Streamlit-based ML risk assessment web app that estimates student depression risk from academic and lifestyle indicators with SHAP-based explainable AI plots.",
      readmeHighlights: [
        "77.2% classification accuracy using Random Forest with SMOTE balancing to address class imbalance.",
        "Integrated SHAP explainable AI with personalized lifestyle and academic intervention recommendations."
      ]
    },
    {
      name: "QUOTEGEN",
      title: "QuoteGen — Full-Stack Quote Synthesis & Rate-Limited REST API",
      url: "https://github.com/Dharmateja249/QUOTEGEN",
      language: "JavaScript",
      stack: ["Node.js", "Express.js", "MongoDB", "JWT Auth", "Bcrypt", "Rate Limiting"],
      description: "Full-stack quote management and generation backend service with secure JWT authentication, AI-powered quote synthesis, favorites curation, and custom rate-limiting middleware."
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = GITHUB_KNOWLEDGE;
}
