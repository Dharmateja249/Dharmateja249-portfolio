// ==========================================================================
// PORTFOLIO INTERACTIVITY & BACKUP TEJA AI TWIN CHATBOT CONTROLLER
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // 1. BACKUP TEJA: AI TWIN CHATBOT & ENLARGED CONVERSATION MANAGER
  // -------------------------------------------------------------------------
  const backupTejaModal = document.getElementById('backupTejaChatModal');
  const chatbotWindow = document.getElementById('chatbotWindow');
  const chatbotCloseBtn = document.getElementById('chatbotCloseBtn');
  const chatbotExpandBtn = document.getElementById('chatbotExpandBtn');
  const chatbotResetBtn = document.getElementById('chatbotResetBtn');
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatbotInput = document.getElementById('chatbotInput');
  const chatbotSendBtn = document.getElementById('chatbotSendBtn');
  const floatingChatLauncher = document.getElementById('floatingChatLauncher');
  const navBackupTejaBtn = document.getElementById('navBackupTejaBtn');
  const ragForm = document.getElementById('ragForm');
  const ragQuery = document.getElementById('ragQuery');
  const askSubmitBtn = document.getElementById('askSubmitBtn');
  const heroPromptChips = document.querySelectorAll('.prompt-chip');
  const chatChips = document.querySelectorAll('.chat-chip');

  // In-memory conversation history (never erased during session)
  let conversationHistory = [];

  function formatTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function formatBotAnswer(rawText) {
    if (!rawText) return '';
    let text = rawText.replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[character]);

    // Headers (### Heading)
    text = text.replace(/^###\s+(.*)$/gm, '<h4 style="margin: 10px 0 6px; font-size: 0.98rem; color: #f59e0b; font-weight: 700;">$1</h4>');
    text = text.replace(/^##\s+(.*)$/gm, '<h3 style="margin: 12px 0 6px; font-size: 1.05rem; color: #e5a93c; font-weight: 700;">$1</h3>');

    // Horizontal divider ---
    text = text.replace(/^---+$/gm, '<hr style="border: none; border-top: 1px solid rgba(255,255,255,0.12); margin: 12px 0;">');

    // Bold **text**
    text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

    // Math notations like $O(N)$ or $O(\log N)$
    text = text.replace(/\$([^\$]+)\$/g, '<code style="background: rgba(255,255,255,0.08); padding: 2px 5px; border-radius: 4px; font-size: 0.85em; color: #fbbf24;">$1</code>');

    // Italic *text* (after bold is done)
    text = text.replace(/\*([^\*]+)\*/g, '<em>$1</em>');

    // Markdown links [text](url)
    text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: #e5a93c; text-decoration: underline;">$1</a>');

    // Convert raw URLs into clickable links (if not already inside an anchor tag)
    text = text.replace(/(^|[^"'])(https?:\/\/[^\s<]+)/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer" style="color: #e5a93c; text-decoration: underline;">$2</a>');

    // Bullet points (* or - at line start)
    text = text.replace(/^[\*\-]\s+(.*)$/gm, '<div style="margin: 4px 0 4px 12px; line-height: 1.5;">&bull; $1</div>');

    // Numbered list items (1. text at line start)
    text = text.replace(/^(\d+)\.\s+(.*)$/gm, '<div style="margin: 6px 0 4px 4px; line-height: 1.5;"><strong style="color: #fbbf24;">$1.</strong> $2</div>');

    // Paragraph breaks
    text = text.replace(/\n\n+/g, '<br><br>');
    text = text.replace(/\n/g, '<br>');

    return text;
  }

  function scrollToBottom() {
    if (chatbotMessages) {
      chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    }
  }

  // Scroll so the new question is pinned near the top of the chat viewport,
  // allowing the user to immediately read the answer from line 1 with zero manual scrolling.
  function scrollToMessage(element) {
    if (!chatbotMessages || !element) return;
    const performScroll = () => {
      const targetTop = Math.max(0, element.offsetTop - 12);
      chatbotMessages.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      });
    };
    performScroll();
    setTimeout(performScroll, 60);
    setTimeout(performScroll, 180);
  }

  // Open Chatbot
  function openChatbot() {
    if (backupTejaModal) {
      backupTejaModal.classList.add('active');
      backupTejaModal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('chatbot-open');
      setTimeout(() => {
        if (chatbotInput) chatbotInput.focus();
        scrollToBottom();
      }, 150);
    }
  }

  // Close Chatbot
  function closeChatbot() {
    if (backupTejaModal) {
      backupTejaModal.classList.remove('active');
      backupTejaModal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('chatbot-open');
    }
  }

  // Toggle Size
  function toggleExpandChatbot() {
    if (backupTejaModal) {
      backupTejaModal.classList.toggle('expanded');
      const icon = chatbotExpandBtn ? chatbotExpandBtn.querySelector('i') : null;
      if (icon) {
        if (backupTejaModal.classList.contains('expanded')) {
          icon.className = 'fa-solid fa-compress';
        } else {
          icon.className = 'fa-solid fa-up-right-and-down-left-from-center';
        }
      }
      setTimeout(scrollToBottom, 200);
    }
  }

  // Teja Executive Golden Monogram Avatar Badge HTML
  const tejaAvatarBadgeHtml = `<div class="teja-avatar-badge" aria-label="Teja"><svg class="monogram-avatar-svg" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="22" cy="22" r="21" stroke="#e5a93c" stroke-width="2" fill="#181a1f"/><path d="M16 13H23C27.5 13 30.5 16.5 30.5 22C30.5 27.5 27.5 31 23 31H16V13Z" stroke="#e5a93c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 18V26" stroke="#e5a93c" stroke-width="2.2" stroke-linecap="round"/></svg></div>`;

  // Reset Conversation
  function resetConversation() {
    conversationHistory = [];
    window.PortfolioRAG?.resetConversation();
    if (chatbotSendBtn) chatbotSendBtn.disabled = false;
    if (askSubmitBtn) askSubmitBtn.disabled = false;
    if (chatbotMessages) {
      chatbotMessages.innerHTML = `
        <div class="chat-msg chat-msg-bot">
          <div class="chat-msg-avatar">
            ${tejaAvatarBadgeHtml}
            <span class="avatar-status-dot"></span>
          </div>
          <div class="chat-msg-content">
            <div class="chat-msg-sender">Teja <span class="badge-bot">AI Twin</span></div>
            <div class="chat-msg-bubble">
              Hey, I’m Teja’s AI Twin. Ask me what I built, what I learned, or how I’d explain a project in an interview. Follow-up questions are welcome.
            </div>
            <span class="chat-msg-time">${formatTime()}</span>
          </div>
        </div>
      `;
      chatbotMessages.scrollTop = 0;
    }
  }

  // Send message to Backup Teja and preserve history
  async function sendChatMessage(query) {
    if (!query || !query.trim() || chatbotSendBtn?.disabled) return;
    const session = window.PortfolioRAG?.sessionContext;
    const cleanQuery = query.trim();

    // 1. Ensure modal is open so recruiter sees the interaction
    openChatbot();

    // 2. Clear input fields
    if (chatbotInput) chatbotInput.value = '';
    if (ragQuery) ragQuery.value = '';

    const timeStr = formatTime();

    // 3. Append User Message Bubble
    const userMsgEl = document.createElement('div');
    userMsgEl.className = 'chat-msg chat-msg-user';
    userMsgEl.innerHTML = `
      <div class="chat-msg-bubble">${cleanQuery.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
      <span class="chat-msg-time">${timeStr} &bull; Recruiter</span>
    `;
    chatbotMessages.appendChild(userMsgEl);
    conversationHistory.push({ role: 'user', text: cleanQuery, time: timeStr });
    scrollToMessage(userMsgEl);

    // 4. Append Typing Indicator
    const typingEl = document.createElement('div');
    typingEl.className = 'chat-msg chat-msg-bot typing-indicator-msg';
    typingEl.id = 'chatbotTypingIndicator';
    typingEl.innerHTML = `
      <div class="chat-msg-avatar">
        ${tejaAvatarBadgeHtml}
        <span class="avatar-status-dot"></span>
      </div>
      <div class="chat-msg-content">
        <div class="chat-msg-sender">Teja <span class="badge-bot">AI Twin</span></div>
        <div class="chat-msg-bubble typing-bubble">
          <span>Searching resume &amp; engineering knowledge base</span>
          <span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>
        </div>
      </div>
    `;
    chatbotMessages.appendChild(typingEl);

    // Disable send buttons while thinking
    if (chatbotSendBtn) chatbotSendBtn.disabled = true;
    if (askSubmitBtn) askSubmitBtn.disabled = true;

    try {
      // 5. Query the RAG Engine
      const answer = await window.PortfolioRAG.askQuestion(cleanQuery);
      if (session !== window.PortfolioRAG?.sessionContext) return;
      const formattedAnswer = formatBotAnswer(answer);

      // Remove typing indicator
      const activeTyping = document.getElementById('chatbotTypingIndicator');
      if (activeTyping) activeTyping.remove();

      // 6. Append Teja Response Bubble (PRESERVING ALL PREVIOUS MESSAGES)
      const botMsgEl = document.createElement('div');
      botMsgEl.className = 'chat-msg chat-msg-bot';
      botMsgEl.innerHTML = `
        <div class="chat-msg-avatar">
          ${tejaAvatarBadgeHtml}
          <span class="avatar-status-dot"></span>
        </div>
        <div class="chat-msg-content">
          <div class="chat-msg-sender">Teja <span class="badge-bot">AI Twin</span></div>
          <div class="chat-msg-bubble">
            ${formattedAnswer}
          </div>
          <span class="chat-msg-time">${formatTime()}</span>
        </div>
      `;
      chatbotMessages.appendChild(botMsgEl);
      conversationHistory.push({ role: 'bot', text: answer, time: formatTime() });
      scrollToMessage(userMsgEl);
    } catch (err) {
      if (session !== window.PortfolioRAG?.sessionContext) return;
      console.error('Teja RAG Error:', err);
      const activeTyping = document.getElementById('chatbotTypingIndicator');
      if (activeTyping) activeTyping.remove();

      const errorMsgEl = document.createElement('div');
      errorMsgEl.className = 'chat-msg chat-msg-bot';
      errorMsgEl.innerHTML = `
        <div class="chat-msg-avatar">
          ${tejaAvatarBadgeHtml}
        </div>
        <div class="chat-msg-content">
          <div class="chat-msg-sender">Teja <span class="badge-bot">AI Twin</span></div>
          <div class="chat-msg-bubble" style="border-color: #f87171;">
            Sorry! I encountered a momentary issue retrieving that context. Please try asking again or reach out directly via email at <a href="mailto:23211a0599@gmail.com">23211a0599@gmail.com</a>.
          </div>
          <span class="chat-msg-time">${formatTime()}</span>
        </div>
      `;
      chatbotMessages.appendChild(errorMsgEl);
      scrollToMessage(userMsgEl);
    } finally {
      if (session === window.PortfolioRAG?.sessionContext) {
        if (chatbotSendBtn) chatbotSendBtn.disabled = false;
        if (askSubmitBtn) askSubmitBtn.disabled = false;
        if (chatbotInput) chatbotInput.focus();
      }
    }
  }

  // Event Listeners for opening chatbot
  if (floatingChatLauncher) {
    floatingChatLauncher.addEventListener('click', openChatbot);
  }
  if (navBackupTejaBtn) {
    navBackupTejaBtn.addEventListener('click', openChatbot);
  }

  // When recruiter focuses or clicks on the hero input box, smoothly enlarge into the centered chatbot
  if (ragQuery) {
    ragQuery.addEventListener('focus', () => {
      const currentQuery = ragQuery.value;
      openChatbot();
      if (chatbotInput && currentQuery) {
        chatbotInput.value = currentQuery;
      }
      ragQuery.blur();
    });
  }

  // Event Listeners for closing and expanding
  if (chatbotCloseBtn) {
    chatbotCloseBtn.addEventListener('click', closeChatbot);
  }
  if (chatbotExpandBtn) {
    chatbotExpandBtn.addEventListener('click', toggleExpandChatbot);
  }
  if (chatbotResetBtn) {
    chatbotResetBtn.addEventListener('click', resetConversation);
  }

  // Close when clicking backdrop outside window
  if (backupTejaModal) {
    backupTejaModal.addEventListener('click', (e) => {
      if (e.target === backupTejaModal) {
        closeChatbot();
      }
    });
  }

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backupTejaModal && backupTejaModal.classList.contains('active')) {
      closeChatbot();
    }
  });

  // Handle Chatbot Modal Form Submit
  if (chatbotForm) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (chatbotInput) {
        sendChatMessage(chatbotInput.value);
      }
    });
  }

  // Handle Hero Form Submit (enlarges into chatbot and answers)
  if (ragForm) {
    ragForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (ragQuery && ragQuery.value.trim()) {
        sendChatMessage(ragQuery.value);
      } else {
        openChatbot();
      }
    });
  }

  // Handle Hero Quick Prompt Chips
  heroPromptChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const question = chip.getAttribute('data-question');
      if (question) {
        sendChatMessage(question);
      }
    });
  });

  // Handle In-Chat Quick Prompt Chips
  chatChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const question = chip.getAttribute('data-question');
      if (question) {
        sendChatMessage(question);
      }
    });
  });

  // 2. Mobile Menu Toggle
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('mobile-open');
      const icon = mobileToggle.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-xmark');
      }
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('mobile-open');
        const icon = mobileToggle.querySelector('i');
        if (icon) {
          icon.classList.add('fa-bars');
          icon.classList.remove('fa-xmark');
        }
      });
    });
  }

  // 3. Contact Form Submission Handling
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');

  if (contactForm && contactFeedback) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('contactName').value.trim();
      const email = document.getElementById('contactEmail').value.trim();
      const message = document.getElementById('contactMessage').value.trim();
      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
      contactFeedback.textContent = 'Your email draft is ready. Send it from your email app, or copy the email address above.';
      contactFeedback.className = 'contact-feedback-msg draft-ready';
      window.location.href = `mailto:23211a0599@gmail.com?subject=${subject}&body=${body}`;
    });
  }

  const projectData = {
    "1": {
      title: "StudyLM — Multimodal, Citation-Grounded Study Assistant",
      tag: "FastAPI 0.115+ • PostgreSQL • Qdrant • Next.js 15 • React 19 • Gemini API",
      metric: "450+ Automated Tests • Sentence-Level Citations • Zero-Downtime Re-indexing",
      detailedSummary: [
        "<strong>StudyLM</strong> is an end-to-end, multimodal Retrieval-Augmented Generation (RAG) platform built to solve the foundational vulnerability of generative AI in education: generative hallucinations. While off-the-shelf LLMs frequently generate persuasive yet fabricated citations, StudyLM enforces mathematical grounding across multi-hundred-page textbooks, lecture slides, and video lecture transcripts.",
        "The platform improves traceability through a <strong>deterministic citation invariant</strong>: generated citations are checked by the backend. Instead, the model outputs strictly structured sentence citation identifiers, which the FastAPI backend independently verifies against ground-truth coordinate bounding boxes. The Next.js frontend then highlights the exact sentence directly on the physical page inside a custom PDF.js canvas viewer in real time.",
        "Under the hood, StudyLM runs a hybrid retrieval pipeline pairing dense semantic embeddings in <strong>Qdrant Cloud</strong> with lexical <strong>BM25 keyword search</strong> merged through Reciprocal Rank Fusion (RRF) and cross-encoder reranking. Ingestion is managed by an asynchronous, crash-safe PostgreSQL worker queue with exponential backoff retries and zero-downtime collection re-indexing, validated across <strong>450+ automated tests</strong>."
      ],
      techStack: {
        "Backend Architecture": ["FastAPI 0.115+", "Python 3.12", "Uvicorn", "Pydantic v2 Models"],
        "Frontend & Viewer": ["Next.js 15.1 (App Router)", "React 19", "TypeScript 5.7", "Tailwind CSS", "PDF.js Custom Canvas Viewer"],
        "Vector Search & RAG": ["Qdrant Cloud Vector Database", "Dense Vector Embeddings", "BM25 Keyword Search", "Reciprocal Rank Fusion (RRF)", "Cross-Encoder Reranker"],
        "Database & Ingestion Queue": ["Neon Serverless PostgreSQL", "SQLAlchemy", "Async Worker Queue with Exponential Retries"],
        "AI Models & Security": ["Google Gemini 1.5 Pro / Flash", "Google OAuth 2.0", "Stateless JWT Authentication", "Multi-Tenant Workspace Isolation"],
        "Testing & DevOps": ["450+ Automated Pytest Test Suites", "Docker", "GitHub Actions CI"]
      },
      highlights: [
        "<strong>Strict Anti-Hallucination Guardrail</strong>: The LLM outputs solely citation sentence identifiers; the backend cryptographically resolves bounding coordinates and rejects ungrounded claims before any answer reaches the UI.",
        "<strong>Hybrid Dense + Lexical Retrieval</strong>: Combines dense semantic vector embeddings in Qdrant with BM25 keyword matching, scored and fused via Reciprocal Rank Fusion (RRF) and refined with a cross-encoder reranker for pinpoint relevance.",
        "<strong>Crash-Safe Asynchronous Ingestion Queue</strong>: PostgreSQL-backed worker queue handles massive 500+ page textbook PDFs and video transcripts with automatic checkpointing and exponential retry backoffs.",
        "<strong>Zero-Downtime Collection Re-Indexing</strong>: Dual-collection blue/green swapping in Qdrant ensures search queries remain fully operational with zero downtime during background document re-embedding.",
        "<strong>Multi-Tenant Workspace Isolation</strong>: Cryptographic tenant separation ensuring each user's uploaded materials, private notes, and vector embeddings are securely segmented via Google OAuth and JWT.",
        "<strong>450+ Automated Test Suites</strong>: Rigorous test coverage across API contracts, concurrency locks, vector retrieval thresholds, and PDF coordinate resolution."
      ],
      features: [
        "<strong>Interactive Sentence-Level PDF Highlighting</strong>: Instant deep-linking from AI answers directly to highlighted coordinates inside the PDF viewer.",
        "<strong>Multimodal Lecture Ingestion</strong>: Seamlessly parses PDF slides, handwritten notes, and YouTube video lecture transcripts with timestamp synchronization.",
        "<strong>Interactive Study Flashcards & Quizzes</strong>: Automatically synthesizes spaced-repetition study decks grounded strictly in the user's uploaded materials.",
        "<strong>Context-Aware Multi-Turn Question Answering</strong>: Conversational memory scoped exclusively to the active document workspace."
      ],
      github: "https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant",
    },
    "2": {
      title: "CollabX — Hackathon Teammate Matchmaker & Collaboration Hub",
      tag: "React.js • Node.js • Express.js • Socket.io • MongoDB Atlas",
      metric: "15+ Modules • Real-Time WebSockets • Compatibility Matching Algorithm",
      detailedSummary: [
        "<strong>CollabX</strong> is a full-stack collaboration platform designed to eliminate the single most common failure point at developer hackathons: chaotic, last-minute team formation. Solo participants frequently drop out of hackathons because they struggle to find peers with complementary skill sets (such as pairing a backend developer with a UI/UX designer and ML engineer). CollabX provides an algorithmic matchmaking and workspace hub that connects developers into balanced, high-velocity teams.",
        "At the core of the platform is a custom <strong>compatibility scoring algorithm</strong> that evaluates candidate profiles across technical skills (60% weight) and project interests (40% weight). Once teams match, CollabX transitions from a matchmaker into an all-in-one collaborative sprint workspace featuring bi-directional real-time group chat powered by <strong>Socket.io</strong>, dynamic Kanban sprint boards, and proactive skill-gap detection.",
        "Built with a responsive React frontend and a modular Express.js REST API backed by MongoDB Atlas, CollabX incorporates <strong>15+ comprehensive modules</strong> including AI Team Builder, Skill Gap Detector, Kanban Sprint Manager, and a gamified achievement leaderboard."
      ],
      techStack: {
        "Frontend & UI": ["React.js (Vite)", "Tailwind CSS", "Framer Motion", "Context API", "Lucide React Icons"],
        "Backend & REST API": ["Node.js", "Express.js RESTful Architecture", "Modular MVC Pattern"],
        "Real-Time Sync": ["Socket.io (WebSockets with polling fallback)", "Room-based Channel Multiplexing"],
        "Database & Schemas": ["MongoDB Atlas", "Mongoose ODM", "Compound Indexing", "Document Relationships"],
        "Auth & Security": ["JSON Web Tokens (JWT)", "Bcrypt Password Hashing", "CORS Policy Configuration"],
        "Productivity Modules": ["Interactive Drag-and-Drop Kanban Board", "Skill Gap Detector", "Gamified Leaderboard"]
      },
      highlights: [
        "<strong>Custom Teammate Compatibility Engine</strong>: Evaluates technical stacks, past project experience, and hackathon track preferences (60% skill match, 40% interest alignment) to output ranked compatibility percentages.",
        "<strong>Bi-Directional Real-Time Messaging</strong>: Socket.io channels with typing indicators, delivery confirmations, persistent MongoDB chat logs, and private team rooms.",
        "<strong>Proactive Skill Gap Detector</strong>: Analyzes the roster of an incomplete team and highlights critical missing proficiencies (e.g. 'Team has 3 frontend devs but no backend/DB engineer').",
        "<strong>Real-Time Kanban Sprint Board</strong>: Dynamic drag-and-drop task workflow enabling team members to coordinate feature backlogs, code reviews, and submission deadlines during 24-48 hour hackathon sprints.",
        "<strong>Gamified Community Leaderboard</strong>: Tracks and rewards peer reviews, verified skill endorsements, and successful project completions to encourage active community collaboration."
      ],
      features: [
        "<strong>AI Team Builder Recommendation</strong>: One-click matching that suggests optimal team rosters based on registered hackathon participants.",
        "<strong>User Profile & Portfolio Showcase</strong>: Highlights candidate GitHub portfolios, verified skill tags, and past hackathon badges.",
        "<strong>Team Invitation & Request System</strong>: Seamless invite workflows with accept/decline state management and instant push notifications.",
        "<strong>Sprint Milestones & Progress Tracking</strong>: Visual completion charts that keep hackathon projects on schedule during high-pressure sprint deadlines."
      ],
      github: "https://github.com/Dharmateja249/collabx",
    },
    "3": {
      title: "Student Mental Health Prediction & Explainable AI System",
      tag: "Python • Scikit-learn • Random Forest • SMOTE • SHAP • Streamlit",
      metric: "77.2% Balanced Accuracy • SHAP Explainable AI • SMOTE Class Balancing",
      detailedSummary: [
        "<strong>Student Mental Health Prediction System</strong> is an end-to-end applied machine learning platform engineered to address the escalating crisis of student burnout and mental health distress in higher education. Academic pressure, sleep deprivation, financial stress, and lifestyle shifts often compound unnoticed until acute academic crises occur. This platform provides an interpretable, early-warning assessment tool that estimates depression and burnout risks from lifestyle and academic indicators.",
        "A primary challenge in medical and psychological datasets is severe class imbalance, which causes naive models to falsely favor the majority class. This system resolves the imbalance through <strong>SMOTE (Synthetic Minority Over-sampling Technique)</strong>, training a fine-tuned <strong>Random Forest ensemble classifier</strong> that achieves <strong>77.2% balanced classification accuracy</strong> across stratified cross-validation folds.",
        "Crucially, the system refuses to act as an uninterpretable 'black box'. Integrating <strong>SHAP (SHapley Additive exPlanations)</strong> with TreeExplainer, the platform generates clear visual waterfall charts explaining exactly why a prediction was made—isolating whether sleep deficit, academic study load, or financial stress contributed most heavily—paired with actionable non-clinical lifestyle recommendations."
      ],
      techStack: {
        "Machine Learning": ["Scikit-learn", "Random Forest Classifier", "SMOTE (imbalanced-learn)", "Hyperparameter Grid Search"],
        "Explainable AI (XAI)": ["SHAP (SHapley Additive exPlanations)", "TreeExplainer", "Feature Importance Attribution"],
        "Data Science & Analytics": ["Pandas", "NumPy", "StandardScaler", "Matplotlib", "Seaborn"],
        "Application & Web UI": ["Streamlit", "Python 3.10+", "Interactive Plotting Widgets"],
        "Evaluation & Metrics": ["Stratified K-Fold Cross Validation", "Confusion Matrix Analysis", "ROC-AUC & F1-Score"]
      },
      highlights: [
        "<strong>77.2% Balanced Classification Accuracy</strong>: Outperformed baseline Logistic Regression and Support Vector Machines through ensemble tree bagging and feature selection.",
        "<strong>SMOTE Imbalance Elimination</strong>: Synthetically augmented minority class samples in feature space, eliminating majority-class bias without duplicating noise.",
        "<strong>SHAP Interpretability Layer</strong>: Breaks down complex non-linear feature interactions into individual Shapley values for transparent, clinically meaningful decision explanations.",
        "<strong>Robust Feature Preprocessing Pipeline</strong>: Built end-to-end data pipelines handling categorical encoding, missing value imputation, and feature standardization.",
        "<strong>Actionable Non-Clinical Guidance Engine</strong>: Translates model outputs into clear, constructive intervention tips focused on sleep hygiene, study scheduling, and counseling resources."
      ],
      features: [
        "<strong>Interactive Lifestyle Assessment Form</strong>: Intuitive web interface capturing sleep hours, study duration, CGPA, social connectivity, and lifestyle habits.",
        "<strong>Dynamic Risk Scoring</strong>: Immediate risk categorization (Low, Moderate, High) with calibrated probability confidence bars.",
        "<strong>Visual Feature Importance Plots</strong>: Real-time interactive SHAP waterfall and bar plots showing positive/negative influence per feature.",
        "<strong>Tailored Intervention Playbook</strong>: Personalized suggestions generated dynamically based on the student's highest-risk lifestyle factors."
      ],
      github: "https://github.com/Dharmateja249/student-mental-health-prediction-system",
    },
    "4": {
      title: "Revora — Adaptive AI Payment Recovery Agent",
      tag: "Python • FastAPI • Deterministic PolicyValidator • Razorpay Gateway • RAG",
      metric: "898 Automated Pytest Tests • Policy-Gated Financial Safety • Two-Tier Idempotency",
      detailedSummary: [
        "<strong>Revora</strong> is an enterprise-grade autonomous revenue recovery engine built to solve the multi-billion dollar problem of failed transactions in digital commerce and SaaS subscriptions. When transactions fail due to network drops, insufficient funds, or transient bank gateway errors, naive automated retries cost businesses dearly—triggering card network velocity bans, chargeback penalties, fraud flags, and involuntary customer churn. Revora replaces naive retries with intelligent, policy-governed autonomous recovery.",
        "Revora's foundational engineering invariant is: <strong>'The LLM Recommends ➔ The Policy Layer Governs ➔ Approved Actions Execute.'</strong> Revora explicitly rejects the dangerous pattern of giving unconstrained autonomous agents direct financial execution access. The LLM acts purely as an advisory reasoning layer, synthesizing customer behavioral context. Every proposed retry, discount offer, or outreach is authoritatively gated by a deterministic <strong>PolicyValidator</strong> that strictly enforces RBI guidelines, 3DS2 compliance, velocity limits, and cooldown intervals before any external gateway API is touched.",
        "Revora features a <strong>dual-context retrieval engine</strong> that fuses relational customer history (past payment reliability, lifetime value, transaction patterns) with vector similarity search over historical recovery precedents. The system guarantees financial safety with distributed two-tier idempotency locks, automated PII scrubbing, and <strong>898 automated Pytest tests</strong>."
      ],
      techStack: {
        "Core Backend": ["Python 3.11+", "FastAPI", "Uvicorn", "Pydantic v2 Models"],
        "AI & Reasoning Engine": ["LangChain", "Dual-Context Retrieval (Relational + Vector RAG)", "Prompt Governance"],
        "Payment & Financial": ["Razorpay Gateway API", "Webhook Signature Verification", "3DS2 Authentication Protocols"],
        "Safety & Invariants": ["Deterministic PolicyValidator Engine", "Finite State Machine (FSM)", "RBI Regulatory Enforcement"],
        "Reliability & Concurrency": ["Two-Tier Distributed Idempotency Locks", "PII Sanitization Middleware", "Redis Caching"],
        "Verification & Quality": ["898 Automated Pytest Test Suites", "Mutation Testing", "CI Quality Gates"]
      },
      highlights: [
        "<strong>Non-Bypassable Financial Safety Invariant</strong>: The LLM has zero direct gateway credentials. Proposed interventions must pass mathematical validation through the PolicyValidator state machine.",
        "<strong>Dual-Context Context Fusion</strong>: Correlates relational customer financial health metrics with vector embeddings of historical recovery cases to predict optimal recovery timing and channels.",
        "<strong>Two-Tier Distributed Idempotency Locks</strong>: Cryptographically generated idempotency keys prevent duplicate transaction attempts, even under high concurrency or repeated webhook retries.",
        "<strong>Strict Regulatory & RBI Compliance</strong>: Automated enforcement of Indian and international payment mandates, including 3DS2 challenge flows, velocity cooling, and merchant risk thresholds.",
        "<strong>Automated PII Masking Pipeline</strong>: Zero sensitive cardholder data, CVVs, or personally identifiable information ever enters the LLM prompt context.",
        "<strong>898 Automated Test Suites</strong>: Exhaustive test suite verifying state machines, policy invariant violations, concurrency race conditions, and graceful gateway error degradation."
      ],
      features: [
        "<strong>Smart Adaptive Recovery Schedules</strong>: Dynamically determines optimal retry windows (e.g. pay cycle timing vs. immediate retry) based on failure cause codes.",
        "<strong>Personalized Multi-Channel Outreach</strong>: Generates contextual, tone-adapted email and SMS payment recovery links tailored to customer relationship value.",
        "<strong>Real-Time Gateway Webhook Listener</strong>: Validates HMAC SHA-256 webhook signatures from payment gateways with sub-10ms event acknowledgment.",
        "<strong>Auditable Decision Trace Logs</strong>: Every decision records the LLM reasoning chain alongside the deterministic validator's pass/fail audit trail."
      ],
      github: "https://github.com/Dharmateja249/Revora",
    },
    "5": {
      title: "LibrisAI — Voice & Text AI Conversational Book Reading Platform",
      tag: "Next.js 16 • React 19 • TypeScript • Clerk Auth • MongoDB • Vercel Blob",
      metric: "Next.js 16 App Router • Voice & Text Synthesis • Automated PDF Pipeline",
      detailedSummary: [
        "<strong>LibrisAI</strong> is an interactive conversational reading companion built to transform static digital books into engaging, two-way dialogues. Reading complex literature, philosophy, or dense technical manuscripts is often a solitary and cognitively demanding experience. LibrisAI allows readers to actively converse with their books through natural speech and real-time text, asking for character motivations, conceptual clarifications, and thematic analysis.",
        "Engineered on the bleeding edge of the React ecosystem using <strong>Next.js 16 (App Router)</strong> and <strong>React 19 Server Components</strong>, LibrisAI delivers sub-second page transitions, streaming AI responses, and zero-bundle-overhead server actions. User authentication and secure personal library management are handled via Clerk with enterprise-grade session encryption.",
        "When a user uploads a PDF manuscript, an automated parsing pipeline powered by <strong>pdfjs-dist</strong> extracts chapter hierarchies, table of contents, and structural metadata. Book binaries are stored securely in Vercel Blob, while text chunks are indexed in MongoDB Atlas. The frontend integrates the Web Speech API for natural hands-free voice conversations."
      ],
      techStack: {
        "Frontend Framework": ["Next.js 16 (App Router)", "React 19 Server Components", "TypeScript 5+", "Tailwind CSS"],
        "Voice & Conversational AI": ["Web Speech API (Speech Recognition & Synthesis)", "Google Gemini API", "Conversational Prompt Memory"],
        "Document Processing": ["pdfjs-dist Chapter Extraction", "Text Hierarchy Chunking", "Vercel Blob Storage"],
        "Database & Schemas": ["MongoDB Atlas", "Mongoose ORM", "Indexed Book & Session Models"],
        "Authentication & Security": ["Clerk Authentication (OAuth 2.0, Multi-Factor)", "Protected Route Middleware"],
        "Deployment & Hosting": ["Vercel Edge Network", "Serverless Edge Functions"]
      },
      highlights: [
        "<strong>Modern Next.js 16 & React 19 Stack</strong>: Harnesses Server Components, streaming suspense boundaries, and server actions for high-performance reading workflows.",
        "<strong>Automated PDF Chapter Segmentation</strong>: Intelligently parses unstructured PDF files into discrete chapters and thematic sections, preserving document hierarchy.",
        "<strong>Hands-Free Audio Conversations</strong>: Bi-directional voice interaction allowing readers to listen to AI insights or dictate queries while reading.",
        "<strong>Context-Constrained Book Grounding</strong>: Restricts conversational reasoning strictly to the narrative and factual arc of the selected book to prevent hallucinations.",
        "<strong>Persistent Reading & Chat History</strong>: Retains user notes, annotations, and multi-turn conversational transcripts across reading sessions in MongoDB."
      ],
      features: [
        "<strong>Personal Book Library Dashboard</strong>: Upload, organize, and manage books with cover art generation and reading progress tracking.",
        "<strong>Dual Interaction Modes</strong>: Switch seamlessly between high-speed text chat and natural voice dialogue.",
        "<strong>Chapter-by-Chapter Deep Dives</strong>: Select specific chapters to scope queries to particular themes, plot points, or arguments.",
        "<strong>Key Concept & Vocabulary Explainer</strong>: Highlight any phrase or literary concept for instant contextual explanation."
      ],
      github: "https://github.com/Dharmateja249/LibrisAI",
    },
    "6": {
      title: "QuoteGen — Full-Stack Quote Synthesis & Rate-Limited REST API",
      tag: "Node.js • Express.js • MongoDB Atlas • JWT Authentication • Rate Limiting",
      metric: "Stateless JWT Security • Custom Token-Bucket Rate Limiter • Modular MVC",
      detailedSummary: [
        "<strong>QuoteGen</strong> is a production-architected REST API backend service and management platform designed to showcase core backend software engineering patterns: robust stateless security, rate-limiting middleware, AI generation, and scalable CRUD data manipulation. It enables users to generate, categorize, and curate inspirational, technical, and philosophical quotes while strictly defending server resources against automated endpoint scraping.",
        "The system implements stateless JWT authentication with salted password hashing via Bcrypt. To protect against denial-of-service and abuse, QuoteGen features custom <strong>token-bucket rate-limiting middleware</strong> that tracks client request velocities by IP and authenticated user token, returning standardized HTTP 429 Too Many Requests responses with Retry-After header calculations.",
        "Built following the classic <strong>Model-View-Controller (MVC)</strong> architectural pattern in Express.js, the backend decouples route definition, input validation, business logic, and database persistence. MongoDB Atlas schemas are optimized with compound indices for high-frequency queries, favorites curation, and category filtering."
      ],
      techStack: {
        "Backend Architecture": ["Node.js", "Express.js", "Modular MVC Pattern", "RESTful API Standards"],
        "Database & Modeling": ["MongoDB Atlas", "Mongoose ODM", "Compound Indices", "Schema Validation"],
        "Authentication & Security": ["JSON Web Tokens (JWT)", "Bcrypt Salt Hashing", "Role-based Route Guards"],
        "Traffic Control & Headers": ["Custom Token-Bucket Rate Limiting", "Helmet.js HTTP Headers", "CORS", "Express Validator"],
        "AI Synthesis Engine": ["Generative Quote Engine", "Prompt Templates", "Category & Author Tagging"],
        "Tooling & Testing": ["Postman API Collections", "Nodemon", "Dotenv Config Management"]
      },
      highlights: [
        "<strong>Custom Endpoint Rate Limiting Middleware</strong>: Enforces request quotas across generation endpoints, preventing API abuse, denial-of-service, and resource exhaustion.",
        "<strong>Stateless JWT Authentication Pipeline</strong>: Complete user authentication lifecycle including registration, secure credential verification, and protected route middleware.",
        "<strong>Modular MVC Backend Design</strong>: Strict separation between route declarations, controller logic, business services, and database persistence layers.",
        "<strong>Optimized Database Query Performance</strong>: Compound indexing on author tags, category IDs, and user favorite relationships delivers sub-10ms query execution.",
        "<strong>Comprehensive Input Sanitization</strong>: Centralized validation layers that clean and sanitize incoming request bodies, preventing NoSQL injection and malformed inputs."
      ],
      features: [
        "<strong>Contextual AI Quote Synthesis</strong>: Generate quotes tailored to specific moods, topics (technology, philosophy, leadership), and author styles.",
        "<strong>Favorites Curation & Bookmarking</strong>: Authenticated users can save, organize, and export personalized collections of favorite quotes.",
        "<strong>Full CRUD REST Endpoints</strong>: Comprehensive API endpoints for quotes, authors, categories, and user accounts.",
        "<strong>Detailed API Error Diagnostics</strong>: Structured JSON error responses with standard HTTP status codes and actionable error messaging."
      ],
      github: "https://github.com/Dharmateja249/QUOTEGEN",
    }
  };

  const walkthroughs = {
    1: {
      heading: 'From an answer to its source',
      steps: [
        'Illustrative source passage: “The operating system saves the current process state before loading the next process.”',
        'Question: What does the OS save during a context switch? Answer: The state of the current process. The model returns a sentence ID, and the backend checks the ID against retrieved text before the viewer highlights the passage.',
        'Ask how many milliseconds the switch takes and the passage supplies no timing. The assistant should say it has insufficient evidence. A valid sentence ID alone cannot prove the answer is correct.'
      ],
      links: [['Citation service', 'backend/app/services/citation_service.py'], ['Grounding tests', 'backend/tests/test_grounding.py']]
    },
    4: {
      heading: 'What if two recovery requests arrive together?',
      steps: [
        'For an expired card, the agent might propose a retry. The policy validator blocks that proposal and selects a change of payment method instead.',
        'For an allowed payment link, the first worker reserves the attempt. A second request for the same action sees the in-progress state and returns it without calling the gateway again.',
        'The concurrency test simulates an existing reservation and checks that the second request makes zero calls to the mock gateway. The replay test checks that repeating a completed request keeps the call count at one.'
      ],
      links: [['Expired-card rule', 'backend/tests/test_policy_validator.py#L81'], ['Concurrent request test', 'backend/tests/test_execution_idempotency.py#L141-L220'], ['Replay test', 'backend/tests/test_execution_idempotency.py#L126-L138']]
    },
    2: {
      heading: 'From a match score to a team conversation',
      steps: [
        'Suppose a candidate shares three of your four skills and one of your two interests. Skills contribute 60 × 3/4 = 45 points. Interests contribute 40 × 1/2 = 20 points. The match score is 65/100.',
        'A match is a recommendation. The team controller checks existing membership and team capacity before adding a member. It also checks membership before returning chat history.',
        'Socket.io broadcasts messages to a team room. Room access needs its own membership check because the HTTP history check covers only the history request.'
      ],
      links: [['Matching code', 'backend/controllers/userController.js'], ['Chat history access', 'backend/controllers/teamController.js#L206'], ['Socket rooms', 'backend/server.js#L51']]
    }
  };

  const projectSpotlight = document.getElementById('projectSpotlight');
  const spotlightCard = document.getElementById('spotlightCard');
  const spotlightCloseBtn = document.getElementById('spotlightCloseBtn');
  const spotlightImg = document.getElementById('spotlightImg');
  const spotlightMetric = document.getElementById('spotlightMetric');
  const spotlightTag = document.getElementById('spotlightTag');
  const spotlightTitle = document.getElementById('spotlightTitle');
  const spotlightSummary = document.getElementById('spotlightSummary');
  const spotlightTechstack = document.getElementById('spotlightTechstack');
  const spotlightHighlights = document.getElementById('spotlightHighlights');
  const spotlightFeatures = document.getElementById('spotlightFeatures');
  const spotlightFeaturesBox = document.getElementById('spotlightFeaturesBox');
  const spotlightGithub = document.getElementById('spotlightGithub');
  const spotlightArchitecture = document.getElementById('spotlightArchitecture');
  const projectCards = document.querySelectorAll('.portfolio-item');
  const spotlightPrevBtn = document.getElementById('spotlightPrevBtn');
  const spotlightNextBtn = document.getElementById('spotlightNextBtn');
  const projectKeys = Array.from(projectCards, card => card.dataset.projectId);
  let currentSpotlightId = null;

  function openSpotlight(projectId) {
    currentSpotlightId = String(projectId);
    const data = projectData[projectId];
    if (!data || !projectSpotlight) return;

    const card = document.querySelector(`.portfolio-item[data-project-id="${projectId}"]`);
    const screenshot = card.querySelector('.portfolio-media img');
    const architecture = card.querySelector('.architecture-preview');
    spotlightImg.hidden = !screenshot;
    spotlightArchitecture.hidden = !architecture;
    if (screenshot) {
      spotlightImg.src = screenshot.getAttribute('src');
      spotlightImg.alt = screenshot.alt;
    } else {
      spotlightImg.removeAttribute('src');
    }
    spotlightArchitecture.replaceChildren();
    if (architecture) {
      spotlightArchitecture.append(...Array.from(architecture.children, element => element.cloneNode(true)));
    }
    spotlightMetric.textContent = data.metric;
    spotlightTag.textContent = data.tag;
    spotlightTitle.textContent = data.title;
    spotlightGithub.href = data.github;
    const panel = document.getElementById('spotlightWalkthrough');
    const example = walkthroughs[projectId];
    panel.replaceChildren();
    panel.hidden = !example;
    if (example) {
      const heading = document.createElement('h4');
      heading.className = 'spotlight-section-heading';
      heading.textContent = example.heading;
      panel.append(heading);
      for (const step of example.steps) {
        const paragraph = document.createElement('p');
        paragraph.textContent = step;
        panel.append(paragraph);
      }
      for (const [label, path] of example.links) {
        const link = document.createElement('a');
        link.href = `${data.github}/blob/main/${path}`;
        link.textContent = label;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        panel.append(link);
      }
    }


    // 1. Detailed Summary (Multi-paragraph)
    if (spotlightSummary) {
      spotlightSummary.innerHTML = '';
      if (Array.isArray(data.detailedSummary)) {
        data.detailedSummary.forEach(pText => {
          const p = document.createElement('p');
          p.innerHTML = pText;
          spotlightSummary.appendChild(p);
        });
      } else if (data.summary) {
        const p = document.createElement('p');
        p.innerHTML = data.summary;
        spotlightSummary.appendChild(p);
      }
    }

    // 2. Clearly Categorized Tech Stack Grid
    if (spotlightTechstack) {
      spotlightTechstack.innerHTML = '';
      if (data.techStack) {
        Object.entries(data.techStack).forEach(([category, badges]) => {
          const card = document.createElement('div');
          card.className = 'tech-category-card';
          
          const title = document.createElement('div');
          title.className = 'tech-category-title';
          title.innerHTML = `<i class="fa-solid fa-code-commit"></i> ${category}`;
          card.appendChild(title);

          const wrap = document.createElement('div');
          wrap.className = 'tech-badges-wrap';
          badges.forEach(badge => {
            const pill = document.createElement('span');
            pill.className = 'tech-badge-pill';
            pill.textContent = badge;
            wrap.appendChild(pill);
          });
          card.appendChild(wrap);

          spotlightTechstack.appendChild(card);
        });
      }
    }

    // 3. Architecture & Engineering Invariants (Deep Highlights)
    if (spotlightHighlights) {
      spotlightHighlights.innerHTML = '';
      data.highlights.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = item;
        spotlightHighlights.appendChild(li);
      });
    }

    // 4. Core Capabilities & Feature Set
    if (spotlightFeatures && spotlightFeaturesBox) {
      spotlightFeatures.innerHTML = '';
      if (data.features && data.features.length) {
        spotlightFeaturesBox.style.display = 'block';
        data.features.forEach(item => {
          const li = document.createElement('li');
          li.innerHTML = item;
          spotlightFeatures.appendChild(li);
        });
      } else {
        spotlightFeaturesBox.style.display = 'none';
      }
    }

    projectSpotlight.classList.add('active');
    projectSpotlight.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    spotlightCloseBtn.focus();
  }

  function closeSpotlight() {
    if (projectSpotlight) {
      projectSpotlight.classList.remove('active');
      projectSpotlight.setAttribute('aria-hidden', 'true');
      document.querySelector(`.portfolio-item[data-project-id="${currentSpotlightId}"] .click-inspect-cue`)?.focus({ preventScroll: true });
    }
    document.body.style.overflow = '';
  }

  // Open strictly on CLICK or Enter/Space keyboard navigation
  projectCards.forEach(card => {
    const id = card.getAttribute('data-project-id');

    card.addEventListener('click', event => {
      if (!event.target.closest('a')) openSpotlight(id);
    });
  });

  function stepSpotlight(delta) {
    if (!currentSpotlightId) return;
    const currentIndex = projectKeys.indexOf(currentSpotlightId);
    if (currentIndex === -1) return;
    const nextIndex = (currentIndex + delta + projectKeys.length) % projectKeys.length;
    openSpotlight(projectKeys[nextIndex]);
  }

  if (spotlightPrevBtn) {
    spotlightPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stepSpotlight(-1);
    });
  }

  if (spotlightNextBtn) {
    spotlightNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      stepSpotlight(1);
    });
  }

  // Dismiss on close button
  if (spotlightCloseBtn) {
    spotlightCloseBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeSpotlight();
    });
  }

  // Click on backdrop dismisses modal
  if (projectSpotlight) {
    projectSpotlight.addEventListener('click', (e) => {
      if (e.target === projectSpotlight) {
        closeSpotlight();
      }
    });
  }

  // Dismiss on Escape key & Arrow navigation for Spotlight
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSpotlight();
      closeResumeModal();
    }
    if (projectSpotlight && projectSpotlight.classList.contains('active')) {
      if (e.key === 'ArrowLeft') {
        stepSpotlight(-1);
      } else if (e.key === 'ArrowRight') {
        stepSpotlight(1);
      }
    }
  });

  // 6. Resume Modal Viewer & Download Controller
  const resumeModal = document.getElementById('resumeModal');
  const heroResumeBtn = document.getElementById('heroResumeBtn');
  const navResumeBtn = document.getElementById('navResumeBtn');
  const resumeCloseBtn = document.getElementById('resumeCloseBtn');
  const resumePrintBtn = document.getElementById('resumePrintBtn');

  function openResumeModal() {
    if (!resumeModal) return;
    const iframe = document.getElementById('resumeIframe');
    if (iframe) {
      iframe.src = iframe.getAttribute('data-src') || 'resume.pdf';
    }
    resumeModal.classList.add('active');
    resumeModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeResumeModal() {
    if (!resumeModal) return;
    const iframe = document.getElementById('resumeIframe');
    if (iframe) {
      iframe.src = '';
    }
    resumeModal.classList.remove('active');
    resumeModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (heroResumeBtn) {
    heroResumeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openResumeModal();
    });
  }

  if (navResumeBtn) {
    navResumeBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openResumeModal();
    });
  }

  if (resumeCloseBtn) {
    resumeCloseBtn.addEventListener('click', () => {
      closeResumeModal();
    });
  }

  if (resumeModal) {
    resumeModal.addEventListener('click', (e) => {
      if (e.target === resumeModal) {
        closeResumeModal();
      }
    });
  }

  if (resumePrintBtn) {
    resumePrintBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // -------------------------------------------------------------------------
  // 7. Certifications & Achievements Filtering & Lightbox Controller
  // -------------------------------------------------------------------------
  const certFilterBtns = document.querySelectorAll('.cert-filter-btn');
  const achievementCards = document.querySelectorAll('.achievements-grid .achievement-card');

  certFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      certFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      achievementCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });

  // Certificate Lightbox Modal
  const certModal = document.getElementById('certModal');
  const certModalTitle = document.getElementById('certModalTitle');
  const certModalIssuer = document.getElementById('certModalIssuer');
  const certModalMeta = document.getElementById('certModalMeta');
  const certModalImg = document.getElementById('certModalImg');
  const certModalPdfBtn = document.getElementById('certModalPdfBtn');
  const certModalCloseBtn = document.getElementById('certModalCloseBtn');
  const certViewBtns = document.querySelectorAll('button.cert-view-btn[data-cert-img]');

  function openCertModal(title, issuer, date, credId, imgSrc, pdfSrc) {
    if (!certModal) return;
    if (certModalTitle) certModalTitle.textContent = title || 'Certificate of Completion';
    if (certModalIssuer) certModalIssuer.textContent = issuer || 'Verified Credential';
    if (certModalMeta) certModalMeta.textContent = `${credId ? `ID: ${credId} • ` : ''}${date || ''}`;
    if (certModalImg) {
      certModalImg.src = imgSrc || '';
      certModalImg.alt = title || 'Certificate Preview';
    }
    if (certModalPdfBtn) {
      if (pdfSrc) {
        certModalPdfBtn.href = pdfSrc;
        certModalPdfBtn.style.display = 'inline-flex';
      } else {
        certModalPdfBtn.style.display = 'none';
      }
    }
    certModal.classList.add('active');
    certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCertModal() {
    if (!certModal) return;
    certModal.classList.remove('active');
    certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  certViewBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = btn.getAttribute('data-cert-title');
      const issuer = btn.getAttribute('data-cert-issuer');
      const date = btn.getAttribute('data-cert-date');
      const credId = btn.getAttribute('data-cert-id');
      const imgSrc = btn.getAttribute('data-cert-img');
      const pdfSrc = btn.getAttribute('data-cert-pdf');
      openCertModal(title, issuer, date, credId, imgSrc, pdfSrc);
    });
  });

  if (certModalCloseBtn) {
    certModalCloseBtn.addEventListener('click', closeCertModal);
  }

  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) {
        closeCertModal();
      }
    });
  }

  // Also close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal && certModal.classList.contains('active')) {
      closeCertModal();
    }
  });

  // =========================================================================
  // 8. ADVANCED UI/UX: EXECUTIVE SUITE CONTROLLER
  // =========================================================================

  // --- A. Toast Notification System ---
  const portfolioToast = document.getElementById('portfolioToast');
  const toastMessage = document.getElementById('toastMessage');
  let toastTimer = null;

  function showToast(message, iconClass = 'fa-circle-check', duration = 3000) {
    if (!portfolioToast || !toastMessage) return;
    toastMessage.textContent = message;
    const icon = portfolioToast.querySelector('.toast-icon');
    if (icon) {
      icon.className = `fa-solid ${iconClass} toast-icon`;
    }
    portfolioToast.classList.add('active');
    portfolioToast.setAttribute('aria-hidden', 'false');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      portfolioToast.classList.remove('active');
      portfolioToast.setAttribute('aria-hidden', 'true');
    }, duration);
  }

  // --- B. Copyable Pills & Click-to-Copy Handlers ---
  document.querySelectorAll('.copyable-pill, [data-copy]').forEach(el => {
    el.addEventListener('click', async (e) => {
      if (e.target.closest('a[href]')) return;
      e.preventDefault();
      const textToCopy = el.getAttribute('data-copy');
      if (!textToCopy) return;

      try {
        await navigator.clipboard.writeText(textToCopy);
        showToast(`Copied to clipboard: ${textToCopy}`);
      } catch (err) {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = textToCopy;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        showToast(`Copied: ${textToCopy}`);
      }
    });
  });

  // --- C. Scroll Progress Bar & Floating Back to Top Button ---
  const scrollProgressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const progressRingFill = document.getElementById('progressRingFill');
  const circumference = 2 * Math.PI * 18; // approx 113.097

  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-menu .nav-link');
  let activeSection;

  function handleScrollProgress() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    // Read section geometry before updating the progress indicators.
    let currentSection;
    for (const section of sections) {
      if (section.getBoundingClientRect().top > 120) break;
      currentSection = section.id;
    }
    if (docHeight > 0 && scrollTop >= docHeight - 1) currentSection = 'contact';
    if (currentSection !== activeSection) {
      activeSection = currentSection;
      navLinks.forEach(link => link.classList.toggle('active', link.hash === '#' + activeSection));
    }

    if (scrollProgressBar) {
      scrollProgressBar.style.transform = `scaleX(${scrollPercent / 100})`;
    }

    if (progressRingFill) {
      const offset = circumference - (scrollPercent / 100) * circumference;
      progressRingFill.style.strokeDashoffset = offset;
    }

    if (backToTopBtn) {
      if (scrollTop > 380) {
        backToTopBtn.classList.add('visible');
      } else {
        backToTopBtn.classList.remove('visible');
      }
    }
  }

  window.addEventListener('scroll', handleScrollProgress, { passive: true });
  window.addEventListener('resize', handleScrollProgress);
  handleScrollProgress();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  }

  // --- D. Dynamic Card Spotlight Mouse Glow Effect ---
  const glowTargets = document.querySelectorAll(
    '.portfolio-card, .skill-card, .achievement-card, .hero-ask-me, .timeline-card, .template-pill, .hero-focus-badges .badge'
  );

  const supportsHover = window.matchMedia('(hover: hover) and (pointer: fine)');
  glowTargets.forEach(card => {
    if (!supportsHover.matches) return;
    card.classList.add('has-spotlight-glow');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // --- E. Smooth Scroll Reveal (Intersection Observer) ---
  const revealElements = document.querySelectorAll('.reveal-on-scroll');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      rootMargin: '0px 0px -50px 0px',
      threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  // --- G. Executive Command Palette (Ctrl+K / Cmd+K) ---
  const cmdPaletteModal = document.getElementById('commandPaletteModal');
  const cmdPaletteDialog = document.getElementById('cmdPaletteDialog');
  const cmdPaletteInput = document.getElementById('cmdPaletteInput');
  const cmdPaletteResults = document.getElementById('cmdPaletteResults');
  const navCommandPaletteBtn = document.getElementById('navCommandPaletteBtn');

  // Command palette catalog
  const paletteCommands = [
    // Navigation
    {
      group: 'Navigation',
      id: 'nav-about',
      title: 'About Dharmateja',
      desc: 'Jump to personal background, story & values',
      icon: 'fa-user',
      badge: 'Section',
      action: () => goToSection('#about')
    },
    {
      group: 'Navigation',
      id: 'nav-skills',
      title: 'Technical Skills',
      desc: 'Languages, frameworks, databases & developer tools',
      icon: 'fa-code',
      badge: 'Section',
      action: () => goToSection('#skills')
    },
    {
      group: 'Navigation',
      id: 'nav-education',
      title: 'Education & Military Background',
      desc: 'Sainik School Kalikiri (100 Cadets) & BVRIT Computer Science',
      icon: 'fa-graduation-cap',
      badge: 'Section',
      action: () => goToSection('#education')
    },
    {
      group: 'Navigation',
      id: 'nav-projects',
      title: 'Engineering Projects',
      desc: 'Explore full-stack, AI, and distributed software projects',
      icon: 'fa-folder-open',
      badge: 'Section',
      action: () => goToSection('#portfolio')
    },
    {
      group: 'Navigation',
      id: 'nav-achievements',
      title: 'Certifications & Achievements',
      desc: 'NPTEL, DevOps credentials, SIH & verified awards',
      icon: 'fa-award',
      badge: 'Section',
      action: () => goToSection('#achievements')
    },
    {
      group: 'Navigation',
      id: 'nav-contact',
      title: 'Contact Information',
      desc: 'Email, phone, location & direct message form',
      icon: 'fa-envelope',
      badge: 'Section',
      action: () => goToSection('#contact')
    },

    // Projects (Spotlight Openers)
    {
      group: 'Projects',
      id: 'proj-studylm',
      title: 'StudyLM: Citation-Grounded RAG Assistant',
      desc: 'FastAPI, PostgreSQL, Qdrant Cloud, Next.js 15, 450+ tests',
      icon: 'fa-book-bookmark',
      badge: 'Spotlight',
      action: () => openSpotlight('1')
    },
    {
      group: 'Projects',
      id: 'proj-collabx',
      title: 'CollabX: Hackathon Collaboration Hub',
      desc: 'React.js, Node.js, Express, Socket.io, MongoDB real-time matchmaking',
      icon: 'fa-users-gear',
      badge: 'Spotlight',
      action: () => openSpotlight('2')
    },
    {
      group: 'Projects',
      id: 'proj-mental-health',
      title: 'Student Mental Health Predictor',
      desc: 'Machine learning clinical risk classification pipeline with explainability',
      icon: 'fa-heart-pulse',
      badge: 'Spotlight',
      action: () => openSpotlight('3')
    },
    {
      group: 'Projects',
      id: 'proj-revora',
      title: 'Revora: AI Payment Recovery Agent',
      desc: 'Multi-agent autonomous payment recovery and negotiation system',
      icon: 'fa-robot',
      badge: 'Spotlight',
      action: () => openSpotlight('4')
    },
    {
      group: 'Projects',
      id: 'proj-libris',
      title: 'LibrisAI: AI Book Companion',
      desc: 'Conversational literature intelligence and chapter summarizer',
      icon: 'fa-book-open',
      badge: 'Spotlight',
      action: () => openSpotlight('5')
    },
    {
      group: 'Projects',
      id: 'proj-quotegen',
      title: 'QuoteGen: AI Quote Generator',
      desc: 'Full-stack inspiration engine with instant SVG/PNG social exports',
      icon: 'fa-quote-right',
      badge: 'Spotlight',
      action: () => openSpotlight('6')
    },

    // Actions & AI Twin
    {
      group: 'Actions & AI Twin',
      id: 'act-quotes',
      title: 'Guiding Quotes & Principles',
      desc: 'Small relevant quotes on engineering, discipline, and problem solving',
      icon: 'fa-quote-left',
      badge: 'Quotes',
      action: () => sendChatMessage('What quotes inspire you?')
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-ai-twin',
      title: 'Ask AI Twin (Pre-Interview Me)',
      desc: 'Live RAG chatbot answering any question about Dharmateja',
      icon: 'fa-wand-magic-sparkles',
      badge: 'AI Twin',
      action: () => openChatbot()
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-resume',
      title: 'View & Download Resume (PDF)',
      desc: 'Open clean executive resume viewer with direct PDF download',
      icon: 'fa-file-pdf',
      badge: 'Action',
      action: () => openResumeModal()
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-copy-email',
      title: 'Copy Email Address',
      desc: '23211a0599@gmail.com',
      icon: 'fa-copy',
      badge: 'Clipboard',
      action: () => {
        navigator.clipboard.writeText('23211a0599@gmail.com');
        showToast('Copied email: 23211a0599@gmail.com');
      }
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-copy-phone',
      title: 'Copy Phone Number',
      desc: '+91 9515467068',
      icon: 'fa-phone',
      badge: 'Clipboard',
      action: () => {
        navigator.clipboard.writeText('+919515467068');
        showToast('Copied phone: +91 9515467068');
      }
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-github',
      title: 'Open GitHub Profile',
      desc: 'https://github.com/dharmateja249',
      icon: 'fa-github',
      badge: 'External',
      action: () => window.open('https://github.com/dharmateja249', '_blank')
    },
    {
      group: 'Actions & AI Twin',
      id: 'act-linkedin',
      title: 'Open LinkedIn Profile',
      desc: 'https://www.linkedin.com/in/golladharmateja/',
      icon: 'fa-linkedin-in',
      badge: 'External',
      action: () => window.open('https://www.linkedin.com/in/golladharmateja/', '_blank')
    }
  ];

  let selectedIndex = 0;
  let filteredCommands = [...paletteCommands];

  function goToSection(selector) {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView();
    }
  }

  function renderPaletteCommands() {
    if (!cmdPaletteResults) return;
    cmdPaletteResults.innerHTML = '';

    if (filteredCommands.length === 0) {
      cmdPaletteResults.innerHTML = `
        <div class="cmd-no-results">
          <i class="fa-solid fa-magnifying-glass" style="font-size: 1.5rem; margin-bottom: 8px; opacity: 0.5;"></i>
          <p>No matching commands or sections found</p>
        </div>
      `;
      return;
    }

    let currentGroup = '';
    filteredCommands.forEach((cmd, idx) => {
      if (cmd.group !== currentGroup) {
        currentGroup = cmd.group;
        const groupEl = document.createElement('div');
        groupEl.className = 'cmd-group-label';
        groupEl.textContent = currentGroup;
        cmdPaletteResults.appendChild(groupEl);
      }

      const itemEl = document.createElement('div');
      itemEl.className = `cmd-item ${idx === selectedIndex ? 'selected' : ''}`;
      itemEl.setAttribute('role', 'option');
      itemEl.setAttribute('aria-selected', idx === selectedIndex ? 'true' : 'false');
      itemEl.innerHTML = `
        <div class="cmd-item-left">
          <div class="cmd-item-icon">
            <i class="fa-solid ${cmd.icon.startsWith('fa-') ? cmd.icon : 'fa-' + cmd.icon}"></i>
          </div>
          <div class="cmd-item-text">
            <div class="cmd-item-title">${cmd.title}</div>
            <div class="cmd-item-desc">${cmd.desc}</div>
          </div>
        </div>
        <span class="cmd-item-badge">${cmd.badge}</span>
      `;

      itemEl.addEventListener('click', () => {
        executeCommand(idx);
      });

      cmdPaletteResults.appendChild(itemEl);
    });

    const activeEl = cmdPaletteResults.querySelector('.cmd-item.selected');
    if (activeEl) {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }

  function executeCommand(index) {
    const cmd = filteredCommands[index];
    if (cmd && typeof cmd.action === 'function') {
      closeCommandPalette();
      cmd.action();
    }
  }

  function openCommandPalette() {
    if (!cmdPaletteModal) return;
    cmdPaletteModal.classList.add('active');
    cmdPaletteModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    filteredCommands = [...paletteCommands];
    selectedIndex = 0;
    if (cmdPaletteInput) {
      cmdPaletteInput.value = '';
      setTimeout(() => cmdPaletteInput.focus(), 50);
    }
    renderPaletteCommands();
  }

  function closeCommandPalette() {
    if (!cmdPaletteModal) return;
    cmdPaletteModal.classList.remove('active');
    cmdPaletteModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (navCommandPaletteBtn) {
    navCommandPaletteBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openCommandPalette();
    });
  }

  if (cmdPaletteModal) {
    cmdPaletteModal.addEventListener('click', (e) => {
      if (e.target === cmdPaletteModal) {
        closeCommandPalette();
      }
    });
  }

  if (cmdPaletteInput) {
    cmdPaletteInput.addEventListener('input', () => {
      const query = cmdPaletteInput.value.trim().toLowerCase();
      if (!query) {
        filteredCommands = [...paletteCommands];
      } else {
        filteredCommands = paletteCommands.filter(cmd => {
          return (
            cmd.title.toLowerCase().includes(query) ||
            cmd.desc.toLowerCase().includes(query) ||
            cmd.group.toLowerCase().includes(query) ||
            cmd.badge.toLowerCase().includes(query)
          );
        });
      }
      selectedIndex = 0;
      renderPaletteCommands();
    });

    cmdPaletteInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          selectedIndex = (selectedIndex + 1) % filteredCommands.length;
          renderPaletteCommands();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          selectedIndex = (selectedIndex - 1 + filteredCommands.length) % filteredCommands.length;
          renderPaletteCommands();
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands.length > 0) {
          executeCommand(selectedIndex);
        }
      }
    });
  }

  // Global Keydown for Ctrl+K / Cmd+K and Escape
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (cmdPaletteModal && cmdPaletteModal.classList.contains('active')) {
        closeCommandPalette();
      } else {
        openCommandPalette();
      }
    }

    if (e.key === 'Escape') {
      if (cmdPaletteModal && cmdPaletteModal.classList.contains('active')) {
        closeCommandPalette();
      }
    }
  });
});
