// ==========================================================================
// RESUME KNOWLEDGE BASE FOR "ASK ME" RAG ENGINE
// Sourced directly from Golla Dharmateja's official resume
// ==========================================================================

const RESUME_DATA = {
  candidate: {
    name: "Golla Dharmateja",
    title: "Computer Science Undergraduate",
    status: "Seeking Backend, Software Engineering & AI Internships",
    location: "Hyderabad, Telangana, India 500032",
    email: "23211a0599@gmail.com",
    phone: "+91 9515467068",
    linkedin: "https://www.linkedin.com/in/golladharmateja/",
    github: "https://github.com/dharmateja249"
  },

  summary: "I'm Dharmateja, a Computer Science student at B V Raju Institute of Technology (BVRIT), Narsapur. I've always enjoyed figuring out how things work, solving problems, and turning ideas into something useful. I primarily work with C++ and enjoy exploring software development, backend engineering, and Generative AI. My years at Sainik School Kalikiri have played a big part in shaping my discipline, mindset, and the way I approach challenges. I'm someone who enjoys learning by doing, experimenting with new technologies, and constantly pushing myself to build better things.",

  education: [
    {
      institution: "B V Raju Institute of Technology (BVRIT), Narsapur",
      degree: "B.Tech in Computer Science and Engineering",
      period: "2023 — 2027 (Expected)",
      gpa: "CGPA: 8.69 / 10",
      location: "Narsapur, Telangana",
      summary: "My time at BVRIT is centered around hands-on coding, solving problems, and building projects with friends. Between classes in core computer science, I spend most of my time exploring backend development, experimenting with AI tools, and participating in hackathons. Being an NSS volunteer has also kept me grounded and connected with the community.",
      coursework: [
        "Data Structures & Algorithms",
        "Object-Oriented Programming (OOP in C++)",
        "DBMS & SQL",
        "Operating Systems",
        "Computer Networks",
        "Backend Development",
        "Generative AI"
      ]
    },
    {
      institution: "Sainik School Kalikiri (SSKAL)",
      degree: "CBSE Class XII (MBiPC) and Class X",
      period: "2016 — 2023",
      gpa: "Class XII (MBiPC, 2023): 91.8% | Class X (2021): 94.6%",
      location: "Kalikiri, India",
      summary: "Growing up at Sainik School Kalikiri played a huge role in who I am today. Living in a residential military school from an early age taught me self-reliance, time management, and a strong sense of routine—from morning PT and parades to cross-country runs and NCC camps. It gave me a disciplined mindset and the composure to stay calm whenever I face tough challenges.",
      honors: "NCC Cadet 'A' & 'B' Certificate Holder",
      strengths: [
        "NCC Cadet 'A' & 'B' Certified",
        "Discipline & Routine",
        "Team Leadership",
        "Adaptability Under Pressure",
        "Academic Excellence"
      ]
    }
  ],

  technicalSkills: {
    coreCS: ["Data Structures & Algorithms", "OOP", "DBMS", "Operating Systems", "Computer Networks"],
    languages: ["C++", "C", "Python", "JavaScript"],
    frontend: ["React.js", "Next.js", "JavaScript", "HTML5", "CSS3", "Tailwind CSS"],
    backendDatabases: ["Express.js", "FastAPI", "REST APIs", "PostgreSQL", "MongoDB", "Qdrant", "OAuth 2.0 & JWT"],
    machineLearningData: ["Machine Learning", "LangChain", "Scikit-learn", "Pandas", "NumPy", "SHAP", "Gemini API", "RAG"],
    toolsTechnologies: ["Git", "GitHub", "Postman"]
  },

  projects: [
    {
      title: "StudyLM — Citation-Grounded RAG Study Assistant",
      category: "Gen AI / RAG",
      year: "2026",
      tech: ["FastAPI", "PostgreSQL", "Qdrant", "Next.js", "Gemini API"],
      description: "Multimodal RAG study assistant in FastAPI that answers questions from PDFs and YouTube lectures using hybrid search (dense + BM25) with reranking, and highlights the exact source sentence in a Next.js/PDF.js viewer.",
      highlights: [
        "Hybrid search (dense + BM25) with reranking highlighting exact source sentences in a Next.js/PDF.js viewer.",
        "The LLM returns sentence IDs, and the backend validates them and resolves coordinates for source highlighting.",
        "Crash-safe PostgreSQL-backed ingestion queue with retries, zero-downtime re-indexing, and multi-tenant isolation via Google OAuth/JWT validated by 450+ automated tests."
      ],
      metrics: "450+ automated tests • Zero-downtime re-indexing",
      github: "https://github.com/dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant",
    },
    {
      title: "CollabX — Hackathon Team-up Platform",
      category: "Full-Stack Web",
      year: "2026",
      tech: ["React.js", "Express.js", "Socket.io", "MongoDB"],
      description: "Full-stack hackathon teammate-matching platform powered by a custom compatibility algorithm (60% skills, 40% interests) with AI-ranked recommendations.",
      highlights: [
        "Compatibility algorithm (60% skills, 40% interests) delivering AI-ranked teammate recommendations.",
        "Real-time team chat and notifications using Socket.io backed by MongoDB for reliable message persistence.",
        "15+ platform features including AI Team Builder, Skill Gap Detector, Kanban Dashboard, and gamified Leaderboard."
      ],
      metrics: "15+ platform modules • Real-time Socket.io chat",
      github: "https://github.com/dharmateja249/CollabX",
    },
    {
      title: "Student Mental Health Prediction",
      category: "Machine Learning & Healthcare",
      year: "2025",
      tech: ["Python", "Scikit-learn", "Streamlit", "SHAP"],
      description: "End-to-end machine learning application assessing student depression risk from academic and lifestyle indicators, using a Random Forest classifier with SMOTE-based class balancing.",
      highlights: [
        "Achieved 77.2% accuracy in assessing student depression risk using Random Forest and SMOTE balancing.",
        "Streamlit-based prediction pipeline covering data preprocessing, feature engineering, and real-time inference.",
        "Integrated SHAP-based explainable AI with a rule-based recommendation engine to deliver interpretable, personalized interventions."
      ],
      metrics: "77.2% accuracy • Interpretable SHAP AI",
      github: "https://github.com/dharmateja249/student-mental-health-prediction-system",
    },
    {
      title: "Revora — AI Payment Recovery Agent",
      category: "Fintech AI / Autonomous Agents",
      year: "2026",
      tech: ["Python", "FastAPI", "RAG / VectorIndex", "Razorpay API", "PolicyValidator"],
      description: "Payment recovery project that models how a failed transaction can move from a recovery recommendation to policy checks and a gated gateway action.",
      deploymentStatus: "The portfolio documents the implementation and tests. It does not establish a production deployment or processing of live payments.",
      highlights: [
        "The LLM recommends a recovery action, a deterministic PolicyValidator checks it, and an approved action can reach the Razorpay integration with idempotency controls.",
        "Engineered dual-context retrieval fusing relational customer profiles with vector similarity search for historical recovery precedents.",
        "The project uses PII scrubbing and two-tier idempotency locks to guard against duplicate execution, with 898 documented Pytest tests."
      ],
      metrics: "898 Pytest Tests • Policy-Gated AI Decisioning",
      github: "https://github.com/Dharmateja249/Revora",
    },
    {
      title: "LibrisAI — Voice & Text AI Book Companion",
      category: "Conversational AI / Full-Stack",
      year: "2026",
      tech: ["Next.js 16", "React 19", "TypeScript", "Clerk", "MongoDB", "Vercel Blob"],
      description: "AI-powered conversational reading platform allowing users to interact with books through natural voice and text, featuring automated PDF chapter parsing, secure Clerk authentication, and Vercel Blob storage.",
      highlights: [
        "Engineered full-stack conversational reading web app using Next.js 16 (App Router), React 19, and TypeScript with secure Clerk user authentication.",
        "Integrated automated PDF ingestion pipeline with pdfjs-dist and Vercel Blob storage, splitting texts into structured chapter segments stored in MongoDB.",
        "Architected interactive voice and text conversation sessions with persistent history, enabling readers to discuss concepts, ask questions, and explore narratives."
      ],
      metrics: "Voice & Text AI • PDF Ingestion Pipeline",
      github: "https://github.com/Dharmateja249/LibrisAI",
    },
    {
      title: "QuoteGen — AI Quote Generator & Management API",
      category: "Backend & API",
      year: "2026",
      tech: ["Node.js", "Express.js", "MongoDB", "JWT Auth", "Rate Limiting"],
      description: "Full-stack quote management and generation backend service with secure JWT authentication, AI-powered quote synthesis, favorites curation, and rate-limiting middleware.",
      highlights: [
        "Developed modular Express.js REST API with bcrypt password hashing, stateless JWT authentication, and structured error handling.",
        "Integrated AI quote generation engine with MongoDB schemas for managing quotes, author metadata, and persistent user favorite collections.",
        "Built custom API rate-limiting middleware to protect endpoints from abuse, with full CRUD controller architecture and database indexing."
      ],
      metrics: "JWT Authentication • Rate-Limited REST API",
      github: "https://github.com/Dharmateja249/QUOTEGEN",
    }
  ],

  publications: [
    {
      title: "Automated Detection and Analysis of Retinal Abnormalities for Early Diabetic Retinopathy",
      venue: "2025 International Conference on Computing Technologies (ICOCT) & IEEE Xplore",
      year: "2025",
      details: "Co-authored peer-reviewed paper on deep learning-based diabetic retinopathy detection using retinal fundus image analysis; presented at IEEE conference."
    }
  ],

  certifications: [
    {
      id: "cert_aws_cloud_practitioner",
      title: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services (AWS)",
      date: "December 19, 2026 – December 19, 2029",
      type: "Cloud Computing",
      category: "devops",
      badge: "Foundational Certification",
      description: "Foundational knowledge of AWS cloud concepts, core services, security and pricing.",
      verificationUrl: "https://www.credly.com/badges/a64d935d-5501-4903-9353-da8e90982830/public_url",
      image: "certificates/aws-cloud-practitioner-certificate.png",
      pdf: "certificates/aws-cloud-practitioner-certificate.pdf"
    },
    {
      id: "cert_devops_programme",
      title: "AI - DevOps Engineer Certificate Programme",
      issuer: "Reliance Foundation Skilling Academy",
      date: "September 2026",
      credentialId: "RFSA000629610",
      type: "Technical & DevOps",
      category: "devops",
      badge: "Professional Programme",
      description: "Comprehensive industry program covering AI-integrated DevOps methodologies, continuous integration & continuous deployment (CI/CD) pipelines, cloud automation, containerization, and modern release engineering.",
      image: "certificates/reliance-ai-devops-engineer.png",
      pdf: "certificates/reliance-ai-devops-engineer.pdf"
    },
    {
      id: "cert_devops_foundation",
      title: "AI - DevOps Engineer Foundation Course",
      issuer: "Reliance Foundation Skilling Academy",
      date: "September 2026",
      credentialId: "RFSA000629590",
      type: "Technical & DevOps",
      category: "devops",
      badge: "Foundation Certificate",
      description: "Mastered foundational DevOps practices including distributed version control workflows, automated build scripts, Linux infrastructure management, and AI tooling for software engineering operations.",
      image: "certificates/reliance-ai-devops-foundation.png",
      pdf: "certificates/reliance-ai-devops-foundation.pdf"
    },
    {
      id: "cert_nptel_english_90",
      title: "English Language for Competitive Exams",
      issuer: "NPTEL & IIT Madras (MoE, Govt. of India)",
      date: "Jan — Apr 2026",
      credentialId: "NPTEL26HS74S356203713",
      type: "NPTEL Online Certification",
      category: "nptel",
      badge: "Elite + Gold Medal (90%)",
      score: "90% (Assignments: 25/25)",
      description: "Secured top-tier Elite + Gold Medal rank with 90% consolidated score and 100% assignment score in a 12-week intensive course administered by IIT Madras.",
      image: "certificates/nptel-english-competitive-exams-90.png",
      pdf: "certificates/nptel-english-competitive-exams-90.pdf"
    },
    {
      id: "cert_nptel_soft_skills_leadership_88",
      title: "Developing Soft Skills and Leadership Through Indian Knowledge System",
      issuer: "NPTEL & IIT Roorkee (MoE, Govt. of India)",
      date: "Jul — Oct 2026",
      credentialId: "NPTEL26HS133S868104940",
      type: "NPTEL Online Certification",
      category: "nptel",
      badge: "Elite (88%)",
      score: "88% (Assignments: 25/25, Exam: 63/75)",
      description: "Achieved Elite standing with an 88% consolidated score in a 12-week program conducted by IIT Roorkee, demonstrating leadership psychology, ethical communication, and strategic thinking.",
      image: "certificates/nptel-soft-skills-leadership-88.png",
      pdf: "certificates/nptel-soft-skills-leadership-88.pdf"
    },
    {
      id: "cert_nptel_soft_skills_70",
      title: "Soft Skills",
      issuer: "NPTEL & IIT Roorkee (MoE, Govt. of India)",
      date: "Jul — Oct 2025",
      credentialId: "NPTEL25HS159S458212615",
      type: "NPTEL Online Certification",
      category: "nptel",
      badge: "Elite (70%)",
      score: "70% (Assignments: 16.16/25, Exam: 54/75)",
      description: "Completed 12-week national certification by IIT Roorkee with Elite certification, covering interpersonal communication, cross-functional collaboration, and professional workplace conduct.",
      image: "certificates/nptel-soft-skills-70.png",
      pdf: "certificates/nptel-soft-skills-70.pdf"
    }
  ],

  leadership: [
    {
      role: "NCC (National Cadet Corps) Cadet | A & B Certificate Holder",
      organization: "Sainik School Kalikiri (SSKAL)",
      period: "2019 — 2023",
      details: "Completed structured NCC military training across camps and drills, earning the B Certificate for proficiency in discipline and leadership."
    },
    {
      role: "NSS (National Service Scheme) Volunteer",
      organization: "BVRIT, Narsapur",
      period: "2023 — Present",
      details: "Contribute to community outreach initiatives, organizing blood donation camps and public health awareness drives."
    }
  ]
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = RESUME_DATA;
}
