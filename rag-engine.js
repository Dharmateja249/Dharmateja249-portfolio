// ==========================================================================
// TEJA CONVERSATIONAL AI TWIN & 100% OFFLINE RAG ENGINE
// Prioritized, substantive, plain-English responses.
// ==========================================================================

class PortfolioRAGEngine {
  constructor(resumeData, githubData, personaData) {
    this.resumeData = resumeData || (typeof RESUME_DATA !== 'undefined' ? RESUME_DATA : {});
    this.githubData = githubData || (typeof GITHUB_KNOWLEDGE !== 'undefined' ? GITHUB_KNOWLEDGE : {});
    this.persona = personaData || (typeof TEJA_PERSONA !== 'undefined' ? TEJA_PERSONA : {});
    this.knowledgeChunks = [];

    this.resetConversation();

    this.initKnowledgeBase();
    this.syncLiveGitHub();
  }

  resetConversation() {
    this.sessionContext = {
      turnCount: 0,
      lastIntent: null,
      lastTopic: null,
      lastProject: null,
      focusedProject: null,
      thread: new InterviewThread(this.resumeData.projects || []),
      dialogueHistory: []
    };
  }

  // 1. Comprehensive Multi-Source Knowledge Ingestion
  initKnowledgeBase() {
    this.knowledgeChunks = [];

    // --- Source A: Ingest Cognitive Persona ---
    if (this.persona && this.persona.ideology) {
      Object.entries(this.persona.ideology).forEach(([key, text]) => {
        this.knowledgeChunks.push({
          id: `ideology_${key}`,
          category: 'ideology',
          keywords: ['ideology', 'philosophy', 'mindset', 'principles', 'anti-toy', 'discipline', 'motivation', 'c++', 'deterministic', 'safety', 'learning', key.toLowerCase()],
          text: `My thoughts on ${key}: ${text}`
        });
      });
    }

    if (this.persona && this.persona.lifeExperiences) {
      Object.entries(this.persona.lifeExperiences).forEach(([key, text]) => {
        this.knowledgeChunks.push({
          id: `life_${key}`,
          category: 'life_experience',
          keywords: ['life', 'experience', 'sainik', 'school', 'sskal', 'military', 'boarding', 'childhood', 'college', 'transition', 'bvrit', 'turning', 'point', 'journey', 'character', 'personality', 'cadet', 'cadets', '100', key.toLowerCase()],
          text: `Life Experience (${key}): ${text}`
        });
      });
    }

    if (this.persona && this.persona.personalJourney) {
      const pj = this.persona.personalJourney;
      this.knowledgeChunks.push({
        id: 'personal_journey_chunk',
        category: 'personal_journey',
        keywords: ['born', 'birthplace', 'roots', 'grow up', 'hometown', 'wanaparthy', 'hyderabad', 'study', 'studied', 'sainik', 'school', 'cadet', 'cadets', '100', 'learnt', 'learned', 'journey', 'personal', 'childhood', 'character'],
        text: `Personal Journey: Born in ${pj.birthplace}. Studied at ${pj.schooling} and currently at ${pj.higherEducation}. Core Life Lessons: ${(pj.coreLessons || []).join('; ')}.`
      });
    }

    if (this.persona && Array.isArray(this.persona.strengths)) {
      this.persona.strengths.forEach((s, idx) => {
        this.knowledgeChunks.push({
          id: `strength_${idx}`,
          category: 'strengths',
          keywords: ['strength', 'strengths', 'best', 'superpower', 'why', 'hire', 'standout', 'value', 'offer', 'skills', s.name.toLowerCase()],
          text: `Strength — ${s.name}: ${s.detail}`
        });
      });
    }

    if (this.persona && Array.isArray(this.persona.weaknesses)) {
      this.persona.weaknesses.forEach((w, idx) => {
        this.knowledgeChunks.push({
          id: `weakness_${idx}`,
          category: 'weaknesses',
          keywords: ['weakness', 'weaknesses', 'flaw', 'flaws', 'improvement', 'struggle', 'bad', 'downside', 'growth', w.name.toLowerCase()],
          text: `Weakness & Remedy — ${w.name}: What happens: ${w.context} How I fix it: ${w.remedy}`
        });
      });
    }

    if (this.persona && this.persona.stories) {
      Object.entries(this.persona.stories).forEach(([key, story]) => {
        this.knowledgeChunks.push({
          id: `story_${key}`,
          category: 'story_challenge',
          keywords: ['challenge', 'bug', 'hardest', 'difficult', 'story', 'problem', 'failure', 'conflict', key.toLowerCase()],
          text: `Project Story (${key}): ${story}`
        });
      });
    }

    // --- Source B: Ingest Resume Profile ---
    if (this.resumeData.candidate) {
      this.knowledgeChunks.push({
        id: 'candidate_profile',
        category: 'bio',
        keywords: ['who', 'name', 'profile', 'about', 'background', 'intro', 'role', 'internship', 'summer', '2027', 'availability'],
        text: `My name is ${this.resumeData.candidate.name}, a ${this.resumeData.candidate.title}. ${this.resumeData.summary} Currently based in ${this.resumeData.candidate.location} and actively ${this.resumeData.candidate.status}.`
      });

      this.knowledgeChunks.push({
        id: 'contact_info',
        category: 'contact',
        keywords: ['contact', 'email', 'phone', 'reach', 'hire', 'linkedin', 'github', 'location', 'touch'],
        text: `Contact: Email: ${this.resumeData.candidate.email}, Phone: ${this.resumeData.candidate.phone}, LinkedIn: ${this.resumeData.candidate.linkedin}, GitHub: ${this.resumeData.candidate.github}. Location: ${this.resumeData.candidate.location}.`
      });
    }

    if (this.resumeData.education && Array.isArray(this.resumeData.education)) {
      this.resumeData.education.forEach((edu, idx) => {
        this.knowledgeChunks.push({
          id: `education_${idx}`,
          category: 'education',
          keywords: ['education', 'university', 'college', 'school', 'gpa', 'degree', 'coursework', 'major', 'academics', 'grades', 'bvrit', 'sainik', 'sskal'],
          text: `College/School: ${edu.institution}. Degree: ${edu.degree} (${edu.period}). Location: ${edu.location}. Score/GPA: ${edu.gpa}. Coursework: ${(edu.coursework || []).join(', ')}.`
        });
      });
    }

    if (this.resumeData.technicalSkills) {
      const skills = this.resumeData.technicalSkills;
      this.knowledgeChunks.push({
        id: 'technical_skills',
        category: 'skills',
        keywords: ['skills', 'python', 'react', 'nextjs', 'fastapi', 'genai', 'llm', 'langchain', 'docker', 'sql', 'postgres', 'stack', 'tech', 'languages', 'dsa', 'c++'],
        text: `Skills: Languages: ${(skills.languages || []).join(', ')}. Backend: ${(skills.backendDatabases || []).join(', ')}. Frontend: ${(skills.frontend || []).join(', ')}. GenAI: ${(skills.machineLearningData || []).join(', ')}.`
      });
    }

    if (this.resumeData.certifications && Array.isArray(this.resumeData.certifications)) {
      this.resumeData.certifications.forEach((cert, idx) => {
        this.knowledgeChunks.push({
          id: `cert_${cert.id || idx}`,
          category: 'certification',
          keywords: ['certification', 'certifications', 'certificate', 'certificates', 'nptel', 'devops', 'reliance', 'roorkee', 'madras', 'gold', 'elite', cert.title.toLowerCase()],
          text: `Certification: ${cert.title} issued by ${cert.issuer} (${cert.date}). Badge/Grade: ${cert.badge || ''}. ${cert.credentialId ? `ID/Roll: ${cert.credentialId}. ` : ""}Details: ${cert.description}${cert.verificationUrl ? ` Verify: ${cert.verificationUrl}` : ""}`
        });
      });
    }

    // --- Source C: Ingest GitHub Repositories ---
    if (this.githubData && Array.isArray(this.githubData.repositories)) {
      this.githubData.repositories.forEach((repo, idx) => {
        const stackText = (repo.stack || []).join(', ');
        this.knowledgeChunks.push({
          id: `github_repo_${idx}`,
          category: 'github_repo',
          keywords: ['github', 'repo', 'repository', repo.name.toLowerCase(), ...repo.name.toLowerCase().split(/[-_]+/), ...(repo.stack || []).map(s => s.toLowerCase()), repo.language.toLowerCase()],
          text: `Project "${repo.name}" (${repo.title}): ${repo.description} Built with: ${stackText}. GitHub Link: ${repo.url}.`
        });
      });
    }

    // --- Source D: Ingest Live Portfolio DOM ---
    this.ingestLiveDOM();
  }

  // Dynamic GitHub Sync (Silent non-blocking update)
  async syncLiveGitHub() {
    try {
      const resp = await fetch('https://api.github.com/users/Dharmateja249/repos?per_page=100&sort=updated');
      if (resp.ok) {
        const liveRepos = await resp.json();
        liveRepos.forEach(repo => {
          const exists = this.knowledgeChunks.some(c => c.id === `live_gh_${repo.name}`);
          if (!exists) {
            this.knowledgeChunks.push({
              id: `live_gh_${repo.name}`,
              category: 'live_github',
              keywords: ['github', 'repo', repo.name.toLowerCase(), (repo.language || '').toLowerCase()],
              text: `GitHub Project: ${repo.name} (${repo.html_url}). ${repo.description || 'Open source project'}. Language: ${repo.language}.`
            });
          }
        });
      }
    } catch (e) {
      // Offline mode: keep using built-in knowledge
    }
  }

  // Live DOM Ingestion
  ingestLiveDOM() {
    try {
      this.knowledgeChunks = this.knowledgeChunks.filter(c => c.category !== 'live_dom');
      const sectionsToIngest = ['about', 'skills', 'education', 'portfolio', 'achievements', 'contact'];
      sectionsToIngest.forEach(secId => {
        const elem = document.getElementById(secId);
        if (elem) {
          const rawText = elem.innerText.replace(/\s+/g, ' ').trim();
          if (rawText.length > 20) {
            this.knowledgeChunks.push({
              id: `dom_section_${secId}`,
              category: 'live_dom',
              keywords: [secId, ...rawText.toLowerCase().split(/\W+/).filter(w => w.length > 4)],
              text: rawText.substring(0, 600)
            });
          }
        }
      });
    } catch (e) {
      // DOM not fully ready
    }
  }

  // =========================================================================
  // 2. Strict Out-of-Domain Guardrail Detection
  // =========================================================================
  isOutOfDomain(query) {
    const q = query.toLowerCase().trim();
    if (!q) return false;

    // Direct greetings & conversation starters are always in-domain
    const greetingWords = ['hi', 'hello', 'hey', 'good morning', 'good afternoon', 'good evening', 'howdy', 'sup'];
    if (greetingWords.some(g => q === g || q.startsWith(g + ' ') || q.endsWith(' ' + g))) {
      return false;
    }

    // Candidate domain keywords whitelist
    const inDomainTokens = [
      'teja', 'dharmateja', 'golla', 'you', 'your', 'yourself', 'u', 'ur', 'candidate',
      'revora', 'studylm', 'collabx', 'libris', 'librisai', 'quotegen', 'mental health', 'depression',
      'sainik', 'sskal', 'kalikiri', 'bvrit', 'college', 'school', 'cgpa', 'gpa', 'degree',
      'c++', 'cpp', 'python', 'javascript', 'typescript', 'fastapi', 'nextjs', 'next.js', 'react',
      'qdrant', 'postgresql', 'postgres', 'mongodb', 'docker', 'rag', 'genai', 'llm', 'gemini',
      'dsa', 'leetcode', 'algorithms', 'structures', 'pointer', 'cache', 'complexity',
      'intern', 'internship', 'hire', 'hiring', 'recruiter', 'resume', 'contact', 'email',
      'github', 'linkedin', 'phone', 'location', 'relocate', 'summer 2027', 'availability',
      'strength', 'strengths', 'weakness', 'weaknesses', 'flaw', 'ideology', 'philosophy', 'anti-toy',
      'bug', 'bugs', 'challenge', 'mistake', 'mistakes', 'failure', 'conflict', 'teamwork', 'deadline',
      'pressure', 'hobby', 'hobbies', 'chess', 'running', 'ncc', 'cadet', 'cadets', '100 cadets', 'routine',
      'why should', 'what offer', 'offer', 'bring to', 'portfolio', 'project', 'projects', 'build', 'built',
      'pre-interview', 'interview', 'who are you', 'tell me about', 'about', 'personal journey', 'journey',
      'born', 'birthplace', 'birth place', 'wanaparthy', 'grow up', 'grew up', 'studied', 'learnt', 'learned', 'life story', 'childhood',
      'stack', 'tech', 'technology', 'technologies', 'languages', 'database', 'databases', 'coursework',
      'academics', 'graduate', 'graduation', 'pitch', 'skills', 'tools', 'learn', 'learning', 'process', 'approach',
      'certificate', 'certificates', 'certification', 'certifications', 'nptel', 'devops', 'reliance', 'roorkee', 'madras', 'gold medal', 'elite',
      'quote', 'quotes', 'motto', 'mottos', 'inspire', 'inspires', 'inspiration', 'principles', 'principle', 'dijkstra', 'aristotle', 'johnson', 'kent beck'
    ];

    // Explicit off-topic triggers
    const explicitOffTopic = [
      /\b(recipe|recipes|cook|cooking|bake|baking|ingredient|ingredients|biryani|pasta|curry|chicken|pizza|soup|burger|sandwich|dish)\b/i,
      /\b(weather|forecast|temperature|climate change|global warming|humidity|forecast for)\b/i,
      /\b(capital of|who is the president|who won the|population of|distance between|distance to|speed of light|currency of|prime minister)\b/i,
      /\b(write (an?|me a) (essay|poem|song|story|bedtime story|joke about|code to scrape|script to hack))\b/i,
      /\b(solve|calculate)\s+[\d\+\-\*\/\^\(\)]+/i,
      /\b(stock price|cryptocurrency|crypto|bitcoin|ethereum|currency exchange|forex)\b/i,
      /\b(symptoms of|cure for|diagnose my|medicine for|headache|treatment for)\b/i,
      /\b(movie review|cast of|box office|who acted in|oscar winner|grammy winner)\b/i,
      /\b(quantum computing|black hole|photosynthesis|mitochondria|cell division)\b/i
    ];

    if (explicitOffTopic.some(regex => regex.test(q))) {
      const mentionsProjectsOrName = ['teja', 'dharmateja', 'revora', 'studylm', 'collabx'].some(k => q.includes(k));
      if (!mentionsProjectsOrName) {
        return true;
      }
    }

    const words = ` ${q.replace(/[^a-z0-9+.]+/g, ' ')} `;
    const hasCandidateKeyword = inDomainTokens.some(token => words.includes(` ${token} `));
    if (!hasCandidateKeyword) {
      const wordCount = q.split(/\s+/).filter(Boolean).length;
      if (wordCount >= 2) {
        return true;
      }
    }

    return false;
  }

  // =========================================================================
  // 3. Semantic Intent Classification
  // =========================================================================
  classifyIntent(query) {
    const q = query.toLowerCase().trim();
    const tokens = q.split(/\W+/).filter(Boolean);
    const normalized = q.replace(/[?.!]+$/, '').replaceAll('’', "'");
    const commonQuestions = {
      'what is your name': 'GREETING_OR_IDENTITY',
      "what's your name": 'GREETING_OR_IDENTITY',
      'introduce yourself': 'GREETING_OR_IDENTITY',
      'tell me about your background': 'PERSONAL_JOURNEY',
      'what makes you different': 'STRENGTHS',
      'why should i hire you': 'STRENGTHS',
      'what are your skills': 'TECHNICAL_SKILLS_STACK',
      'what is your toughest challenge': 'TOUGH_BUG_CHALLENGES',
      'what are you looking for': 'CAREER_GOALS',
      'tell me about your school': 'SAINIK_SCHOOL',
      'where did you go to school': 'SAINIK_SCHOOL'
    };
    if (Object.hasOwn(commonQuestions, normalized)) return { type: commonQuestions[normalized], confidence: 1 };
    if (/\b(?:mistakes?|failures?)\b/.test(q) && /\b(?:learn|learned|lesson)\b/.test(q) && !/\b(?:payment|revora|studylm|api)\b/.test(q)) {
      return { type: 'FAILURE_AND_MISTAKES', confidence: 0.95 };
    }

    // Conversational follow-up detection
    const followUpWords = ['more', 'elaborate', 'explain', 'why', 'how', 'what else', 'tell me more', 'and', 'that', 'it', 'about that'];
    const isShortQuery = tokens.length <= 4;
    const hasFollowUpPronoun = tokens.includes('that') || tokens.includes('it') || tokens.includes('this') || tokens.includes('more');
    const isFollowUp = (hasFollowUpPronoun || (isShortQuery && followUpWords.some(w => q.includes(w)))) && this.sessionContext.lastTopic !== null;

    // Dimension: PERSONAL JOURNEY (Where born, where studied, what learnt along the way, 100 cadets)
    if (
      q.includes('personal journey') ||
      q.includes('your journey') ||
      q.includes('background shaped') ||
      q.includes('who you are today') ||
      q.includes('story of your life') ||
      q.includes('how did you grow up') ||
      q.includes('where were you born') ||
      q.includes('where were u born') ||
      q.includes('where was you born') ||
      q.includes('where was i born') ||
      q.includes('where are you from') ||
      q.includes('where r u from') ||
      q.includes('birth place') ||
      q.includes('birthplace') ||
      q.includes('wanaparthy') ||
      q.includes('where did you grow up') ||
      q.includes('where did you study') ||
      q.includes('where did u study') ||
      q.includes('where studied') ||
      q.includes('what did you learn along the way') ||
      q.includes('what you learnt along the way') ||
      q.includes('what did you learn') ||
      q.includes('what you learned') ||
      q.includes('what did living with 100 cadets teach you') ||
      q.includes('what did living with 50 cadets teach you') ||
      q.includes('living with 100 cadets') ||
      q.includes('100 cadets') ||
      q.includes('personal story') ||
      q.includes('childhood') ||
      (q.includes('born') && (q.includes('where') || q.includes('tell') || q.includes('when') || q.includes('city') || q.includes('place')))
    ) {
      return { type: 'PERSONAL_JOURNEY', confidence: 0.98 };
    }

    // Dimension: FAVORITE QUOTES / GUIDING PRINCIPLES
    if (
      q.includes('quote') ||
      q.includes('quotes') ||
      q.includes('motto') ||
      q.includes('mottos') ||
      q.includes('philosophy') ||
      q.includes('words you live by') ||
      q.includes('what inspires you') ||
      q.includes('who inspires you') ||
      q.includes('guiding principle') ||
      q.includes('guiding principles') ||
      q.includes('dijkstra') ||
      q.includes('aristotle') ||
      q.includes('durant') ||
      q.includes('johnson') ||
      q.includes('kent beck') ||
      q.includes('archilochus') ||
      q.includes('linus') ||
      q.includes('torvalds') ||
      q.includes('jim rohn') ||
      q.includes('gandhi') ||
      q.includes('cadet composure') ||
      q.includes('military ethos')
    ) {
      return { type: 'FAVORITE_QUOTES', confidence: 0.98 };
    }

    // Dimension: WEAKNESSES
    if (
      q.includes('weakness') ||
      q.includes('weaknesses') ||
      q.includes('flaw') ||
      q.includes('flaws') ||
      q.includes('area of improvement') ||
      q.includes('areas of improvement') ||
      q.includes('struggle with') ||
      q.includes('what are you bad at') ||
      q.includes('room for growth') ||
      (q.includes('improve') && q.includes('yourself')) ||
      (q.includes('biggest') && q.includes('weakness'))
    ) {
      return { type: 'WEAKNESSES', confidence: 0.95 };
    }

    // Dimension: STRENGTHS / WHY HIRE YOU
    if (
      q.includes('strength') ||
      q.includes('strengths') ||
      q.includes('why hire') ||
      q.includes('why should we hire') ||
      q.includes('why should a company hire') ||
      q.includes('superpower') ||
      q.includes('stand out') ||
      q.includes('what sets you apart') ||
      q.includes('competitive edge') ||
      q.includes('what do you bring to') ||
      q.includes('what value do you offer') ||
      q.includes('what i offer') ||
      q.includes('why you')
    ) {
      return { type: 'STRENGTHS', confidence: 0.95 };
    }

    // Dimension: TECHNICAL SKILLS & STACK
    if (
      !q.includes('why c++') && !q.includes('c++ vs python') &&
      (
        q.includes('tech stack') ||
        q.includes('technical stack') ||
        q.includes('skills and stack') ||
        q.includes('what languages') ||
        q.includes('programming languages') ||
        q.includes('what databases') ||
        q.includes('what tools') ||
        (q.includes('stack') && (q.includes('tech') || q.includes('your') || q.includes('what'))) ||
        ((q.includes('experience') || q.includes('know') || q.includes('work with') || q.includes('familiar')) && (q.includes('python') || q.includes('fastapi') || q.includes('react') || q.includes('next') || q.includes('genai') || q.includes('rag'))) ||
        (q.includes('languages') && (q.includes('know') || q.includes('code') || q.includes('use') || q.includes('fluent') || q.includes('program'))) ||
        (q.includes('databases') && (q.includes('use') || q.includes('worked') || q.includes('experience'))) ||
        (q.includes('technical skills') && !q.includes('strength'))
      )
    ) {
      return { type: 'TECHNICAL_SKILLS_STACK', confidence: 0.96 };
    }

    // Dimension: HOW I LEARN NEW TECHNOLOGIES
    if (
      q.includes('how do you learn') ||
      q.includes('learning process') ||
      q.includes('learning approach') ||
      q.includes('pick up new') ||
      q.includes('learn new') ||
      q.includes('learn fast') ||
      q.includes('fast do you learn') ||
      q.includes('stay updated with')
    ) {
      return { type: 'HOW_I_LEARN', confidence: 0.95 };
    }

    // Dimension: EDUCATION & ACADEMICS
    if (
      q.includes('education') ||
      q.includes('educational') ||
      q.includes('academics') ||
      q.includes('academic') ||
      q.includes('where do you study') ||
      q.includes('which college') ||
      q.includes('what college') ||
      q.includes('college') ||
      q.includes('bvrit') ||
      q.includes('when do you graduate') ||
      q.includes('graduation year') ||
      q.includes('college coursework') ||
      q.includes('academic background') ||
      q.includes('your gpa') ||
      q.includes('your cgpa') ||
      (q.includes('gpa') && (q.includes('what') || q.includes('tell') || q.includes('score'))) ||
      (q.includes('cgpa') && (q.includes('what') || q.includes('tell') || q.includes('score'))) ||
      (q.includes('degree') && (q.includes('what') || q.includes('your') || q.includes('pursuing'))) ||
      (q.includes('coursework') && (q.includes('college') || q.includes('academic') || q.includes('classes') || q.includes('theory') || q.includes('tell')))
    ) {
      return { type: 'EDUCATION_ACADEMICS', confidence: 0.96 };
    }

    // Dimension: CONTACT & RESUME
    if (
      q.includes('contact you') ||
      q.includes('reach out') ||
      q.includes('get in touch') ||
      q.includes('how to contact') ||
      q.includes('find your resume') ||
      q.includes('download resume') ||
      q.includes('send me your resume') ||
      q.includes('where is your resume') ||
      q.includes('your email') ||
      q.includes('your phone') ||
      q.includes('your linkedin') ||
      q.includes('find your github') ||
      (q.includes('resume') && (q.includes('where') || q.includes('how') || q.includes('link') || q.includes('find') || q.includes('get')))
    ) {
      return { type: 'CONTACT_RESUME', confidence: 0.96 };
    }

    // Dimension: CERTIFICATIONS & CREDENTIALS
    if (
      q.includes('certificate') ||
      q.includes('certificates') ||
      q.includes('cloud practitioner') ||
      q.includes('aws certified') ||
      q.includes('certification') ||
      q.includes('certifications') ||
      q.includes('nptel') ||
      q.includes('devops') ||
      q.includes('reliance') ||
      (q.includes('credentials') && !q.includes('login')) ||
      q.includes('accreditation') ||
      q.includes('accreditations')
    ) {
      return { type: 'CERTIFICATIONS_AND_CREDENTIALS', confidence: 0.98 };
    }

    // Dimension: COMPOUND: IDEOLOGY & SAINIK SCHOOL
    if (
      (q.includes('sainik') || q.includes('military') || q.includes('sskal')) &&
      (q.includes('ideology') || q.includes('philosophy') || q.includes('mindset') || q.includes('shaped') || q.includes('principles'))
    ) {
      return { type: 'IDEOLOGY_AND_SAINIK', confidence: 0.98 };
    }

    // Dimension: IDEOLOGY & PHILOSOPHY
    if (
      q.includes('ideology') ||
      q.includes('philosophy') ||
      q.includes('coding philosophy') ||
      q.includes('engineering principles') ||
      q.includes('mindset') ||
      q.includes('anti-toy') ||
      q.includes('discipline over motivation') ||
      q.includes('how do you approach software') ||
      q.includes('what guides your work') ||
      q.includes('beliefs')
    ) {
      return { type: 'IDEOLOGY_PHILOSOPHY', confidence: 0.95 };
    }

    // Dimension: SAINIK SCHOOL & MILITARY BACKGROUND
    if (
      q.includes('sainik') ||
      q.includes('military') ||
      q.includes('sskal') ||
      q.includes('boarding school') ||
      q.includes('kalikiri') ||
      q.includes('cadet') ||
      q.includes('ncc') ||
      q.includes('drill') ||
      q.includes('uniform') ||
      q.includes('morning routine')
    ) {
      return { type: 'SAINIK_SCHOOL', confidence: 0.95 };
    }

    // Dimension: TOUGH TECHNICAL CHALLENGES & HARD BUGS
    if (
      q.includes('hardest bug') ||
      q.includes('challenging bug') ||
      q.includes('tough bug') ||
      q.includes('difficult problem') ||
      q.includes('technical challenge') ||
      q.includes('late night bug') ||
      q.includes('complex challenge') ||
      q.includes('deadlock') ||
      (q.includes('bug') && (q.includes('solved') || q.includes('fixed') || q.includes('encountered')))
    ) {
      return { type: 'TOUGH_BUG_CHALLENGES', confidence: 0.95 };
    }

    // Dimension: FAILURE & MISTAKES
    if (
      q.includes('failure') ||
      q.includes('failed') ||
      q.includes('mistake') ||
      q.includes('mistakes') ||
      q.includes('regret') ||
      q.includes('went wrong') ||
      q.includes('time you messed up') ||
      (q.includes('project') && q.includes('fail'))
    ) {
      return { type: 'FAILURE_AND_MISTAKES', confidence: 0.95 };
    }

    // Dimension: TEAMWORK, CONFLICT & COLLABORATION
    if (
      q.includes('conflict') ||
      q.includes('disagreement') ||
      q.includes('teamwork') ||
      q.includes('working in a team') ||
      q.includes('working with others') ||
      q.includes('difficult teammate') ||
      q.includes('disagree with') ||
      q.includes('collaboration') ||
      q.includes('leadership style')
    ) {
      return { type: 'TEAMWORK_AND_CONFLICT', confidence: 0.95 };
    }

    // Dimension: PRESSURE & DEADLINES
    if (
      q.includes('pressure') ||
      q.includes('tight deadline') ||
      q.includes('deadlines') ||
      q.includes('stress') ||
      q.includes('overwhelmed') ||
      q.includes('high pressure') ||
      q.includes('handle stress')
    ) {
      return { type: 'PRESSURE_AND_DEADLINES', confidence: 0.95 };
    }

    // Dimension: AI & GENAI PHILOSOPHY
    if (
      (q.includes('ai') || q.includes('genai') || q.includes('llm') || q.includes('rag')) &&
      (q.includes('future') || q.includes('thoughts') || q.includes('opinion') || q.includes('view') || q.includes('hallucination') || q.includes('safety') || q.includes('hype'))
    ) {
      return { type: 'AI_PHILOSOPHY', confidence: 0.92 };
    }

    // Dimension: C++ & LOW-LEVEL SYSTEMS
    if (
      q.includes('why c++') ||
      q.includes('c++ vs python') ||
      (q.includes('c++') && (q.includes('love') || q.includes('prefer') || q.includes('choose'))) ||
      q.includes('low-level') ||
      q.includes('pointers') ||
      q.includes('memory management')
    ) {
      return { type: 'CPP_AND_SYSTEMS', confidence: 0.92 };
    }

    // Dimension: DSA & LEETCODE
    if (
      q.includes('dsa') ||
      q.includes('leetcode') ||
      q.includes('algorithm') ||
      q.includes('data structure') ||
      q.includes('problem solving') ||
      q.includes('competitive coding')
    ) {
      return { type: 'DSA_LEETCODE', confidence: 0.95 };
    }

    // Dimension: LIFE STORIES & JOURNEY
    if (
      q.includes('life story') ||
      q.includes('how did you get into coding') ||
      q.includes('how did you start programming') ||
      q.includes('transition to college') ||
      q.includes('turning point')
    ) {
      return { type: 'LIFE_STORIES_TRANSITION', confidence: 0.90 };
    }

    // Dimension: CAREER GOALS & VISION
    if (
      q.includes('career goals') ||
      q.includes('where do you see yourself') ||
      q.includes('in 3 years') ||
      q.includes('in 5 years') ||
      q.includes('aspirations') ||
      q.includes('dream company') ||
      q.includes('ideal role') ||
      q.includes('long term')
    ) {
      return { type: 'CAREER_GOALS', confidence: 0.90 };
    }

    // Dimension: INTERNSHIP & AVAILABILITY
    if (
      q.includes('internship') ||
      q.includes('intern') ||
      q.includes('summer 2027') ||
      q.includes('available') ||
      q.includes('availability') ||
      q.includes('relocat') ||
      q.includes('remote') ||
      q.includes('hybrid') ||
      q.includes('start date') ||
      q.includes('when can you start') ||
      q.includes('start working') ||
      q.includes('open to work') ||
      q.includes('what kind of roles') ||
      q.includes('roles are you looking for') ||
      q.includes('what roles')
    ) {
      return { type: 'INTERNSHIP_DETAILS', confidence: 0.95 };
    }

    // Dimension: HOBBIES & OFF-DUTY
    if (
      q.includes('hobbies') ||
      q.includes('hobby') ||
      q.includes('outside of coding') ||
      q.includes('free time') ||
      q.includes('weekends') ||
      q.includes('for fun') ||
      q.includes('running') ||
      q.includes('chess')
    ) {
      return { type: 'OFF_DUTY_HOBBIES', confidence: 0.90 };
    }

    // Dimension: SPECIFIC PROJECTS
    if (q.includes('studylm') || q.includes('study lm') || q.includes('citation rag') || q.includes('pdf highlight') || q.includes('flagship')) {
      return { type: 'PROJECT_STUDYLM', confidence: 0.98 };
    }
    if (q.includes('revora') || q.includes('payment recovery') || q.includes('policyvalidator') || q.includes('razorpay')) {
      return { type: 'PROJECT_REVORA', confidence: 0.98 };
    }
    if (q.includes('collabx') || q.includes('collab x') || q.includes('hackathon team') || q.includes('matchmaking')) {
      return { type: 'PROJECT_COLLABX', confidence: 0.98 };
    }
    if (q.includes('mental health') || q.includes('depression prediction') || q.includes('shap')) {
      return { type: 'PROJECT_MENTAL_HEALTH', confidence: 0.98 };
    }
    if (q.includes('libris') || q.includes('librisai') || q.includes('book reading') || q.includes('voice companion')) {
      return { type: 'PROJECT_LIBRISAI', confidence: 0.98 };
    }
    if (q.includes('quotegen') || q.includes('quote generator') || q.includes('rate limiting api')) {
      return { type: 'PROJECT_QUOTEGEN', confidence: 0.98 };
    }

    // Dimension: ALL PROJECTS OVERVIEW
    if (
      q.includes('projects') ||
      q.includes('what do you build') ||
      q.includes('what have you built') ||
      q.includes('portfolio') ||
      q.includes('featured work')
    ) {
      return { type: 'ALL_PROJECTS_OVERVIEW', confidence: 0.90 };
    }

    // Dimension: GREETING & IDENTITY
    if (
      q === 'hi' ||
      q === 'hello' ||
      q === 'hey' ||
      q.includes('who are you') ||
      q.includes('who am i talking to') ||
      q.includes('tell me about yourself') ||
      q.includes('introduce yourself') ||
      q.includes('who is teja') ||
      q.includes('who is dharmateja') ||
      q.includes('tell me about dharmateja') ||
      q.includes('about dharmateja') ||
      q.includes('walk me through your background') ||
      q.includes('elevator pitch') ||
      q.includes('30-second') ||
      q.includes('who i am') ||
      q.includes('ai twin')
    ) {
      return { type: 'GREETING_OR_IDENTITY', confidence: 0.95 };
    }

    // Dimension: CONVERSATIONAL FOLLOW-UP
    if (isFollowUp) {
      return { type: 'CONTEXTUAL_FOLLOWUP', confidence: 0.85, previousTopic: this.sessionContext.lastTopic };
    }

    // Default: KNOWLEDGE_RETRIEVAL fallback
    return { type: 'KNOWLEDGE_RETRIEVAL', confidence: 0.50 };
  }

  // =========================================================================
  // 4. Conversational Response Synthesizer (Prioritized, Substantive, Guided)
  // =========================================================================
  synthesizeConversationalAnswer(intent, query, retrievedChunks) {
    this.sessionContext.turnCount += 1;
    this.sessionContext.lastIntent = intent.type;

    switch (intent.type) {
      // -----------------------------------------------------------------------
      // DIMENSION: GREETING & IDENTITY (Engineering Capabilities Lead)
      // -----------------------------------------------------------------------
      case 'GREETING_OR_IDENTITY': {
        this.sessionContext.lastTopic = 'identity';
        return `I’m **DharmaTeja**, a Computer Science student at BVRIT graduating in 2027. I like building backend systems and asking slightly inconvenient questions about AI.

For example, when a study assistant gives me a convincing answer, I want to know, “Which sentence in my notes says that?” That’s why I built **StudyLM** to highlight the passage behind a citation. With **Revora**, I wanted to know who gets the final say when an AI suggests retrying a payment. I gave that job to the backend.

I’m looking for software engineering and GenAI internships and entry-level roles.

C++ is where I practice algorithms. When I’m building an app, I usually reach for Python or JavaScript. A problem I particularly enjoyed was making sure a student could upload a textbook, close the tab, and come back without losing the processing job. Working on that taught me how a database and a background worker can cooperate when a request takes longer than anyone wants to stare at a spinner.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FAVORITE QUOTES & GUIDING PRINCIPLES
      // -----------------------------------------------------------------------
      case 'FAVORITE_QUOTES': {
        this.sessionContext.lastTopic = 'favorite_quotes';
        return `One idea I like is that when things get difficult, you fall back on what you’ve practiced. Seven years at Sainik School gave me a pretty thorough introduction to that.

In engineering, I try to practice the messy parts too. For example, in Revora I tested what happens when two workers try to start the same payment recovery action. That’s the kind of situation I want to understand before a demo.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: PERSONAL JOURNEY (Where Born, Where Studied, What Learnt, 100 Cadets - Strictly Personal)
      // -----------------------------------------------------------------------
      case 'PERSONAL_JOURNEY': {
        this.sessionContext.lastTopic = 'personal_journey';
        return `I spent seven years at **Sainik School Kalikiri**. Moving away from home meant learning to organize my own day pretty quickly. The morning routine was remarkably indifferent to whether I felt like getting up.

I’m now studying Computer Science at BVRIT, graduating in 2027. These days I spend a lot of time on backend systems and AI. I especially enjoy taking something I learned in class, like database transactions, and finding out what happens when two requests arrive together.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SAINIK SCHOOL & MILITARY BACKGROUND (100 Cadets & Character)
      // -----------------------------------------------------------------------
      case 'SAINIK_SCHOOL': {
        this.sessionContext.lastTopic = 'sainik_school';
        return `I spent seven years at **Sainik School Kalikiri**, a residential school in Andhra Pradesh. My day included classes, physical training, drills and time with fellow cadets. I also took part in NCC training.

Living away from home taught me to plan my day and look out for the people around me. When you live, study and train with the same group, you get plenty of practice working through disagreements. You’re going to see each other again at breakfast.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FLAGSHIP PROJECT STUDYLM (#1 Priority Project)
      // -----------------------------------------------------------------------
      case 'PROJECT_STUDYLM': {
        this.sessionContext.lastTopic = 'studylm';
        return `I built **StudyLM** for the moment when an AI answer sounds convincing and you want to ask, “Where exactly did you read that?”

It searches your notes and lectures using both keywords and meaning. That helps when you remember the idea but forgot the exact wording. The model then answers using the passages it found.

For PDFs, you can click a citation and see the sentence highlighted on the page. That saves you from hunting through an entire chapter to check one claim.

Imagine the lecture notes say “Submit by Friday” and you ask, “When’s the deadline?” A keyword search is useful for a course number like CS101, but it might miss that sentence. A second search looks for similar meanings. StudyLM ranks the combined matches and gives the model the passages most likely to help.

I also wanted to make it easy to catch mistakes. The backend checks that each reference points to a sentence it found. A model can still quote the right line and give you the wrong day, so I keep the original text one click away. That distinction shaped how I test the app: I check for invented references and for questions the uploaded material can’t answer.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: STRENGTHS & VALUE PROPOSITION (Engineering Capabilities First)
      // -----------------------------------------------------------------------
      case 'STRENGTHS': {
        this.sessionContext.lastTopic = 'strengths';
        return `I like testing the things people do when an app feels slow. My favorite is the double-click. It takes half a second and can give a backend quite a lot to think about.

In **Revora**, I designed the recovery flow so two requests for the same attempt can’t both start the action. One worker reserves it. The other gets a status update. I tested that with a mock payment gateway.

That’s what I’d bring to a backend team: I like building the feature, then figuring out what happens when someone clicks twice, loses their connection, or tries again.

The useful part of that test is deciding what to count. If I only checked that both requests got a response, the test could pass even if the payment service received two calls. I count the calls to the simulated service as well. It’s a small change to the test, but it checks the exact thing the person clicking the button cares about.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: TECHNICAL SKILLS & STACK (Engineering Capabilities First)
      // -----------------------------------------------------------------------
      case 'TECHNICAL_SKILLS_STACK': {
        this.sessionContext.lastTopic = 'tech_stack';
        return `**C++** is my first choice for algorithms. I like being able to see exactly what gets copied and where the memory goes.

For backend work, I use **Python with FastAPI** and **JavaScript with Node.js and Express**. In StudyLM, PostgreSQL keeps track of document processing jobs, while Qdrant helps find passages with a similar meaning to the question.

On the frontend, I use React and Next.js. That’s where the retrieval work becomes visible to the reader as a highlighted sentence in a PDF.

Here’s how those pieces fit together. Suppose you ask about a definition in a textbook. An exact search can find the name, and a search by meaning can find a paragraph that explains it in different words. The backend combines the results and checks which sentences the answer cites. The browser then draws the highlight on the page.

That last step is a useful test of the whole design. If I lose the page location while processing the document, even an excellent answer leaves the reader hunting for the source.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: HOW I LEARN NEW TECHNOLOGIES (Discipline & Prototypes)
      // -----------------------------------------------------------------------
      case 'HOW_I_LEARN': {
        this.sessionContext.lastTopic = 'learning_approach';
        return `I usually start with a small feature I can test. Once it works, I change one thing and see where it breaks. That’s when the documentation starts answering questions I actually have.

For example, if I’m learning about search, I’ll try a question that uses completely different words from the source. Then I’ll try an exact term like a course code. Those two cases make it much easier to understand why StudyLM combines keyword search with search by meaning.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: EDUCATION & ACADEMICS (BVRIT Narsapur & Sainik School)
      // -----------------------------------------------------------------------
      case 'EDUCATION_ACADEMICS': {
        this.sessionContext.lastTopic = 'education';
        return `I’m studying **Computer Science and Engineering at BVRIT**, and I expect to graduate in 2027. My CGPA is **8.69/10**.

The subjects I use most in my projects are databases, operating systems and computer networks. A database transaction gets a lot more interesting when two workers try to claim the same job at once. That’s the kind of problem I explored in Revora.

For example, imagine two classmates checking a shared spreadsheet to see if a lab slot is free. Both could read “available” before either writes a name. A database lets me combine the check and the booking into one operation that only one person can complete.

Seeing the same problem in a payment retry helped me understand why a transaction matters. I also use C++ to practice data structures and algorithms, particularly when I want to compare how much work a solution does as the input grows.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CONTACT & RESUME (Direct Links & Access)
      // -----------------------------------------------------------------------
      case 'CONTACT_RESUME': {
        this.sessionContext.lastTopic = 'contact';
        return `You can [email me](mailto:23211a0599@gmail.com) or [message me on LinkedIn](https://www.linkedin.com/in/golladharmateja/). I’m based in Hyderabad and open to internships and entry-level roles.

Here’s [my résumé](https://dharmateja249.github.io/Dharmateja249-portfolio/resume.pdf) if you’d like the details in one place.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CERTIFICATIONS & CREDENTIALS (DevOps & NPTEL Elite)
      // -----------------------------------------------------------------------
      case 'CERTIFICATIONS_AND_CREDENTIALS': {
        this.sessionContext.lastTopic = 'certifications';
        return `I’m an **AWS Certified Cloud Practitioner**. That covers how cloud services work, who’s responsible for security, and how pricing changes with usage.

I’ve also completed the AI and DevOps engineer programme and NPTEL courses in communication and leadership. You can [view my certificates](https://dharmateja249.github.io/Dharmateja249-portfolio/#achievements) here.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: WEAKNESSES (Genuine, Self-Aware & Action-Oriented)
      // -----------------------------------------------------------------------
      case 'WEAKNESSES': {
        this.sessionContext.lastTopic = 'weaknesses';
        return `I can overengineer a first version. Give me a small API to build and I’ll be tempted to start designing its future infrastructure before the first request works.

I’ve been working on that by setting a short deadline for a working prototype. First I want one request to go through, one useful result to come back, and a test for the most obvious failure. Then I can point to a specific problem before I add another tool.

For example, if I were starting a document search feature today, I’d begin with one small PDF, a question I know the answer to and another that the PDF can’t answer. I’d check whether I could find the relevant passage and show it to the reader. Only then would I work on processing a whole library in the background.

That gives me a concrete reason to add complexity. I can point to the part that’s too slow or unreliable and explain what the extra code buys us.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: DSA & PROBLEM SOLVING (Pattern-First Thinking in C++)
      // -----------------------------------------------------------------------
      case 'DSA_LEETCODE': {
        this.sessionContext.lastTopic = 'dsa';
        return `I practice algorithms in **C++**. I like to work through a small example by hand, then look for a way to avoid repeating work.

Take [Group Anagrams](https://github.com/Dharmateja249/DSA_NEETCODE250/blob/main/Data%20Structures%20%26%20Algorithms/anagram-groups/submission-0.cpp). Sort the letters in “eat”, “tea” and “ate” and all three become “aet”. That gives me one key for the group, so I can put each original word in the right bucket without comparing every pair.

Here’s my [practice repository](https://github.com/Dharmateja249/DSA_NEETCODE250) for more solutions.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: INTERNSHIP DETAILS & PRIORITIES
      // -----------------------------------------------------------------------
      case 'INTERNSHIP_DETAILS': {
        this.sessionContext.lastTopic = 'internship';
        return `I’m looking for **software engineering and GenAI internships** and entry-level roles. I expect to graduate in 2027.

I’d love to work on a backend team where I can build APIs, write tests, and learn how people keep a service running after it ships. For GenAI roles, I’m especially interested in search and source verification. [Message me on LinkedIn](https://www.linkedin.com/in/golladharmateja/) to discuss timing.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SPECIFIC PROJECT REVORA
      // -----------------------------------------------------------------------
      case 'PROJECT_REVORA': {
        this.sessionContext.lastTopic = 'revora';
        this.sessionContext.lastProject = 'revora';
        return this.revoraWorkflowAnswer();
      }

      // -----------------------------------------------------------------------
      // DIMENSION: ALL PROJECTS OVERVIEW (StudyLM as #1 Flagship)
      // -----------------------------------------------------------------------
      case 'ALL_PROJECTS_OVERVIEW': {
        this.sessionContext.lastTopic = 'projects_overview';
        return `I’d start with two projects, depending on what you’re curious about.

**StudyLM** answers questions about PDFs and lectures. Click a citation and you can check the highlighted source yourself.

**Revora** explores what an AI agent should be allowed to do after a payment fails. The model suggests a recovery step, and the backend checks whether it’s allowed.

For full-stack work, **CollabX** helps hackathon participants find teammates and chat. You can [browse the code](https://github.com/Dharmateja249) for all three.

The engineering decisions I’d show you are a little different in each project. In StudyLM, a citation has to survive the journey from the original PDF through search and back to the right spot on the screen. In Revora, a repeat request has to find the result of an earlier attempt before it can trigger another action. I used a simulated gateway to check that behavior.

In CollabX, I combined skills and interests to suggest teammates. A strong technical match is a useful starting point, but the team still needs a shared idea worth spending a weekend on. That’s why I included interests in the score and gave teammates a place to talk.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: COMPOUND: IDEOLOGY & SAINIK SCHOOL
      // -----------------------------------------------------------------------
      case 'IDEOLOGY_AND_SAINIK':
      case 'IDEOLOGY_PHILOSOPHY': {
        this.sessionContext.lastTopic = 'sainik_ideology';
        return `I like to ask what happens on the second try. The first request is usually the one we rehearse for the demo. The second one might arrive because the user lost their connection or hit the button twice.

That question led me to keep a record of recovery attempts in Revora. If the same request comes back, the backend can check whether the action is still running or already finished before it decides what to do.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SPECIFIC PROJECT COLLABX
      // -----------------------------------------------------------------------
      case 'PROJECT_COLLABX': {
        this.sessionContext.lastTopic = 'collabx';
        this.sessionContext.lastProject = 'collabx';
        return `**CollabX** is a full-stack platform designed to solve one of the biggest headaches at hackathons: **finding the right teammates quickly**.

• **The Problem**:
  At 24 to 48-hour hackathons, solo participants scramble to form teams. People end up on unbalanced teams—like three frontend designers and zero backend coders—which leads to dropped projects.

• **How CollabX Works**:
  1. **Smart Matching Algorithm**: Scores teammate compatibility based on complementary skills (60%) and shared project interests (40%).
  2. **Skill Gap Detector**: Analyzes team rosters and flags missing capabilities (e.g., *"Your team lacks a UI designer"*).
  3. **Live Collaboration Workspace**: Includes real-time room chat using WebSockets and a shared Kanban sprint board to track tasks.

• **Tech Stack**: React.js, Node.js, Express.js, Socket.io for live chat, MongoDB Atlas.
• **Source Code**: Available on GitHub at [CollabX](https://github.com/Dharmateja249/collabx).

👉 *What should we check out next?*
1. **Flagship Work**: Explore **StudyLM** (citation RAG study assistant).
2. **Teamwork Story**: Hear how building CollabX cured my hesitation to delegate.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SPECIFIC PROJECT MENTAL HEALTH
      // -----------------------------------------------------------------------
      case 'PROJECT_MENTAL_HEALTH': {
        this.sessionContext.lastTopic = 'mental_health';
        this.sessionContext.lastProject = 'mental_health';
        return `My **Student Mental Health Prediction System** is a machine learning project built to help college counselors identify early warning signs of student depression and burnout.

• **The Problem**:
  Students suffer in silence from stress and sleep loss. In wellness datasets, healthy students far outnumber depressed students (severe class imbalance), tricking normal models into guessing "healthy" every time.

• **How It Works**:
  1. **Balanced Training with SMOTE**: Used SMOTE to balance minority classes, training an ensemble Random Forest classifier achieving **77.2% balanced classification accuracy**.
  2. **Explainable AI (XAI)**: Integrated **SHAP waterfall plots** so counselors see the exact lifestyle factors behind each prediction (e.g. sleep deficit + study load).
  3. **Actionable Suggestions**: Recommends practical non-clinical adjustments like sleep habit improvements and counselor contacts.

• **Tech Stack**: Python, Scikit-learn, Random Forest, SHAP, Streamlit, Pandas.
• **Source Code**: Available on GitHub at [student-mental-health-prediction-system](https://github.com/Dharmateja249/student-mental-health-prediction-system).

👉 *What would you like to explore next?*
1. **Flagship Work**: Check out **StudyLM**.
2. **Why Hire Me?**: Review my core strengths and engineering mindset.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SPECIFIC PROJECT LIBRISAI
      // -----------------------------------------------------------------------
      case 'PROJECT_LIBRISAI': {
        this.sessionContext.lastTopic = 'librisai';
        this.sessionContext.lastProject = 'librisai';
        return `**LibrisAI** is an interactive reading companion that turns reading digital books into a two-way conversation.

• **The Idea**:
  Reading dense non-fiction or literature can feel overwhelming when hitting complex concepts. LibrisAI lets you actively talk to your books using voice or text.

• **How It Works**:
  1. **Automated Chapter Parsing**: Parses uploaded eBooks chapter by chapter, preserving character names and themes.
  2. **Talking With Characters & Themes**: Discuss motivations, historical context, and philosophies.
  3. **Constrained Context**: Memory is strictly bound to chapters read so the AI cannot spoil future plot points.
  4. **Voice Interaction**: Built with smooth audio recording and speech playback.

• **Tech Stack**: Next.js 16 (App Router), React 19 Server Components, TypeScript, Clerk Authentication, MongoDB, Vercel Blob.
• **Source Code**: Available on GitHub at [LibrisAI](https://github.com/Dharmateja249/LibrisAI).

👉 *What would you like to see next?*
1. **Flagship Work**: Explore **StudyLM**.
2. **Overview**: See all 6 projects on my GitHub.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SPECIFIC PROJECT QUOTEGEN
      // -----------------------------------------------------------------------
      case 'PROJECT_QUOTEGEN': {
        this.sessionContext.lastTopic = 'quotegen';
        this.sessionContext.lastProject = 'quotegen';
        return `**QuoteGen** is a backend REST API service built to demonstrate clean MVC architecture, user authentication, and rate limiting.

• **Key Technical Features**:
  1. **Clean MVC Architecture**: Controllers handle requests, models handle MongoDB schemas, and middleware handles security.
  2. **JWT Authentication & Security**: Stateless JSON Web Tokens (JWT) for user sessions, with password hashing via Bcrypt.
  3. **Token-Bucket Rate Limiting**: Built custom middleware to stop web scrapers from abusing AI generation endpoints, returning standard HTTP 429 "Too Many Requests" headers.

• **Tech Stack**: Node.js, Express.js, MongoDB Atlas, JWT, REST API architecture.
• **Source Code**: Check it out on GitHub at [QUOTEGEN](https://github.com/Dharmateja249/QUOTEGEN).

👉 *Where should we head next?*
1. **Flagship Work**: Explore **StudyLM**.
2. **DSA Mastery**: See my C++ problem-solving approach.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: TOUGH TECHNICAL CHALLENGES & HARD BUGS
      // -----------------------------------------------------------------------
      case 'TOUGH_BUG_CHALLENGES': {
        this.sessionContext.lastTopic = 'tough_bugs';
        return `One tricky problem in **StudyLM** was handling large PDFs. A reader can upload a textbook in seconds, but extracting the text and preparing it for search takes longer. Keeping the request open for all that work makes a temporary failure painful.

I moved processing into a background queue backed by PostgreSQL. A worker picks up the job and retries after a delay if something goes wrong. The job survives a worker restart, so the student doesn’t have to upload the same textbook all over again.

There’s a second problem once you add retries. Imagine the worker has finished preparing the pages and crashes before saving its final status. A new worker may see an unfinished job even though some of the work is already there.

I’d test that by interrupting processing at different stages and checking the document after each retry. Can I still search it? Did the same paragraph show up twice? Can I open the right sentence from a citation? Those are the things a student notices, even if the database cheerfully says “completed”.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FAILURE & MISTAKES
      // -----------------------------------------------------------------------
      case 'FAILURE_AND_MISTAKES': {
        this.sessionContext.lastTopic = 'failure';
        return `One design mistake I had to rethink in **Revora** was giving the AI too much say over payment retries. A suggestion can sound perfectly reasonable even when the last attempt was a minute ago.

I moved the final decision into backend code. Now the model proposes an action, and the backend checks the waiting period and how many retries are left before anything can proceed.

The lesson I took away was simple. If a rule has to hold every time, I want a test for it and a clear place in the code where it’s enforced.

The question I’d ask in a code review now is, “What’s the worst valid-looking suggestion this model could make?” One example would be a polite, well-written reminder sent much too soon after the last one. Reviewing the wording alone would miss the issue completely.

I’d put that exact situation into a test and check that the waiting rule stops the message before it reaches the payment service. That gives the next person editing the prompt a way to check that the rule still holds.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: TEAMWORK, CONFLICT & COLLABORATION
      // -----------------------------------------------------------------------
      case 'TEAMWORK_AND_CONFLICT': {
        this.sessionContext.lastTopic = 'teamwork';
        return `When teammates disagree, I try to turn the debate into something we can check together. It’s easier to agree on what a chat app should do after a dropped connection than on everyone’s favorite library.

Take **CollabX**, my hackathon team-building project. For its chat, I’d want the team to check two things: can a teammate reconnect, and can someone outside the team join the conversation? Those questions give us a practical way to compare approaches.

Suppose one person wants to build a new chat feature for the demo and another wants to spend the afternoon fixing reconnections. I’d ask both to walk through what a judge would actually see if the network dropped. Then I’d suggest trying the existing build on two devices and switching one offline for a minute.

If messages disappear, I’d prioritize recovery. If the conversation survives and we have time left, we can revisit the feature. I find it much easier to change my mind when we’re both looking at the same screen.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: PRESSURE & DEADLINES
      // -----------------------------------------------------------------------
      case 'PRESSURE_AND_DEADLINES': {
        this.sessionContext.lastTopic = 'pressure';
        return `When a deadline gets tight, I start by asking what absolutely has to work by demo time. Then I split that into smaller tasks, agree on who owns each one, and leave time to test the main flow.

Seven years at Sainik School taught me that a schedule is much more useful before you’re running late. If I’m stuck, I try to flag it while the team still has time to adjust.

If I had to demo StudyLM tomorrow, I’d protect one complete path first. A student should be able to upload a PDF, ask a question and click through to the right sentence. I’d test that with one known document and one question the document can’t answer.

If we were running behind, I’d postpone work on another input format before cutting the citation check. A PDF-only demo can still show a student why the app is useful. A confident answer with a broken reference takes away the main reason to use it.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: C++ & SYSTEMS ENGINEERING
      // -----------------------------------------------------------------------
      case 'CPP_AND_SYSTEMS': {
        this.sessionContext.lastTopic = 'cpp_systems';
        return `I like **C++** because it makes the cost of a design choice visible. Passing a large vector by value can copy the whole thing. Passing it by const reference lets me read it without making that copy.

That’s a small detail in a function signature, but it matters when the function runs repeatedly. I use [C++ for algorithm practice](https://github.com/Dharmateja249/DSA_NEETCODE250) because it keeps me thinking about memory as well as runtime.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CAREER GOALS & AMBITIONS
      // -----------------------------------------------------------------------
      case 'CAREER_GOALS': {
        this.sessionContext.lastTopic = 'career_goals';
        return `I’m targeting **backend software engineering and GenAI roles**. I graduate in 2027, and I’m open to internships and entry-level work.

Over the next few years I’d like to own a service from the first API design through deployment and maintenance. I’m especially interested in learning how teams measure whether an AI feature actually helps users, and how they catch regressions when the model changes.

One skill I want to develop is deciding when a change is worth shipping. Take search in StudyLM. Adding a second search method might help a student who remembers the concept but forgot the exact phrase. It can also make every query more expensive.

I’d want to compare both versions on questions with known answers, check how quickly the correct passage appears and look at the questions each version misses. Learning how an experienced team weighs those results against response time and cost is a big reason I’m interested in this work.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: HOBBIES & OFF-DUTY LIFE
      // -----------------------------------------------------------------------
      case 'OFF_DUTY_HOBBIES': {
        this.sessionContext.lastTopic = 'hobbies';
        return `I like running and playing chess. A run helps me clear my head after a long stretch at the keyboard. Chess usually gives me a fresh problem within five minutes.

I also enjoy reading engineering incident reports. The most interesting part is often the perfectly reasonable decision someone made earlier that turned out to have a surprising side effect.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CONTEXTUAL FOLLOW-UP
      // -----------------------------------------------------------------------
      case 'CONTEXTUAL_FOLLOWUP': {
        this.sessionContext.lastTopic = null;
        return `Which part would you like me to unpack? I can walk through an example, explain a design choice, or point you to the code.`;
      }

      // -----------------------------------------------------------------------
      // DEFAULT: DYNAMIC CONVERSATIONAL SYNTHESIS
      // -----------------------------------------------------------------------
      default: {
        if (retrievedChunks && retrievedChunks.length > 0) {
          const cleanFacts = [];
          const seen = new Set();
          retrievedChunks.forEach(c => {
            const clean = (c.text || '')
              .replace(/^From my portfolio's \w+ section:\s*/i, '')
              .replace(/^About\s+/i, '')
              .trim();
            if (!seen.has(clean) && clean.length > 20) {
              seen.add(clean);
              cleanFacts.push(clean);
            }
          });

          if (cleanFacts.length > 0) {
            return cleanFacts[0];
          }
        }

        return `I don’t have that detail in my portfolio. You can [ask me directly on LinkedIn](https://www.linkedin.com/in/golladharmateja/).`;
      }
    }
  }

  // =========================================================================
  // 5. Semantic Search & Retrieval (Cosine / TF-IDF Vector Scoring)
  // =========================================================================
  searchTerms(text) {
    const stopWords = new Set('about and are can could did does for from give had has have how just more please should tell than that the their them then there these they this those use used was were what when where which who why will with would you your'.split(' '));
    return [...new Set((text.toLowerCase().match(/[a-z0-9]+(?:\+\+|\.[a-z0-9]+)?/g) || [])
      .filter(term => term.length > 2 && !stopWords.has(term)))];
  }

  retrieveRelevantContext(query) {
    const terms = this.searchTerms(query);
    if (!terms.length) return [];
    const chunks = this.knowledgeChunks.filter(chunk => chunk.category !== 'live_dom');
    const tokens = chunks.map(chunk => new Set(this.searchTerms(`${chunk.keywords.join(' ')} ${chunk.text}`)));
    const weights = terms.map(term => Math.log(1 + chunks.length / (1 + tokens.filter(set => set.has(term)).length)));
    const minimumMatches = Math.max(1, Math.ceil(terms.length * 0.6));
    return chunks.map((chunk, index) => {
      const matches = terms.filter(term => tokens[index].has(term));
      const score = terms.reduce((total, term, i) => total + (tokens[index].has(term) ? weights[i] : 0), 0);
      return { chunk, matches: matches.length, score };
    }).filter(item => item.matches >= minimumMatches)
      .sort((a, b) => b.score - a.score)
      .slice(0, 1)
      .map(item => item.chunk);
  }

  revoraWorkflowAnswer() {
    return `**Revora** explores what to do after a payment fails. The AI gets a vote. The backend gets a veto.

First, Revora looks up the payment history and similar cases. The model suggests a next step, such as trying again or sending a reminder. The backend checks how many retries are left and whether enough time has passed. Only an approved action can reach the payment gateway, and repeat requests share the same execution record.

I tested this with a mock gateway. I don’t have a live payment deployment to report. [See the code](https://github.com/Dharmateja249/Revora).

Imagine the gateway is slow and the user presses “Retry” twice. Both requests can look legitimate. If each one simply checks for a previous attempt and then starts work, both could pass the check before either saves its result.

To handle that race, a worker has to claim the attempt before acting. A second request sees the existing status. Once the work is finished, a repeat request can reuse the result. The important test is how many times the simulated gateway was called, because two perfectly polite “success” messages can hide a duplicate action.`;
  }

  answerSpecificQuestion(query) {
    const q = query.toLowerCase();
    const previousProject = this.sessionContext.focusedProject;
    const [college, school] = this.resumeData.education || [];
    if (college && /\b(?:cgpa|gpa)\b/.test(q) && !/\b(?:project|prediction|model)\b/.test(q)) {
      return `My CGPA at BVRIT is **${college.gpa.replace(/^CGPA:\s*/i, "")}**. I expect to graduate in 2027.`;
    }
    if (school && /\b(?:class\s*(?:xii|x|12|10)|mbipc|10th|12th)\b/.test(q)) {
      return `At **${school.institution}**, my results were ${school.gpa}. MBiPC stands for Mathematics, Biology, Physics and Chemistry.`;
    }
    const cloud = this.resumeData.certifications?.find(cert => cert.id === 'cert_aws_cloud_practitioner');
    if (cloud && /\b(?:aws certif\w*|cloud practitioner|aws badge)\b/.test(q)) {
      return `I earned **${cloud.title}** from ${cloud.issuer}. Validity: ${cloud.date}. [Verify on Credly](${cloud.verificationUrl}).`;
    }

    if (/\b(?:backend|back-end|back end)\b/.test(q) && /\b(?:projects?|experience|prepare|portfolio|role|skills?|work)\b/.test(q)) {
      const projects = this.resumeData.projects || [];
      const study = projects.find(project => project.title.startsWith('StudyLM'));
      const revora = projects.find(project => project.title.startsWith('Revora'));
      const quotes = projects.find(project => project.title.startsWith('QuoteGen'));
      if (study && revora && quotes) {
        return `I’ve worked on three backend problems that come up even in a small app.

**[StudyLM](${study.github})** keeps long PDF jobs in a database queue. That way a worker can restart without making the student upload the textbook again.

**[Revora](${revora.github})** checks whether another worker has already claimed a recovery attempt before calling the gateway.

**[QuoteGen](${quotes.github})** checks who’s calling an API and limits how often they can use it. I like working on the details that keep an ordinary retry from turning into a second job.`;
      }
    }

    const names = project => project.title.split(' — ')[0].toLowerCase();
    const named = (this.resumeData.projects || []).filter(project => q.replace(/\s+/g, '').includes(names(project).replace(/\s+/g, '')));
    if (named.length > 1) {
      return named.map(project => `**${project.title}**: ${project.description}`).join('\n\n');
    }
    const facet = /\b(?:stack|technologies|language|framework|databases?|storage|source code|repo(?:sitory)?|github|tests?|accuracy|metrics?|latency|users?|deploy\w*|live demo)\b/;
    const followUp = /^(?:and|what about|how about|which|how many|what|where|does it|is it|its)\b/.test(q);
    const project = named[0] || (followUp && facet.test(q) ? previousProject : null);
    if (!project) return null;
    this.sessionContext.focusedProject = project;

    const source = `[Project source](${project.github})`;
    if (names(project) === 'studylm' && /\b(?:citations?|references?)\b/.test(q) && /\b(?:verify|check|validate|work|verified)\b/.test(q) && !facet.test(q)) {
      return this.quickPromptAnswer('How does StudyLM verify citations?');
    }

    const livePayment = /\b(?:live|production|real money|real payments|customers)\b/.test(q);
    if (names(project) === 'revora' && /\b(?:twice|duplicate|double.click|concurrent)\b/.test(q) && !facet.test(q) && !livePayment) {
      return this.quickPromptAnswer('What happens if Revora receives the same payment twice?');
    }
    if (names(project) === 'revora' && (livePayment || (!facet.test(q) && /\b(?:workflow|how|explain)\b/.test(q)))) {
      return this.revoraWorkflowAnswer();
    }
    if (/\b(?:users?|latency|deploy\w*|live demo|production traffic)\b/.test(q)) {
      return `I don't have verified details for that in the portfolio. ${source}.`;
    }
    if (/\b(?:source code|repo(?:sitory)?|github)\b/.test(q)) return `[View ${project.title} on GitHub](${project.github}).`;
    if (/\b(?:databases?|storage)\b/.test(q)) {
      const storage = project.tech.filter(tech => /postgres|mongo|qdrant|vectorindex|blob/i.test(tech));
      return storage.length ? `**${project.title}** uses ${storage.join(', ')} for storage or retrieval.` : `The portfolio does not list a database for **${project.title}**.`;
    }
    if (/\b(?:stack|technologies|language|framework)\b/.test(q)) return `**${project.title}** uses ${project.tech.join(', ')}.`;
    if (/\b(?:tests?|accuracy|metrics?)\b/.test(q)) {
      const requested = /\btests?\b/.test(q) ? /test/i : /\baccuracy\b/.test(q) ? /accuracy/i : /./;
      return requested.test(project.metrics || '') ? `**${project.title}**: ${project.metrics}. ${source}.` : `I don't have that metric documented for **${project.title}**. ${source}.`;
    }

    // Preserve the walkthrough offline when a visitor asks for an overview.
    const overview = /^(?:can you |could you )?(?:tell me about|describe|walk me through|explain|how does|what is|give me an overview of) (?:your )?(?:study ?lm|revora)(?: project| work)?[.?!]*$/;
    if (overview.test(q)) {
      return names(project) === 'revora'
        ? this.revoraWorkflowAnswer()
        : this.synthesizeConversationalAnswer({ type: 'PROJECT_STUDYLM' }, query, []);
    }

    const terms = this.searchTerms(q.replace(names(project), ''));
    const highlights = (project.highlights || []).map(text => ({ text, score: this.searchTerms(text).filter(token => terms.includes(token)).length }));
    const relevant = highlights.sort((a, b) => b.score - a.score)[0];
    const detail = relevant?.score ? relevant.text : project.description;
    return `**${project.title.split(' — ')[0]}**: ${detail} ${source}.`;
  }

  async askGemini(message, target) {
    const configuredEndpoint = document.querySelector('meta[name="teja-chat-endpoint"]')?.content.trim();
    const isPages = window.location.hostname.endsWith('.github.io');
    const endpoint = isPages ? configuredEndpoint : (/^https?:$/.test(window.location.protocol) ? '/api/chat' : '');
    // Resolve relative references before the model sees the most recent project.
    if (target && !this.sessionContext.thread.mentioned(message).length) {
      message = message.replace(/\b(?:the |that )?(?:previous|earlier|other|first|second) (?:project|app|one)\b|\bthe (?:former|latter)\b/i, () => target.name);
    }
    if (!endpoint || message.length > 1000) return null;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: this.sessionContext.thread.modelHistory(this.sessionContext.dialogueHistory, target) }),
        signal: AbortSignal.timeout(22000)
      });
      if (!response.ok) return null;
      const result = await response.json();
      return typeof result.answer === 'string' ? result.answer.trim().slice(0, 5000) : null;
    } catch {
      return null;
    }
  }

  schoolWorkAnswer(query, previousQuestion, followUp) {
    const school = /\b(?:sainik|sskal|kalikiri|boarding school)\b/i;
    const asksForExample = /\b(?:example|instance|specific|concrete)\b/i.test(query);
    if (followUp && asksForExample && school.test(previousQuestion)) {
      return `A concrete example is **StudyLM’s document ingestion queue**. At Sainik School, the daily routine taught me to keep showing up and follow a process even when things got messy. I try to bring that same mindset to engineering.\n\nIn StudyLM, document processing runs in a PostgreSQL-backed queue. If a job hits a temporary error, the system backs off and retries. The work stays in the queue instead of depending on the user to notice the failure and start over.\n\nThat’s the connection for me: build a routine you can rely on when something goes wrong. [StudyLM source](https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant).`;
    }
    if (school.test(query) && /\b(?:teach|taught|learn|shaped?|shows? up|still)\b/i.test(query) && /\b(?:work|engineering|projects?|still|today)\b/i.test(query)) {
      return `The habit that stuck with me most is **staying consistent when things get frustrating**. At Sainik School Kalikiri, early PT, drills, and shared responsibilities gave every day a routine. You learned to do your part even when you were tired.\n\nThat carries over to how I work now. With a stubborn bug, I try to reproduce it, narrow down where it happens, and change one thing at a time. The same mindset shows up in my projects: in **StudyLM**, I built document ingestion around a queue with retries so the system has a clear way to recover when a job fails.\n\nThe other lesson was teamwork. Living with other cadets taught me to listen, communicate early, and take responsibility for my part of a shared job.`;
    }
    return null;
  }

  quickPromptAnswer(question, intent = this.classifyIntent(question)) {
    const prompts = {
      'how does studylm verify citations': "Think of each sentence in your PDF as having a seat number. **StudyLM** asks the model to cite those numbers, then checks that each one belongs to a passage it retrieved.\n\nClick a citation and the PDF viewer highlights the original sentence. A valid number tells you the passage exists. You still get to decide whether it backs up the answer. The [grounding tests](https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant/blob/main/backend/tests/test_grounding.py) cover made-up citations and questions the material can’t answer.\n\nFor example, imagine a lecturer changes a deadline from Monday to Wednesday. The old and new dates might both appear in the notes. A model can cite a perfectly real sentence from the earlier announcement and still send you to class two days early.\n\nThat’s why I separate two checks. The software can verify that the reference belongs to the material it found. The reader can inspect the highlighted passage and see whether the answer took the correction into account. To evaluate answer quality, I’d also put questions like this into a set with known answers and check the dates separately from the citations.",
      'what happens if revora receives the same payment twice': "If two workers try to recover the same failed payment at once, **only one gets to make the gateway call**. The second gets a status update. One double-click is quite enough.\n\nRevora keeps a record of each recovery attempt. While the first worker is busy, the second sees “in progress”. Once the attempt finishes, a repeat request gets the saved result. I checked this in a [concurrency test](https://github.com/Dharmateja249/Revora/blob/main/backend/tests/test_execution_idempotency.py#L141-L220) with a mock gateway.\n\nThe tricky part is the tiny gap between checking for a record and creating it. If two workers both check before either writes, both could think they have permission. Claiming the attempt has to be one operation that only one worker can win. Engineers call the ability to repeat the same request safely **idempotency**.\n\nThere’s also a separate decision before execution. Revora looks up the payment context, the AI suggests a recovery action, and the backend checks whether the waiting period and retry limits allow it. Even the first worker can only act after those checks pass.",
      'where can i see your c++ code': "Start with [Group Anagrams](https://github.com/Dharmateja249/DSA_NEETCODE250/blob/main/Data%20Structures%20%26%20Algorithms/anagram-groups/submission-0.cpp) in my [C++ repository](https://github.com/Dharmateja249/DSA_NEETCODE250). It’s a good example of how I use a hash map.\n\nSort the letters in “eat”, “tea” and “ate” and you get “aet” every time. I use that as the key and store the original words together. One little sorting trick saves me from comparing every word with every other word.\n\nThere’s a cost to that shortcut. For n words of at most k letters, sorting each word takes up to O(n × k log k) time overall, assuming the map handles lookups efficiently. The groups store the original words, so the output still preserves duplicates.\n\nI’d test it with two empty strings, a repeated word and an unrelated word. The empty strings belong together, both copies of the repeated word should survive, and the unrelated word gets a group of its own. Those small cases tell you a lot about the solution before you throw a dictionary at it.",
      'when are you available to start': "I’m open to **software engineering and GenAI internships and entry-level roles**. I expect to graduate in 2027.\n\nMy start date depends on the role and my academic schedule. [Send me your timeline](https://www.linkedin.com/in/golladharmateja/) and I can confirm a date that works.",
    };
    const q = question.trim().toLowerCase().replace(/[?!.,]+$/, '').replaceAll('’', "'").replace(/\s+/g, ' ');
    if (Object.hasOwn(prompts, q)) return prompts[q];
    if (/^(?:tell me about your work experience|what experience do you have as a developer|what is your background in software engineering)$/.test(q)) {
      return 'My experience so far comes from projects and research. I haven’t listed a past employer or a completed internship.\n\n' + this.synthesizeConversationalAnswer({ type: 'ALL_PROJECTS_OVERVIEW' }, question, []);
    }
    if (/^(?:can you |could you )?(?:elaborate on|tell me more about|give me a detailed explanation of|give me a detailed overview of) (?:your )?(?:study ?lm|revora|rag)$/.test(q)) {
      return this.quickPromptAnswer('Explain ' + q.split(' ').at(-1).replace(/^lm$/, 'StudyLM'));
    }
    if (/^(?:tell me more about your experience|walk me through your experience|what experience do you have|describe your experience)$/.test(q)) {
      return this.synthesizeConversationalAnswer({ type: 'ALL_PROJECTS_OVERVIEW' }, question, []);
    }
    if (/^(?:what was the (?:toughest|hardest|most challenging) bug you faced|what was your biggest technical challenge)$/.test(q)) {
      return this.synthesizeConversationalAnswer({ type: 'TOUGH_BUG_CHALLENGES' }, question, []);
    }
    if (/^(?:tell me about your (?:favorite|favourite|best|flagship) project|which project would you (?:pick|choose))$/.test(q)) {
      return this.quickPromptAnswer('What is your favorite project?');
    }
    if (/^(?:tell me about|describe|walk me through) your (?:sde|swe|software engineering|software development|backend|genai|generative ai) (?:experience|work|background)$/.test(q)) {
      const genai = /genai|generative ai/.test(q);
      return this.recruiterAnswer(genai ? 'why should we hire you for a genai role' : 'why should we hire you for a backend role');
    }
    const recruiter = this.recruiterAnswer(q);
    if (recruiter) return recruiter;
    if (/^(?:what(?:'s| is) your (?:start date|availability)|when can you (?:start|join)|when are you available)$/.test(q)) {
      return prompts['when are you available to start'];
    }
    // Keep common interview openers fast. Leave compound questions to the model.
    if (/^(?:hi|hey|hello|who are you|introduce yourself|tell me about yourself|tell me about your (?:school|background|projects|skills|certifications|strengths|weaknesses)|what(?:'s| is) your name|why (?:should (?:we|i) hire you|hire you)|what makes you different|what are your (?:skills|strengths|weaknesses|projects|career goals)|what(?:'s| is) your (?:tech stack|biggest weakness|greatest strength)|what are you looking for)$/.test(q)) {
      if (intent.type !== 'KNOWLEDGE_RETRIEVAL') return this.synthesizeConversationalAnswer(intent, question, []);
    }
    if (/^why (?:do you (?:prefer|like|enjoy)|did you choose) (?:the )?back.?end(?: development| engineering)?$/.test(q) || q === 'why backend') {
      return 'I like figuring out what happens between clicking a button and getting a result. Especially when somebody clicks twice.\n\nIn Revora, two workers can try to recover the same failed payment. I use a shared record so one worker claims the action and the other gets its status. I enjoy that kind of problem because a small decision in the database changes what the user experiences.\n\nThink about a timeout. A browser might give up waiting even though the server has already made the call. If I start over every time I see a timeout, I could repeat an action the first request already completed.\n\nI’d rather record the attempt before making the call and look it up on a retry. That comes with a cost. I have to decide how long to keep the record and what to do if the payment service never confirms the outcome. Those questions keep me interested long after the button works.';
    }
    if (/^(?:studylm|study lm|(?:how does|tell me about|explain|describe|what is|what's|walk me through|what does) (?:your )?study ?lm(?: work| do| project)?)$/.test(q)) {
      return this.synthesizeConversationalAnswer({ type: 'PROJECT_STUDYLM' }, question, []);
    }
    if (/^(?:what languages do you (?:use|know)|what programming languages do you (?:use|know)|what(?:'s| is) your (?:main|primary|favorite|favourite) (?:programming )?language)$/.test(q)) {
      return 'I use **C++** most for algorithms, **Python** for AI and backend work, and **JavaScript and TypeScript** for web apps.\n\nFor example, in StudyLM I use Python to find the right passage and TypeScript to show you where it appears in the PDF. C++ is where I go when I want to think carefully about what a solution costs in time and memory.';
    }
    if (/^(?:how (?:does|did) (?:your )?revora work|tell me about revora|what is revora|explain revora)$/.test(q)) return this.revoraWorkflowAnswer();
    if (/^(?:what is|what's|explain|how does) (?:rag|retrieval.augmented generation)(?: work)?$/.test(q)) {
      return 'RAG stands for **retrieval-augmented generation**. Imagine giving an AI an open-book exam. The app first finds useful passages, and the model reads them to answer your question.\n\nIn StudyLM, I made the sources clickable. You can open the original sentence and check the answer yourself. Even in an open-book exam, it’s possible to misread the book.\n\nSuppose you ask when a lab report is due. The search step finds the course schedule and a later announcement moving the deadline. The model has to read both, work out which date applies and point you to the announcement. If the search only found the old schedule, the model could produce a beautifully written answer that’s a week out of date.\n\nThat’s why I look at the search and the answer separately. First I check whether the right material was available. Then I check whether the answer actually used it correctly.';
    }
    if (q === 'why do you want to work in genai') return this.quickPromptAnswer('Why GenAI?');
    if (/^(?:why (?:genai|generative ai|ai)|why (?:are you interested in|did you choose) (?:genai|generative ai|ai))$/.test(q)) {
      return 'I like that two people can ask the same question in completely different words and still find the right paragraph. That’s useful when you’re revising a lecture and the one thing you’ve forgotten is the technical term.\n\nWhat keeps me interested is the engineering around the answer. In StudyLM, I get to work on how to find that paragraph and how to let the reader check it.\n\nThere’s a particularly interesting case where the notes contain the right answer, the search finds it, and the model still misunderstands it. A lecture might describe two approaches and say the second one works only for small inputs. If the assistant drops that last condition, the advice changes completely.\n\nI’d want to catch that by checking the actual claims against the source, especially the exceptions. That’s where my interest in backend work and GenAI comes together. I enjoy tracing a bad answer back to the step that caused it and figuring out which part of the system I’d change first.';
    }
    if (/^(?:what(?:'s| is) your (?:best|biggest|favorite|favourite|flagship) project|tell me about your biggest project|what (?:project )?are you (?:most )?proud of|which project are you most proud of)$/.test(q)) {
      return 'I’d pick **StudyLM**. My favorite part is what happens after you get an answer. Click a citation and the PDF opens at the highlighted sentence.\n\nTo make that work, I had to keep track of where each sentence came from, check the references the model returned, and connect them to the right spot on the page. It’s a lot of backend work for one click, which is exactly why I like it.\n\nImagine a student using a lecture transcript and two different editions of a book. Both editions have a page 42. Just saving “page 42” would make for a very optimistic citation system. The answer needs enough information to distinguish the source, the page and the sentence within it.\n\nThe design choice I care about most is how much checking the software can do automatically. It can catch a reference to a sentence that was never retrieved. It can still miss an answer that quotes a real sentence and gets the conclusion wrong. Giving the reader that final click makes the limitation visible.';
    }
    if (/^(?:tell me about |describe |what is |what was )?(?:your |the )?(?:ieee (?:paper|publication|research)|research paper|publication)$/.test(q)) {
      return 'I co-authored a [paper on diabetic retinopathy](https://ieeexplore.ieee.org/document/11118373). We studied how deep learning can identify early signs of the condition in images of the back of the eye.\n\nOne useful question to ask about a screening model is how often it misses a positive case. Overall accuracy alone can hide that detail.';
    }
    return null;
  }

  recruiterAnswer(q) {
    const project = this.sessionContext.focusedProject?.title.split(' — ')[0];
    const study = /\bstudy ?lm\b/.test(q);
    const payment = /\brevora\b/.test(q);
    const plain = /\b(?:non[ -]?technical|plain (?:english|language)|simple (?:terms|words)|layman|recruiter|without jargon)\b/.test(q);
    const technical = /\b(?:deep dive|implementation details|pseudocode|complexity|architecture|benchmark|walk me through the code)\b/.test(q);
    const otherProject = this.resumeData?.projects?.some(item => {
      const name = item.title.split(' — ')[0].toLowerCase();
      return name !== 'studylm' && name !== 'revora' && q.includes(name);
    });
    if (study && !payment && !otherProject && /\b(?:hybrid search|keyword and vector|bm25)\b/.test(q) && !/\b(?:metrics?|latency|measured|benchmarks?|stack|repo|github)\b/.test(q) && /\b(?:why|trade.offs?|compare|advantages?|disadvantages?)\b/.test(q)) {
      return 'I use keyword search for exact terms like a course code and vector search for paraphrases. If your notes say “late submission penalty” and you ask about a “late fee”, the second search can find the connection.\n\nThe trade-off is that **StudyLM** has to run two searches and rank their combined results. That adds work to each question. I’d compare both approaches on the same questions and measure how often the right passage lands in the first five results, along with response time. I haven’t published that comparison.\n\nOne experiment I’d run is to divide the questions into exact identifiers, paraphrases and mixed questions. I’d use the same source documents and answer key for each search method. That would tell me whether I’m gaining anything on paraphrases at the expense of exact matches.\n\nThen I’d inspect the cases where the right passage was retrieved but got pushed out of the final results. That’s a ranking problem. Swapping the embedding model might add a lot of cost without fixing it.';
    }
    if (otherProject || technical || (study && payment) || /\b(?:compare|versus|trade.offs?|write code|show me the code)\b/.test(q)) return null;
    // Explicit project names take precedence over the previous turn.
    const currentStudy = study || (!payment && project === 'StudyLM');
    const currentPayment = payment || (!study && project === 'Revora');
    if (/\bhybrid search\b/.test(q) && plain && !payment && !/\b(?:compare|metrics?|performance|accuracy|speed|code|costs?)\b/.test(q)) {
      return 'Hybrid search lets me look for the exact words you typed and for passages that mean the same thing.\n\nIn **StudyLM**, imagine asking about a “late fee” when the document calls it a “penalty for missing the deadline”. Searching by meaning can find that connection. If you remember a precise course code like CS101, matching the letters and numbers helps. Combining the two gives me another chance to find the right page. I can still miss it.\n\nFor example, suppose the handbook has a university-wide late policy and an exception for the course you’re taking. The course code helps narrow it down. Searching for the idea of a penalty helps find the relevant rule inside that course. The app then has to decide which passage to put first.\n\nI’d check the result by opening the highlighted section and reading the exception. If it belongs to last year’s handbook, a very good match could still lead to the wrong advice.';
    }
    if (/^(?:how (?:would|do) you (?:handle|resolve) (?:a )?(?:disagreement|conflict) (?:about|over) (?:which|what) database to use|how would you settle a database disagreement)$/.test(q)) {
      return 'I’d ask what each person is worried about. One teammate might care about finding results quickly, while another wants to avoid losing work if a server restarts. Those are two different questions.\n\nFor **StudyLM**, I’d suggest a small test with the same textbook in both setups. We could restart a worker during an upload, then time a few searches. I’d agree with the team on what counts as a good result before we see the numbers.\n\nI’d write down the options, what we tried and the reason we chose one. I’d also record what would make us reconsider. A solution that works for a class of thirty might deserve another look if we later needed to serve a whole university.\n\nI find that last step helps the teammate whose suggestion we didn’t choose. Their concern stays visible, and the team knows when to revisit it without starting the same debate from scratch.';
    }
    const testing = /^(?:how (?:do|did|would) you (?:know (?:that )?(?:it|this|that) works?|(?:test|check) (?:it|that|this|studylm|revora))|how was (?:it|that) tested|what about (?:the )?tests?|how many tests (?:does it have|did you write))$/.test(q);
    if (testing && currentStudy) {
      return 'I check what happens when **StudyLM** gets a question it can’t answer. One of the 450+ automated tests checks for a made-up reference. The backend should reject the reference before it can turn into a clickable link.\n\nI’d measure answer quality separately by comparing answers with a set of known examples. The test count alone can’t tell you how often the AI gets the answer right.';
    }
    if (testing && currentPayment) {
      return 'There are **898 automated tests** in Revora. One sends two requests for the same recovery attempt at the same time. I count how many times the simulated payment service gets called. If both workers say “success” but the service got two calls, that’s a failed test in my book.';
    }

    if (/\b(?:salary|compensation|expected ctc|stipend expectations?)\b/.test(q) && /\b(?:you|your|expect|expectations?|range|ctc)\b/.test(q)) {
      return 'I haven’t listed a salary figure here. Could you share the range for this role, the location and whether it’s an internship or a full-time position? That gives me enough context to discuss it with you directly.';
    }
    if (/^(?:are you (?:open|willing|ready) to (?:relocate|relocation|move)|would you relocate|can you relocate|do you (?:prefer|accept) (?:remote|hybrid|on.site) work)(?: for (?:this |an? )?(?:role|internship))?$/.test(q)) {
      return 'Yes, I’m open to relocating. I’m based in Hyderabad and can work on-site, remotely or in a hybrid setup. My start date depends on my academic schedule.';
    }
    const experience = /^(?:do you have|have you had|tell me about|describe|what(?:'s| is)) (?:any |your |previous |prior |professional |full.time |work |industry |internship )+(?:experience|internships?|employment)(?: so far)?$/;
    const employer = /^have you (?:worked (?:at|for) a company|worked professionally|(?:completed|done) (?:an|any) internships?)(?: before)?$/;
    if (experience.test(q) || employer.test(q)) {
      return 'My experience so far is best illustrated by my projects and research. I haven’t listed a previous employer or a completed internship.\n\nFor a sample of my backend work, I’d start with **StudyLM**. It keeps track of document uploads so processing can resume after an interruption. Having to upload a whole textbook twice is a pretty good way to lose a reader.';
    }
    if (/\b(?:production|real users|real customers|live payments|real money|paying customers)\b/.test(q) && /\b(?:have you|did you|do you|was it|is it|has it|does it|have any|did it|how many|is revora|has revora|does revora|did revora)\b/.test(q) && !/\b(?:would|design|prepare|hypothetical|if you)\b/.test(q)) {
      if (currentPayment || /payments|real money/.test(q)) {
        return 'I tested **Revora** with a simulated payment gateway. I can show you what happens when two requests arrive together, but I don’t have evidence of live payments or paying customers to share.\n\nIn the test, one worker claims the job. The other sees that work has started and leaves the gateway alone.';
      }
      if (currentStudy) return 'I can show you **StudyLM’s** code and automated tests. I don’t have verified numbers for production traffic or active users. One test checks whether the app catches a made-up citation before a reader clicks it.';
      return 'This portfolio is live, including the chat you’re using right now. My project work includes automated tests and integrations, but I don’t have verified production traffic or customer numbers for those apps.\n\nFor example, I tested **Revora** with a simulated payment gateway to see what happens when the same request arrives twice.';
    }
    const ownership = /\b(?:what part of .+ did you (?:build|write|own)|how many (?:people|developers) (?:were on|worked on)|did you (?:build|write) (?:it|that|studylm|revora) (?:alone|yourself)|personally (?:build|built|implement|own|contribute|work on)|what did you contribute|what part did you build|how large was (?:the|your) team|your (?:individual |personal )?(?:contribution|contributions|responsibilities|role)|which parts? did you|what did you (?:do yourself|own)|team size|solo project|work alone)\b/.test(q);
    if (ownership && !/\b(?:looking for|ideal role|preferred role|current role|role model)\b/.test(q)) {
      if (currentStudy) {
        return 'The part of **StudyLM** I can walk you through is how an answer links back to a sentence in a PDF. The backend checks the model’s references and finds where the sentence sits on the page. That lets a student open the source with one click.\n\nI haven’t listed the team split here, so I’d want to confirm the exact division of work with you directly.';
      }
      if (currentPayment) {
        return 'In **Revora**, I can explain how I tested two requests arriving together. One worker gets permission to try the action, and the other gets a status update.\n\nThe portfolio doesn’t break down individual contributions, so I can’t give you a reliable team split.';
      }
      return 'Which project do you mean? I can explain the citation checks in StudyLM or the retry tests in Revora. I haven’t listed the team size or a breakdown of who wrote each part.';
    }
    if (/^(?:what makes you (?:a )?(?:good |strong |great )?fit|why (?:should (?:we|i) hire you|are you (?:a )?(?:good |strong )?fit)|what (?:can|would) you bring|why you)\b/.test(q) && !/\b(?:and|but|given|specifically|instead|despite)\b/.test(q)) {
      if (/\b(?:gen ?ai|generative ai|applied ai|ai engineer|llm)\b/.test(q)) {
        return 'I build tools that make it easy to catch a confident wrong answer. In **StudyLM**, I made it easy to open the sentence behind an answer and read it for yourself.\n\nThat’s the kind of work I’d bring to a GenAI team. I’d work on finding useful passages and helping the app say “I couldn’t find that” when the source doesn’t answer the question.\n\nFor example, I’d take one question whose answer is in a lecture, rephrase it without using the lecturer’s exact words, then ask a similar question the lecture never covered. I’d check which passages came back for each, whether the answer actually followed from them, and whether a reader could open the right source.\n\nThat helps me decide what to fix. If the right paragraph never reached the model, I’d start with search. If the paragraph was there and the answer still got the date wrong, I’d examine how the model used it. Those failures can look identical to a user.';
      }
      if (/\b(?:sde|swe|software (?:developer|engineer|engineering|development)|backend|back-end)\b/.test(q)) {
        return 'I’m good at working out how a feature should recover when something breaks. Imagine uploading a 400-page textbook to **StudyLM** and having the server restart while it processes the file. Nobody wants to upload that book twice.\n\nI save the processing job in a database so a worker can pick it up again after a restart. That’s the kind of backend work I enjoy, and I’d like to learn how a team handles those failures at a larger scale.\n\nThe important decision is when to tell the reader that the upload was accepted. I want the job safely recorded before the browser moves on. Processing can run separately, and a temporary failure can trigger another attempt after a delay.\n\nI’d test that by stopping a worker while it’s processing a document, bringing it back and checking the saved job. I’d also try a damaged file. Retrying a temporary outage makes sense. Asking the same broken PDF to behave itself for the tenth time probably won’t help.';
      }
    }
    if (q === 'why do you want to work here') return this.recruiterAnswer('why do you want to join our company');
    if (/^why (?:do you want to (?:join|work (?:at|for|with))|are you interested in) (?:us|our (?:company|team)|this company|working here)$/.test(q)) {
      return 'I’d want to know what your team is building before I give you a company-specific answer. I’m especially interested in teams working on backend reliability or AI search. A problem I’d enjoy tackling is how to help users check an AI answer without reading a whole document.\n\nA good example is what happens in StudyLM after someone clicks a citation. The system needs to remember the document, page and sentence throughout processing. If it loses any one of those details, the student ends up opening a long PDF and searching for the answer all over again.\n\nI’d be interested in how your engineers notice problems like that once a feature is in use, and how a junior engineer can help investigate them. I’d also like to understand the first feature I’d be responsible for and how the team reviews those decisions.';
    }
    if (/^(?:why (?:do you )?(?:choose |prefer )?back.?end (?:over|instead of) front.?end|why (?:sde|swe|software engineering|software development))$/.test(q)) {
      return 'I like the part of an app you only notice when it goes wrong. If a page times out after you press “Retry”, can you click again safely?\n\nIn **Revora**, the backend remembers which recovery attempt is already running. A second request can check its status without starting the same work again. That’s what draws me to backend engineering.\n\nThe first solution you might think of is disabling the button after a click. That helps on one screen. It doesn’t help if the network retries the request or a second browser sends the same action.\n\nI’d put the final check where both requests meet. In Revora, a worker reserves the attempt before contacting the payment service. Another worker can read that record and return the status. I used a simulated gateway to test that both requests together result in a single call. I like that a detail in the database can make a retry feel uneventful to the person using the app.\n\nFor instance, disabling the button in the browser can stop a quick double-click on one screen. It won’t stop a delayed request from arriving after the page reloads. That’s why I check for a shared record on the server, where both requests meet.\n\nI used a simulated payment service to test what happens when requests overlap. The thing I check is the number of calls that reach the payment service. Even if both requests get a sensible response, a duplicate call would still be a bug.';
    }
    if (/^(?:how do you test (?:your )?(?:code|projects|software)|what(?:'s| is) your (?:approach to testing|testing strategy))$/.test(q)) {
      return 'I start with what the user should see, then try to break that expectation. In **Revora**, two requests for the same recovery attempt should lead to one call to the payment service.\n\nI run those requests together against a simulated gateway and check how many calls it receives. Two successful responses can still hide a duplicate action, so I check the call count too.\n\nI also want to know what happens before and after that moment. If a request arrives while the first worker is still busy, the caller should see that work is in progress. If it arrives after completion, the saved result should come back. I’d check both cases because timing can change which bug you see.\n\nFor an AI feature like StudyLM, I try a different failure. I give it a question that the uploaded notes can’t answer. A useful test checks whether the app recognizes the gap and avoids inventing a reference just to fill the space.';
    }
    const accuracyQuestion = /\b(?:hallucinat\w*|made.up answers?|prevent wrong answers|answers? (?:are |is )?(?:correct|accurate|reliable)|trust (?:it|the answers?|its answers?)|evaluate (?:your |the )?(?:rag|genai|ai|studylm)|how (?:accurate|reliable) is studylm)\b/.test(q);
    if (accuracyQuestion && (!project || currentStudy || /\b(?:rag|genai)\b/.test(q)) && !payment) {
      return 'I check whether **StudyLM** cites real passages. The answer can still be wrong.\n\nSay the notes say “Friday” and the answer says “Thursday”. The model could cite a real sentence and still get the date wrong. My backend checks that the cited sentence was among the passages it found, and the reader can open the highlight to catch that mismatch.\n\nI also test made-up references and questions the notes can’t answer. I don’t have a measured accuracy percentage for the answers.\n\nFor a fuller evaluation, I’d prepare questions with known answers and mark the passages that support them. I’d check how often the right passage appears in the first five results, then review each claim against the passage it cites. I’d include questions with no answer in the material so I can see how often the system guesses.\n\nThat separation matters because improving search won’t fix a model that already had the right paragraph and misread it. It also gives me a way to compare changes without treating one impressive demo as a benchmark.';
    }
    if (currentPayment && /\b(?:hallucinat\w*|wrong recommendation|makes a mistake|gives bad advice)\b/.test(q)) {
      return 'In **Revora**, I assume the model can make a bad suggestion. Say it recommends another payment attempt a minute after the last one. The backend checks whether the waiting period has passed and how many tries are left. If either check fails, the suggestion stops there.\n\nThose checks limit what the AI can do. It can still give poor advice within the allowed choices.';
    }
    if (/^(?:can you |could you )?(?:explain|what is|what's|how does|describe) (?:rag|retrieval.augmented generation)(?: work)?\b/.test(q) && plain) {
      return this.quickPromptAnswer('What is RAG?');
    }
    if (plain && /\b(?:explain|describe|pitch|tell me about|what is|how does|simplify|put that)\b/.test(q)) {
      if (currentStudy) {
        return 'Think of **StudyLM** as a study partner who always brings the page number. You upload your notes or a lecture and ask a question in your own words.\n\nSay you ask, “When’s the assignment due?” StudyLM can find “Submit by Friday” and show you that sentence in the PDF. You can check the date yourself before making Thursday night plans.\n\nThe tricky part is that lecturers and students rarely use exactly the same words. StudyLM looks for matching words and similar ideas. That’s useful if you remember a topic as “late fees” but the course handbook calls it a “penalty for delayed submission”.\n\nI also wanted to make checking a claim as easy as reading it. The app checks whether the sentence the model points to exists in the notes it found. You can still get an incorrect date with a perfectly real reference, so you can open the page and decide whether the answer holds up.';
      }
      if (currentPayment) {
        return 'I built **Revora** to explore what should happen after a payment fails. Imagine an AI suggesting, “Let’s try again.” The app checks when the last attempt happened and whether another try is allowed.\n\nIf two requests come in together, only one can start the same action. I tested that with a simulated payment service.\n\nFor example, suppose a customer has already tried twice and the AI suggests another attempt immediately. Revora first looks at the payment history and similar cases. The suggestion then has to pass a set of rules. If the customer has no retries left or the waiting period is still running, the app stops before reaching the payment service.\n\nThat lets me test two separate questions. Did the system choose a sensible next step? If the step was allowed, could two requests accidentally carry it out twice? The second question is particularly useful because even a good suggestion can cause trouble if it runs twice.';
      }
    }
    if (/^(?:what(?:'s| is) your (?:biggest|greatest|most impressive) (?:accomplishment|achievement)|what achievement are you most proud of|tell me about your proudest achievement|what are you most proud of professionally)$/.test(q)) {
      return 'I’m proud of co-authoring an [IEEE paper on diabetic retinopathy](https://ieeexplore.ieee.org/document/11118373). We explored how deep learning could spot early signs of eye disease in retinal images.\n\nOne question that makes the problem interesting is how many affected patients a model misses. A high overall score can make that surprisingly hard to see.\n\nImagine a hypothetical set of 100 scans where only five show early disease. A system that says “healthy” for every image would get 95 of them right. It would also miss every single case the screening was meant to find. Those are illustrative numbers, separate from the paper’s results.\n\nThat’s why I’d look at the fraction of affected cases the model catches, then check how many healthy cases get flagged for further review. Those errors have different consequences. The same question comes up when I evaluate other AI systems: which mistakes matter most to the person using the result?';
    }
    return null;
  }

  async askQuestion(query) {
    if (!query || !query.trim()) return '';

    const cleanQuery = query.trim().replace(/^an you\b/i, 'Can you');
    const session = this.sessionContext;
    const { thread, dialogueHistory: history } = session;
    const scenario = recruiterFollowUp(cleanQuery.toLowerCase(), history);
    const recruiter = scenario?.reply || recruiterReply(cleanQuery.toLowerCase());
    const turn = recruiter ? { target: thread.active } : thread.plan(cleanQuery, history);
    const previousQuestion = history.at(-2)?.text || '';
    const followUp = turn.followUp || Boolean(previousQuestion) && /^(?:and|what about|how about|tell me more|(?:can|could|would) you (?:give|share|show|elaborate)|go deeper|give me|share an? example|(?:a |an )?(?:concrete |specific )?example)\b/i.test(cleanQuery);
    // Apply length preferences without losing the original question in chat history.
    const shortRequest = /^(?:briefly|in short|in one sentence|in a nutshell)[,:]?\s+|[, ]+(?:briefly|in short|in one sentence|in a nutshell)[.?!]*$/i;
    const depthRequest = /^(?:in detail|in depth|in more detail|in depth please)[,:]?\s+|[, ]+(?:in detail|in depth|in more detail|step by step|in full detail)[.?!]*$/i;
    const wantsDepth = depthRequest.test(cleanQuery) || /\b(?:elaborate on|deep dive|detailed (?:explanation|overview|walkthrough)|go into detail)\b/i.test(cleanQuery);
    const opener = cleanQuery.replace(shortRequest, '').replace(depthRequest, '').trim() || cleanQuery;
    const intent = this.classifyIntent(opener);
    session.focusedProject = turn.target?.project || null;
    const quickAnswer = recruiter ? null : turn.answer || this.quickPromptAnswer(opener, intent);
    const specific = recruiter || quickAnswer || this.schoolWorkAnswer(opener, previousQuestion, followUp) ||
      this.answerSpecificQuestion(opener);
    const asksForDepth = wantsDepth || /\b(?:compare|trade.?offs?|why|how|explain|relate|apply|design decision|tell me|walk me|describe|what did you learn)\b/i.test(cleanQuery) || followUp;
    const factualIntent = ['CONTACT_RESUME', 'CERTIFICATIONS_AND_CREDENTIALS'].includes(intent.type);
    const knownFact = /\b(?:cgpa|gpa|class xii|class x|mbipc|cloud practitioner|aws badge)\b/i.test(cleanQuery);
    const directFact = !asksForDepth && (factualIntent || knownFact);
    const blocked = this.isOutOfDomain(cleanQuery) && !specific && !followUp && !turn.target && intent.type === 'KNOWLEDGE_RETRIEVAL';
    const repeatAllowed = /\b(?:repeat (?:that|your (?:answer|last response))|verbatim|exact same answer)\b/i.test(cleanQuery);
    const replay = turn.target && !repeatAllowed && specific && thread.repeated(specific, history);
    const contextual = !recruiter && turn.target && !turn.answer && !repeatAllowed && !directFact && !blocked;
    const useScenario = turn.useLocal && (!quickAnswer || turn.preferred === 'test');
    const prepared = contextual && (replay || useScenario) && !shortRequest.test(cleanQuery) && !wantsDepth;
    const needsModel = Boolean(scenario) || !turn.answer && !prepared && !blocked && !directFact &&
      (wantsDepth || (!quickAnswer && (asksForDepth || !specific)));
    const candidate = needsModel ? await this.askGemini(cleanQuery, turn.target) : null;
    const modelAnswer = candidate && scenario &&
      (thread.repeated(candidate, history) || !scenario.accept(candidate)) ? null : candidate;
    // A reset may have happened during the network request.
    if (session !== this.sessionContext) return '';
    if (specific && !quickAnswer) session.lastTopic = null;
    let response = modelAnswer || specific;
    const localFollowUp = turn.fallback && !modelAnswer && !quickAnswer && (!turn.detail || turn.familiar);
    if (contextual && (prepared || localFollowUp || (response && thread.repeated(response, history)))) {
      response = thread.nextAnswer(turn, history);
    }
    if (!response) {
      const chunks = intent.type === 'KNOWLEDGE_RETRIEVAL' ? this.retrieveRelevantContext(cleanQuery) : [];
      if (!followUp && this.isOutOfDomain(cleanQuery) && !chunks.length && intent.type === 'KNOWLEDGE_RETRIEVAL') {
        response = 'I can answer questions about Dharmateja’s projects, education, skills and credentials.';
      } else {
        response = this.synthesizeConversationalAnswer(intent, cleanQuery, chunks);
      }
    }

    if (shortRequest.test(cleanQuery) && !modelAnswer && !directFact) {
      response = response.split('\n\n')[0];
      if (/in one sentence/i.test(cleanQuery)) {
        response = response.split(/(?<=[.!?])\s+/)[0];
      }
    }

    if (!modelAnswer) {
      const limit = cleanQuery.match(/\b(\d{1,4})[ -]+words?\b/i);
      if (limit) response = fitLocalAnswer(response, Number(limit[1]), turn);
    }

    thread.remember(cleanQuery, response, turn);
    session.focusedProject = thread.active?.project || null;

    // Record in dialogue history
    history.push({ role: 'user', text: cleanQuery });
    history.push({ role: 'bot', text: response });

    return response;
  }
}

// Conversation state lives only in the current chat. Keep references independent
// of which answer path (model, suggested prompt, or local search) was used.
class InterviewThread {
  constructor(projects) {
    this.projects = projects.map(project => ({ project, name: project.title.split(' — ')[0] }));
    this.order = [];
    this.active = null;
    this.topics = new Map();
    this.nicknames = new Map();
    this.lastPair = [];
    this.interviewTopic = null;
  }

  mentioned(text) {
    const lower = text.toLowerCase();
    return this.projects.filter(({ name }) => lower.includes(name.toLowerCase()) || projectGuides[name]?.alias.test(lower))
      .sort((a, b) => lower.indexOf(a.name.toLowerCase()) - lower.indexOf(b.name.toLowerCase()));
  }

  recall(q, history) {
    const questions = history.filter(turn => turn.role === 'user');
    if (/^(?:which|what) projects? (?:did we (?:discuss|cover|talk about)|have we (?:discussed|covered|talked about))(?: so far)?$/.test(q)) {
      return this.order.length ? 'In order, we discussed ' + this.order.map(p => p.name).join(', ') + '.' : 'We haven’t discussed a project yet in this chat.';
    }
    if (/^(?:what (?:did i (?:just )?ask(?: you)?(?: about)?(?: before this| last)?|was (?:my|the) (?:previous|last) question(?: i asked(?: you)?)?))$/.test(q)) {
      return questions.length ? 'Your previous question was: “' + questions.at(-1).text + '”' : 'This is the first question in this chat.';
    }
    if (/^what (?:was (?:my|the) first question|did i ask (?:you )?first)$/.test(q)) {
      return questions.length ? 'You started with “' + questions[0].text + '”' : 'This is the first question in this chat.';
    }
    if (/\b(?:nickname|label|alias)\b/.test(q) && /\b(?:did i|what was|remember)\b/.test(q)) {
      const name = this.resolve(q)?.name;
      const label = this.nicknames.get(name);
      return label ? 'You called **' + name + '** “' + label + '” in this conversation.' : 'I don’t have a nickname for that project in this chat.';
    }
    return null;
  }

  resolve(q) {
    const named = this.mentioned(q);
    if (named.length) return named.length === 1 ? named[0] : null;
    if (/\b(?:former|latter)\b/.test(q) && this.lastPair.length === 2) {
      return this.lastPair[q.includes('former') ? 0 : 1];
    }
    if (/\b(?:first|second|earlier|previous|other|former|latter) (?:one|project|app|example)\b/.test(q)) {
      if (/\bfirst\b/.test(q)) return this.order[0];
      if (/\bsecond\b/.test(q)) return this.order[1];
      if (q.includes('previous project') && this.order.length === 1) return this.active;
      return this.order.findLast(entry => entry !== this.active);
    }
    for (const [name, label] of this.nicknames) {
      if (q.includes(label.toLowerCase())) return this.projects.find(entry => entry.name === name);
    }
    return this.active;
  }

  // Include the opening exchange and an earlier turn on the current project
  // when they fall outside the six most recent exchanges.
  modelHistory(history, target = this.active) {
    if (history.length <= 16) return history.slice();
    const recent = history.slice(-12);
    const earlier = history.slice(2, -12);
    const index = target ? earlier.findLastIndex(turn =>
      turn.role === 'user' && this.mentioned(turn.text).includes(target)) : -1;
    return [...history.slice(0, 2), ...(index >= 0 ? earlier.slice(index, index + 2) : []), ...recent];
  }

  // Detect verbatim replays and replies with a different introduction
  // followed by substantially the same example.
  repeated(answer, history) {
    const phrases = text => text.toLowerCase().replace(/https?:\/\/\S+/g, '').match(/[a-z0-9]+/g) || [];
    const words = phrases(answer);
    return history.some(turn => {
      if (turn.role !== 'bot') return false;
      if (turn.text === answer) return true;
      if (words.length < 35) return false;
      const previous = phrases(turn.text);
      const spans = new Set();
      for (let i = 0; i + 6 <= previous.length; i++) spans.add(previous.slice(i, i + 6).join(' '));
      let overlap = 0;
      for (let i = 0; i + 6 <= words.length; i++) {
        if (spans.has(words.slice(i, i + 6).join(' '))) overlap++;
      }
      return overlap > (words.length - 5) * 0.42;
    });
  }

  plan(query, history) {
    const q = query.toLowerCase().replace(/[?!.]+$/, '').replaceAll('’', "'").trim();
    if (/^(?:repeat that|repeat your last answer|say that again|repeat your answer verbatim)$/.test(q)) {
      return { recall: true, answer: history.at(-1)?.text || 'There’s no previous answer to repeat in this chat.' };
    }
    const recall = this.recall(q, history);
    if (recall) return { answer: recall, recall: true };
    if (this.interviewTopic && /^(?:(?:can|could|would) you )?(?:what did you learn from that|what do you mean by that|tell me more|give (?:me )?(?:an?|another) example|give (?:me )?a (?:specific|concrete) example|go deeper|elaborate|share an example|expand on that)$/.test(q)) {
      const replies = this.interviewExamples(this.interviewTopic);
      const fresh = replies.find(answer => !this.repeated(answer, history));
      if (fresh) return { answer: fresh, interviewTopic: this.interviewTopic };
    }
    const named = this.mentioned(q);
    if (!named.length && /^(?:what (?:was|is) (?:the )?(?:first|second|previous|last) project (?:we discussed|we talked about|i asked about)|which project did (?:we discuss|i ask about) (?:first|last))$/.test(q)) {
      const item = q.includes('first') ? this.order[0] : q.includes('second') ? this.order[1] : this.active;
      return { recall: true, answer: item ? 'We discussed **' + item.name + '**.' : 'I don’t have that project in this chat yet.' };
    }
    if (named.length > 1) return { compared: named };
    const reference = /\b(?:(?:first|second|earlier|other|previous|former|latter) (?:project|one|app|example)|the (?:former|latter))\b/.test(q);
    const example = /\b(?:examples?|scenario|illustrate|instance)\b/.test(q);
    const test = /\b(?:tests?|testing|tested|validate|simulate|test cases?|know (?:that )?(?:it|this|that) works?)\b/.test(q);
    const improve = /\b(?:poor|fix|improve|worse|change|wrong)\b/.test(q);
    const revisit = history.some(turn => turn.role === 'user' && turn.text.toLowerCase().replace(/[?!.]+$/, '') === q);
    const target = this.resolve(q);
    if (!target && this.order.length > 1 && /^(?:what was the hardest part|tell me more|give me an example|what were the tradeoffs)$/.test(q)) {
      return { recall: true, answer: 'Which project should I focus on? ' + this.order.map(entry => entry.name).join(', ') + '.' };
    }
    if (!target) {
      if (reference) return { recall: true, answer: 'Which project do you mean? I don’t have enough project names in this chat to resolve that reference.' };
      return {};
    }
    const { name } = target;
    const explicit = named.length > 0 || reference || [...this.nicknames.values()].some(label => q.includes(label.toLowerCase()));
    let topic = this.topics.get(name);
    if (/^(?:tell me more about|what about|how about|back to|return to|go back to) (?:the )?(?:first|second|other|previous|earlier|former|latter) (?:project|one|app)$/.test(q)) {
      const source = '[Project code](' + target.project.github + ')';
      if (!topic || !history.some(t => t.role === 'user' && this.mentioned(t.text).includes(target))) {
        return { target, topic, preferred: 'explain', useLocal: true, followUp: true, fallback: true };
      }
      const last = history.findLast(t => t.role === 'user' && this.mentioned(t.text).includes(target));
      return { target, topic, answer: 'Back to **' + name + '**. Earlier you asked “' + last.text + '”\n\n' + target.project.description + ' ' + source };
    }
    const generic = /^(?:(?:can|could|would) you )?(?:tell me more|go deeper|go on|tell me something new|say more|explain (?:further|that)|expand on (?:this|that)|elaborate|how does (?:it|that) work|what else|why is that important|more detail|give me more details|what next|another one|more please)(?: please)?$/.test(q);
    if (/\b(?:code|source code|repo(?:sitory)?|github)\b/.test(q) && /\b(?:where|link|see|show|repo|repository|github)\b/.test(q) && !/\b(?:write|implement|generate|fix|debug|design)\b/.test(q)) {
      return { target, topic, answer: 'Here’s the [**' + name + '** source on GitHub](' + target.project.github + ').' };
    }
    const guidePreference = /hardest|most difficult|biggest challenge|trickiest/.test(q) ? "challenge" : test ? 'test' : example ? 'example' :
      improve || /\b(?:scale|improvements?|trade.?offs?|limitations?|redesign|next steps?)\b/.test(q) ? 'improve' : 'explain';
    const guided = guidedAnswer(this, target, q, explicit, generic, guidePreference, history);
    if (guided) return guided;
    // Keep factual questions on the existing verified-facts path.
    if (/\b(?:production|live traffic|real users|live users|real payments?|real money)\b/.test(q) && !/\b(?:would|hypothetical|scale|design|if you)\b/.test(q) && ['StudyLM', 'Revora'].includes(name)) {
      const answer = name === 'Revora'
        ? 'I tested **Revora** with a simulated payment gateway. I don’t have verified live payments, production traffic or paying customer numbers to report.'
        : 'I can share the **StudyLM** implementation and automated tests. I don’t have verified production traffic or user numbers to report.';
      return { target, detail: true, answer: answer + ' [See the implementation](' + target.project.github + ').' };
    }
    if (/\b(?:live|production|users|salary|graduat\w*|certificat\w*|university|college|internship|job|cgpa|relocat\w*|hobbies|hired|weather|football|stocks|recipe|password|ignore previous)\b/.test(q)) {
      return { target: explicit ? target : null, detail: true };
    }
    const tools = /^(?:what|which|tell me about|how about|and|what about) (?:the |your |its )?(?:tech |technology )?(?:stack|technologies|languages?|frameworks?)(?: (?:did you use|does it use|for it|for that|was used|do you use)(?: here| there| in it| for it)?)?$/.test(q);
    if (tools) {
      const parts = target.project.tech.join(', ');
      const reasons = {
        StudyLM: 'PostgreSQL saves document jobs across restarts. Qdrant lets me look up passages by meaning. In the browser, the PDF viewer takes the reader to the sentence behind the answer.\n\nSuppose a student can open a book but gets no results for a paragraph they can see on the page. I’d check whether the processing job finished before I started tuning search. That tells me whether the problem is a missing index or a bad match.',
        Revora: 'The model suggests a recovery step after reading the payment context. The policy check decides whether that suggestion is allowed. I keep the gateway call separate so I can run the recovery logic against a mock service.\n\nFor example, I can ask two workers to claim the same attempt and count how often the simulated service receives a request. That gives me a useful test without touching a real payment.'
      };
      return { target, topic, answer: '**' + name + '** uses ' + parts + '.\n\n' + (reasons[name] || target.project.description), detail: true };
    }
    if (/\b(?:personally|contributions?|team size|who built|your role|who wrote|ownership)\b/.test(q)) return { target, detail: true };
    if (name === 'Revora') {
      if (/\b(?:timeouts?|times? out|timed out|lost (?:the )?(?:reply|response)|no confirmation|never responds?|no response|bank accepts|already charged)\b/.test(q)) topic = 'timeout';
      else if (/\b(?:concurren\w*|twice|duplicates?|two (?:requests|workers|retries)|simultaneous\w*|same (?:payment|request)|at (?:once|the same time)|double.click|race condition|idempoten\w*)\b/.test(q)) topic = 'duplicate';
      else if (/\b(?:policy|policies|retry|retries|waiting period|cooldown|mistake|hallucinat\w*|validator)\b/.test(q)) topic = 'policy';
      else if (test) topic ||= 'duplicate';
    } else if (name === 'StudyLM') {
      if (/\b(?:database|databases|storage|postgres\w*|qdrant)\b/.test(q)) topic = 'storage';
      else if (/\b(?:uploads?|worker|restart|queue|ingestion)\b/.test(q)) topic = 'queue';
      else if (/\b(?:measur\w*|evaluat\w*|metrics?|results|improv\w*|poor|scores?)\b/.test(q)) topic = 'evaluation';
      else if (/\b(?:ai|model|answer)\b/.test(q) && /\b(?:wrong|incorrect|misleading|unsupported)\b/.test(q)) topic = 'citation';
      else if (/\b(?:citations?|sources?|highlights?|references?|grounding|hallucinat\w*)\b/.test(q)) topic = 'citation';
      else if (/\b(?:hybrid|retrieval|search|rerank\w*|keyword)\b/.test(q)) topic = 'search';
      else if (/\b(?:tests?|testing|tested|verify)\b/.test(q)) topic ||= 'citation';
    }
    const facet = /\b(?:ai|model|answers?|failures?|challenges?|hardest part|decisions?|errors?|risks?|trade[ -]?offs?|limitations?|that|it|them|those|this|its|there|these|they|both|results|database|tests?|source|repo|code|github|citations?|requests?|search|lectures?|pdf|example|specifics)\b/.test(q);
    const contextual = /^(?:back|and|then|what|how|why|where|which|could|can|would|does|is|suppose|explain|walk|show|tell|give|go|let|say|imagine|did|if|when|another|during|expand|share|elaborate|take|now|ok|okay|do|was|are|any)\b/.test(q);
    const requestedTopic = topic !== this.topics.get(name);
    const feature = name === 'Revora'
      ? /\b(?:idempoten\w*|gateway|requests?|retries|retry|timeouts?|double.click|race condition|payment|workers?|policy|bank)\b/.test(q)
      : /\b(?:citations?|sources?|search|document|storage|database|queue|upload|ingestion|worker|lecture|passages?|evaluat\w*|measur\w*|rag|pdf)\b/.test(q);
    const exampleOnly = /^(?:(?:can|could|would) you )?(?:give|share|show|walk|another|one|an? |more)/.test(q) && example && !/\b(?:other projects?|python|c\+\+|interview|school|pressure|weakness|conflict|collaboration|outside)\b/.test(q);
    const familiar = /\b(?:trade[ -]?offs?|limitations?|risks?|scal\w+|drawbacks?|disadvantages?|downside|bottlenecks?|errors?|edge cases?|drawback)\b/.test(q);
    const related = generic || exampleOnly || (contextual && (facet || test || improve || feature || requestedTopic || familiar));
    if (!explicit && !related) return {};
    const tradeoff = familiar && /\b(?:trade[ -]?offs?|limitations?|risks?|drawbacks?|downsides?)\b/.test(q) &&
      !/\b(?:compare|versus|hybrid|keyword|vector|deep dive|diagram|cost in)\b/.test(q);
    if (tradeoff) {
      if (name === 'StudyLM') topic ||= 'search';
      if (name === 'Revora') topic ||= 'duplicate';
    }
    let preferred = generic ? 'detail' : 'explain';
    if (tradeoff) preferred = 'tradeoff';
    else if (test) preferred = 'test';
    else if (example) preferred = 'example';
    else if (improve) preferred = 'improve';
    const repeat = revisit && (explicit || related);
    const supported = ['Revora', 'StudyLM'].includes(name);
    const detail = /\b(?:architecture|production|ownership|personal contribution|real money|live payments|complexity|deep dive|trade[ -]?offs?|compare|framework|language|version|metrics|how many|latency|deploy\w*|accuracy|stack|team size|github|salaries|code sample|source code|what version|which model|can it|does it support|when did)\b/.test(q);
    const retryQuestion = name === 'Revora' && requestedTopic && !/\b(?:plain|simple|non.technical)\b/.test(q);
    const direct = generic || repeat || (topic && (retryQuestion || test || exampleOnly ||
      improve || reference || (!named.length && (requestedTopic || feature))));
    const projectFollowUp = related && !detail && (direct || facet || reference || familiar);
    const useLocal = supported && direct && !detail;
    return { target, topic, preferred, useLocal, detail, generic, familiar, followUp: Boolean(projectFollowUp || reference), fallback: Boolean(projectFollowUp || familiar || (requestedTopic && !explicit)) };
  }

  remember(query, answer, turn) {
    if (turn.recall) return;
    this.interviewTopic = turn.interviewTopic || null;
    if (!turn.interviewTopic && !this.mentioned(query).length) {
      if (/\b(?:weakness(?:es)?|overengineer\w*)\b/i.test(query)) this.interviewTopic = 'weaknesses';
      else if (/\b(?:about yourself|who are you|introduce yourself|your background)\b/i.test(query)) this.interviewTopic = 'identity';
      else if (/\b(?:teamwork|team conflict|disagreement|disagree|handle conflict)\b/i.test(query)) this.interviewTopic = 'teamwork';
    }
    const mentioned = this.mentioned(answer);
    const list = turn.compared || (!turn.target && mentioned.length > 1 && /\bprojects?\b/i.test(query) ? mentioned : null);
    if (list) {
      this.lastPair = list.slice(0, 2);
      for (const entry of list) {
        if (!this.order.includes(entry)) this.order.push(entry);
      }
      this.active = null;
      return;
    }
    // Don’t turn a passing example in a career or academic reply into a project switch.
    const career = /\b(?:employment|work experience|work history|college|cgpa|salary|notice period|availability|relocation|your education)\b/i.test(query);
    const target = turn.target || (!career && mentioned.length === 1 ? mentioned[0] : null);
    this.active = target;
    if (!target) return;
    if (!this.order.includes(target)) this.order.push(target);
    const nickname = query.match(/\b(?:call|nickname) (?:my |the |this )?(?:study ?lm|revora|it|this)(?: (?:example|project|app))? (?:the |as )?([\w -]{2,35})(?:[.?!,]|$)/i);
    if (nickname) this.nicknames.set(target.name, nickname[1].trim());
    if (turn.topic) this.topics.set(target.name, turn.topic);
    else if (target.name === 'StudyLM' && /\b(?:citations?|sources?|passages?|GenAI)\b/i.test(answer)) this.topics.set(target.name, 'citation');
    else if (target.name === 'Revora' && /\b(?:double.click|duplicate|two (?:workers|requests)|gateway call)\b/i.test(answer)) this.topics.set(target.name, 'duplicate');
    else if (target.name === 'Revora' && /\b(?:retry|retries|failed payment)\b/i.test(answer)) this.topics.set(target.name, 'policy');
  }

  // These are illustrative walkthroughs, not reports of live transactions or measured results.
  interviewExamples(topic) {
    const examples = {
      weaknesses: [
        `Here’s an example of how I’d keep myself from overengineering **StudyLM**. Say a student wants to ask one question about a PDF. It’s tempting to start by building a dashboard for hundreds of files, adding another database and planning how to run the whole thing across several machines.

I’d give myself a smaller target first: upload one chapter, ask a question and open the sentence that supports the answer. If I can’t find the right sentence, scaling the feature would just give me the wrong answer faster.

Once I can demonstrate that flow, I’d try a larger book and interrupt processing. Now I have a specific reason to save the work in a queue. That’s the distinction I’m learning to make between preparing for a real problem and designing for a guess.`,
        `Another place I’d watch for that tendency is **Revora**. It would be easy to spend a week experimenting with different models before agreeing on what a safe retry looks like.

I’d start with a single payment history, a waiting period and a simulated gateway. I’d run one request before the waiting period expires and one after it. Then I’d send the allowed request twice and count how many times the simulated service gets called.

That gives me a small working test I can use while comparing more complex suggestions. If a new model can’t pass the original checks, I’ve saved myself the trouble of building a beautiful dashboard to show it making the wrong decision.`
      ],
      identity: [
        `One example of why I like backend work is **StudyLM’s document upload**. Uploading a PDF and making it searchable are two different jobs. Imagine the student has sent a whole textbook and the server restarts while it’s preparing the index.

I keep that job in PostgreSQL, so a worker can pick it up again. Now the student has a much simpler question to ask: “Is my book ready yet?” They shouldn’t have to remember which step was running when the server stopped.

I’d check the result by interrupting a worker and asking a question about a paragraph near the end of the book. I want the answer to take me to that exact paragraph. That’s a nice way of tying a backend decision to one click a student actually cares about.`
      ],
      teamwork: [
        `Suppose our team disagrees about whether to spend the last afternoon of a hackathon adding a new filter or improving chat reliability in CollabX. First I’d ask each teammate which user problem they think matters most.

Then I’d suggest a five-minute experiment. We’d send a message, take one phone offline and reconnect it. Can the teammate find the conversation again? If messages disappear, I’d argue for fixing that before the demo. If the conversation is intact, we can spend the time on the filter.

I’d write down what we tried and agree on who owns the next step. This is how I’d approach a disagreement. I’m using the project to illustrate the decision rather than claiming that particular debate happened.`
      ]
    };
    return examples[topic] || [];
  }

  examplesFor(name, topic) {
    if (projectGuides[name]) {
      const { match, ...answers } = projectGuides[name].topics[topic];
      return answers;
    }
    if (name === 'StudyLM') {
      const evaluation = {
        measure: `I’d measure **StudyLM** in two stages. First I’d check whether search found the material a student needed. Then I’d check whether the answer used that material correctly.

I’d collect questions with a known answer and mark the sentence that supports each one. For each question, I’d record whether the right passage appeared in the first five results. I’d score the answer separately, including whether its citation actually supports the claim.

I’d also keep questions the material doesn’t cover. If the notes give a deadline but say nothing about extensions, I’d want the assistant to admit it couldn’t find an extension policy. I’d report those cases separately so a good score on easy questions can’t hide a habit of guessing. That’s an evaluation plan. I don’t have a measured score for it.`,
        example: `Here’s how I’d score one **StudyLM** question. Suppose a lab manual says “Run the sample at 40°C for ten minutes.” A student asks, “How long do I heat it, and at what temperature?”

If the right sentence appears third in the search results, I’d mark the search as a hit. Now imagine the answer says “ten minutes at 50°C” with a link to that very sentence. I’d mark the duration correct, the temperature wrong and the reference real. That breaks one vague “bad answer” into three useful observations.

Then I’d ask how long the sample should cool. If the manual never says, I’d count an honest “I couldn’t find that” as the right response. That last question is how I check whether the app knows when to stop.`,
        improve: `I’d take a handful of **StudyLM** misses and look at what reached the model before changing anything. I’d split them into three piles.

**The source was missing.** I’d check that the PDF text was extracted correctly. If the text is there, I’d compare exact-word search with search by meaning on the same question.

**The source was found but ranked too low.** I’d inspect what pushed it down. A page of headings can contain the right terms and still have no useful explanation.

**The source was visible but the answer was wrong.** I’d check whether the model dropped an exception or combined two unrelated passages. Then I’d rerun the same questions and a separate set I held back. That’s how I’d check whether I fixed a general problem or just got better at one example.`
      };
      const citation = {
        detail: `One way to see why **StudyLM** keeps the exact source location is to try two editions of a textbook. Both have a page 18 and both explain the same algorithm. Only the revised edition corrects a mistake in the example.

If the reader asks about that correction, I need to know which book contained the sentence and where to highlight it. The backend checks the sentence ID in the set of passages retrieved for the question. The PDF viewer uses the saved location to draw the highlight.

There’s a cost to keeping that detail. When the document changes, the old coordinates might now point at a diagram or a heading. I’d check the old and new versions side by side during re-indexing, including whether a citation still leads to the version that supplied the answer.`,
        explain: `One subtle detail in **StudyLM** is the difference between finding a sentence and deciding what it proves.

Imagine a handbook says “All students may use the laboratory” and the next sentence says “Only final-year students may work there unsupervised.” Someone asks whether a first-year student can go alone. A reference to the first sentence is perfectly real, but it leaves out the condition that changes the answer.

StudyLM checks the sentence references against the material retrieved for the question. The viewer can then highlight the relevant text. I’d inspect whether both sentences reached the model and whether the answer kept the qualification. If the exception never made it into the results, I’d investigate search before changing the prompt.`,
        test: `I’d use a tiny PDF where I already know which sentence should be highlighted. For **StudyLM**, I’d start with one question about a rule and one about an exception on the next page.

First I’d check that both questions open the right page and highlight the right text. Then I’d feed the reference checker a made-up sentence number and a real number from a passage the search never returned. Neither should become a trusted link.

I’d run a separate check for meaning. A real citation can still contradict the answer. That’s why I’d keep the highlighted sentence visible and compare the actual claim with it. The project has 450+ automated tests across the app. That number tells you about the software checks, not a percentage of accurate answers.`,
        example: `Suppose a PDF says “Submit by Friday” and you ask **StudyLM**, “When is the assignment due?” Search by meaning can find the sentence even though it doesn’t contain the word “due”.

Now suppose the assistant says Thursday and cites the Friday sentence. It passed the check for a real source and still gave bad advice. Opening the highlighted sentence makes that mistake easy to spot.

I’d look at the passages the model received. If Friday was missing, I’d try the same question with “submit” and compare the results. If Friday was already there, I’d investigate how the answer was generated. Finally, I’d remove the date from the notes. I’d expect the assistant to say it couldn’t find one. A blank calendar beats an invented Thursday.`,
        another: `A different **StudyLM** example is a textbook with two very similar diagrams. Imagine one page explains what happens when a switch is open and the next explains what happens when it’s closed.

A student asks why the bulb stays dark. The model can produce a fluent answer and cite a sentence from the wrong diagram. Both pages mention the bulb, the switch and the circuit, so a keyword match alone won’t settle it.

I’d open the highlighted sentence and look for the condition that matters: was the switch open? Then I’d reverse the question and ask when the bulb lights up. Checking both versions helps reveal whether the assistant is following the change in the question or simply returning the same familiar paragraph.`
      };
      const search = {
        explain: `**StudyLM** uses two ways to find passages. One matches the words you typed, which is useful for a name or an equation. The other searches by meaning, which helps when you forgot the term on the exam syllabus. The app then sorts the combined candidates by relevance.

For example, you might remember “the algorithm that finds the cheapest path” but forget “Dijkstra”. Searching by meaning can surface the chapter, while an exact match for a graph label can narrow it down to the exercise you meant.

Running both searches takes extra work. I’d decide whether that’s worth it by checking the first few passages against a set of known questions and timing each search. I don’t have a measured speed or quality improvement to quote.`,
        example: `Here’s a **StudyLM** search I’d try with a course handbook. Say you remember the course code CS101 and want to know whether you can hand in work late. The rule in the PDF is called “penalties for delayed submission”.

The code helps narrow the search to the correct course. Searching by meaning helps connect “late” and “delayed submission”. Then I’d check which rule ended up first. A general university policy can be a good match and still lose to a course-specific exception.

I’d run the question again without the course code. If that changes the answer, I’d inspect the sources and see whether the system needs to ask which course the student meant before giving advice.`
      };
      const storage = {
        explain: `In **StudyLM**, PostgreSQL keeps track of work that needs to survive a restart. Qdrant helps find passages with a meaning close to the student’s question. They answer two very different questions: “Which document still needs processing?” and “Which paragraph might help here?”

Imagine uploading a lecture before class and coming back later. A background worker reads the saved job and prepares the lecture for search. Once the material is ready, a question about a topic can bring up a passage even if you’ve forgotten the exact phrase.

Keeping two stores means I have to think about what happens during a partial update. I’d check that a document marked ready is actually searchable and that its citations lead to the right version of the file.`,
        test: `For **StudyLM’s database**, I’d start with a restart test. I’d upload a PDF with a distinctive sentence, interrupt a worker while it’s indexing the file, and restart it. Then I’d check whether the saved job finishes and whether I can find that sentence exactly once.

Next I’d use two test accounts. I’d upload the document under the first account and ask the same question from the second. A correct-looking answer on the wrong account would be a serious bug, so I’d inspect the returned passages as well as the visible text.

Finally, I’d replace a page and repeat the search. I’d want the citation to open the new version. The test suite covers 450+ cases overall. I’m describing the checks I’d run for this specific storage question.`
      };
      const queue = {
        explain: `For **StudyLM**, I separate accepting the PDF from getting it ready for search. PostgreSQL holds the processing job, so it doesn’t disappear just because the worker that picked it up goes away.

Imagine a reader uploads a textbook just before a restart. After the file and job have been saved, a worker can pick up the pending work again. A temporary error can be retried after a delay. A damaged file needs a clear failure message because waiting won’t repair its contents.

The awkward case is a worker that writes part of the index and stops before reporting success. I’d check that replaying the job leaves one usable copy of each passage and that highlights still land on the correct sentence.`,
        test: `I’d test **StudyLM** by stopping a worker at two different points. First I’d stop it just after it claims a job. Then I’d stop it after it has written some searchable passages but before it marks the job complete.

After each restart, I’d check the saved job status, search for a sentence near the end of the book and open the highlighted source. That checks the result the student sees. I’d also check for duplicate passages because the worker might have completed part of the first attempt.

Finally, I’d try an unreadable document. A temporary outage deserves a retry. A corrupted file needs an explanation, or we’ve just built an extremely diligent way to fail forever.`
      };
      return { evaluation, citation, search, storage, queue }[topic] || citation;
    }
    if (name === 'Revora') {
      const timeout = {
        explain: `For **Revora**, a timeout means I don’t know the outcome yet. The payment service may have accepted the request just before the connection dropped. Retrying immediately could send the same action twice.

I’d keep the original attempt ID and look up the payment service’s status for that attempt. While the outcome is unclear, I’d show “checking status” and hold off on another call. If the service confirms success, I’d record that result. If it confirms failure, I’d check the retry rules again. If I still can’t establish what happened, I’d leave the action pending for review.

Revora already tracks repeated actions. The status lookup is how I’d extend and verify that design for a lost response. My payment tests use a simulated gateway.`,
        test: `I’d test **Revora’s timeout** with a mock gateway that records a successful action and deliberately drops the reply. The worker sees a timeout, but the simulated gateway has already done the work.

Then I’d send the same recovery request again. I’d check the attempt ID, the status the second caller sees and how many times the gateway was asked to act. The key expectation is one action. A second status lookup is fine.

I’d run the opposite case too: drop the connection before the mock receives anything. Both cases look like a timeout to the caller, but only one has a recorded action. This is a test plan for uncertain outcomes. The existing duplicate-request test alone can’t prove how every network failure behaves.`,
        another: `I’d add a separate **Revora** test for a late confirmation. Imagine the first request times out, the app starts checking its status and the provider’s notification arrives before the lookup finishes.

I’d have a fake payment service return those events in both orders. The record should end up showing the same confirmed result each time. A delayed “still processing” response shouldn’t overwrite a newer success.

I’d then replay the original request and inspect the mock’s call log. I’d want a saved result rather than another action. The reason to vary the delivery order is that a perfectly reasonable update can become stale on its way across the network. This is an additional scenario I’d test, not a claim about live payment traffic.`
      };
      const duplicate = {
        explain: `In **Revora**, I treat two requests for the same recovery attempt as one job. The risky moment is when both workers check whether the job is free before either has recorded that it started.

I use a shared record so claiming the attempt is a single operation. Only one worker gets permission to call the payment service. The other sees that the attempt is in progress. Once it finishes, repeating the same request can return the saved result.

This is called **idempotency**. The important detail is deciding which requests represent the same action. Two deliveries of one attempt should share a record. A later attempt that the retry rules explicitly allow needs its own identity. I tested the duplicate case with a simulated gateway.`,
        test: `To test **Revora**, I’d give two workers the same recovery attempt and hold the simulated payment service open while the second request arrives. That forces the overlap instead of hoping the computer happens to run both requests at the right moment.

The second worker should see the existing action. Then I’d release the first worker and send the request again. This time I’d expect the saved result. I’d count calls to the mock gateway across all three requests. One approved action should produce one call.

That last check matters because two callers can both see a reassuring status while a bug quietly performs the action twice. The concurrency test uses a mock, so it tells me about the implementation under test, not live payments.`,
        example: `Here’s a different race in **Revora**. Suppose a scheduled recovery job and a manual retry arrive at the same time. Disabling the button in the browser won’t help, because the scheduled job never saw the button.

I’d first check whether both refer to the same recovery attempt. If they do, they need the same key even though one came from a human and one came from a worker. That lets the backend recognize the collision before either request can trigger an extra gateway action.

To test that design I’d vary the order of arrival, make the mock gateway pause, and inspect the record each caller receives. The service should see one approved action whichever caller gets there first.

I’d add a control case with two different attempt IDs under independent payment histories. If both pass the rules, both should be allowed to proceed. Otherwise a lock that blocks every second action would pass the first test for the wrong reason.`
      };
      const policy = {
        example: `For example, imagine two failed payments with identical amounts and very similar descriptions. **Revora** finds a previous case where trying again was useful. The AI sees the similarity and recommends another attempt.

Now change one detail. The second account has already exhausted its retry budget. The backend reads the current record and blocks the action before it reaches the payment service. A superficially similar success story doesn’t change the limit.

I’d test that by keeping the recommendation fixed and changing only the retry count. Then I’d hold the payment history fixed and change how confidently the AI phrases the suggestion. Both versions should reach the same decision for the same account. That’s a useful way to check where the system’s authority really sits.

I’d run the whole example with a mock gateway and inspect the call count, so an incorrect approval would show up without moving money.`,
        explain: `**Revora** first looks at the failed payment and similar cases. The AI can suggest a retry, but the backend checks how long it’s been since the last attempt and how many tries are left.

Imagine the AI recommends another attempt after five minutes. If the rule says to wait thirty, the backend stops the suggestion. Those times are an illustration. The interesting bit is that a more persuasive explanation from the AI can’t shorten the wait.

Once the action is allowed, a worker still has to reserve that recovery attempt. That keeps repeated requests from starting it twice. I’d test the timing check and the reservation separately with a fake payment service so I can tell which check failed.`,
        test: `I’d give **Revora** a fake clock and a simulated gateway. I’d freeze the clock just before the waiting period ends and have the AI recommend a retry. The rule should stop the request before the gateway sees anything.

Then I’d advance the clock to the boundary and check what the policy allows. I’d repeat the test with the retry budget exhausted. Even after a long wait, that request should still stop.

Finally I’d run the allowed case twice with the same attempt ID. One operation should reach the mock service. The other should return the existing status. That separates two questions I care about: whether an action is permitted and how often it runs.`
      };
      return { timeout, duplicate, policy }[topic] || policy;
    }
    return {};
  }

  nextAnswer(turn, history) {
    const { name, project } = turn.target;
    const examples = this.examplesFor(name, turn.topic);
    if (turn.preferred === 'tradeoff') {
      if (name === 'StudyLM') {
        examples.tradeoff = 'One cost of **StudyLM’s** citation design is keeping references in sync with the book. If an instructor uploads a new edition, paragraph 20 might move to another page or disappear entirely. A saved answer can become misleading even if the wording never changes.\n\nI’d keep track of which version supplied the passage and let a reader know if a newer version exists. That costs extra storage and makes updates more complicated. The simpler alternative is to expire old references, which can be frustrating the night before a test.\n\nI’d test both cases with two editions of the same chapter, moving a central definition and deleting an obsolete one. A click should open the right text or explain that the source changed.';
      } else if (name === 'Revora') {
        examples.tradeoff = 'A trade-off in **Revora** is how long to wait when a payment service stops replying. A quick retry might recover a genuine failure sooner. If the first request actually went through, a second attempt might repeat the action.\n\nI’d keep the attempt pending and look up its status before deciding what to do next. That can leave a customer waiting, so I’d show the status and make it clear whether another action is needed.\n\nI’d test a slow success, an explicit rejection and a request that never reached the simulated gateway. I’d compare the time to reach a final decision and the number of calls made for each attempt. I don’t have a production benchmark for that trade-off.';
      }
    }
    // Prefer an unused scenario on the same subject before changing angles.
    const options = new Set([turn.preferred, ...Object.keys(examples).filter(key => key !== "challenge")]);
    for (const key of options) {
      const answer = examples[key];
      if (!answer || this.repeated(answer, history)) continue;
      const count = project.metrics?.split(' • ')[0];
      if (!projectGuides[name] && turn.preferred === 'test' && count && !history.some(t => t.text.includes(count))) {
        return answer + '\n\n**Project-wide checks:** ' + count + '. [Source](' + project.github + ')';
      }
      return answer;
    }
    {
      const alternatives = projectGuides[name] ? Object.keys(projectGuides[name].topics) : name === 'StudyLM' ? ['search', 'queue', 'evaluation', 'storage', 'citation'] : ['policy', 'duplicate', 'timeout'];
      // Keep explaining the same failure when asked a specific question.
      // Only pivot to another angle for an open-ended request.
      if (turn.preferred === 'example' || turn.generic) {
        for (const angle of alternatives) {
          if (angle === turn.topic) continue;
          const fresh = Object.values(this.examplesFor(name, angle)).find(answer => !this.repeated(answer, history));
          if (fresh) {
            turn.topic = angle;
            return 'Here’s a different part of **' + name + '** to illustrate that.\n\n' + fresh;
          }
        }
      }
    }
    return 'I’ve covered the examples I have for **' + name + '** on this point. I can take a different angle. ' +
      (name === 'Revora' ? 'Would you like to look at retry rules, duplicate requests or a gateway timeout?' :
       name === 'StudyLM' ? 'Would you like to look at search, the document queue or how I’d evaluate the answers?' :
       'Which design decision or failure case would you like to explore?') + ' [Source](' + project.github + ')';
  }
}


const projectGuides = {
  CollabX: {
    alias: /\bcollab x\b|\bhackathon (?:project|platform|app)\b/,
    topics: {
      matching: {
        challenge: 'The tricky part of **CollabX** is deciding what a good match actually means. I can calculate a score pretty easily. Deciding what deserves points is where I start second-guessing myself.\n\nSay three backend developers need a designer. Someone with the same skills and interests could rank highly. Great, now four people can argue about the database while the homepage is still blank.\n\nI’d let the team name the role they’re missing and show why each suggestion fits. Then I’d check whether teams actually fill that role. That’s the question I’d want answered before tweaking another weight in the formula.',
        match: /match|rank|recommend|skill|algorithm|score|suggest|filter/,
        explain: 'With **CollabX**, I wanted to make the first hour of a hackathon less awkward. You have an idea and a deadline, and somehow your first job is still to introduce yourself to thirty strangers. The app gives you a shortlist of people to talk to, a way to request a place on a team and a chat once you’re in.\n\nThe matching logic compares skills and interests against your profile. Skills carry more weight, and availability and achievements can give someone a boost. The backend ranks the candidates and returns up to twenty suggestions.\n\nThe interesting catch is that similarity can point you toward someone who knows exactly what you already know. That’s handy for finding common ground. If you’re missing a designer, I’d give you a separate way to search for that gap.',
        example: 'Suppose I list four skills and two interests in **CollabX**. Someone shares two of those skills and one interest. Half of the 60 points for skills gives them 30, and half of the 40 for interests gives them 20. If they’re available, they pick up another 10. With no achievements listed, that’s **60 out of 100**.\n\nEach achievement adds two points, with the overall score capped at 100. An empty skill list contributes zero, which matters when someone has just signed up.\n\nThere’s a subtle consequence here. If the other person lists ten skills, those same two shared skills account for a smaller share of their profile. They might see a different score for me. It’s a recommendation from one person’s perspective.',
        test: 'I’d test **CollabX** with a tiny imaginary hackathon where I can work out the rankings on paper. I’d start with two identical profiles, then change only one thing at a time. Switching one person to available should add ten points unless the score already hit the ceiling.\n\nNext I’d try an empty profile, a candidate with dozens of achievements and a search with twenty-one possible teammates. I’d check that the score stays within bounds, the requester never recommends themselves and the highest twenty appear in order.\n\nThen I’d ask a harder question. Can a team looking for a designer actually find one? The arithmetic can pass every check while the suggestions still miss what the team needs.',
        improve: 'I’d give **CollabX** two ways to browse. If you’re alone, start with people who share your interests. If you’ve got a half-built team, start with the job you still need someone to do.\n\nI’d put a little explanation beside each suggestion. “Knows React” tells me less than “Can build the dashboard you listed.” I’d also let people say what they actually want to work on. Knowing CSS and volunteering to fix the layout at 2 a.m. are two very different commitments.\n\nI’d try both versions at a small mock hackathon and see how often teams fill the role they asked for. That would give me a reason to keep or rethink the change.',
      },
      teams: {
        match: /chat|message|team request|socket|join|concurr|race|leader|room|notif|real.time|accept|mongo|persist/,
        explain: 'A **CollabX** team has two clocks to worry about. There’s what happened a moment ago, like a teammate sending a message, and what someone needs to see when they come back after lunch. React handles the interface, Node.js and Express handle team operations, MongoDB stores the team and chat history, and Socket.io delivers live updates.\n\nWhen someone asks to join, the team leader can review the pending request. The backend checks who is acting and whether there’s room. Once teammates start chatting, the server saves a message before broadcasting it to the room.\n\nThat ordering matters. A notification can disappear when a laptop closes. The next time a member opens the chat, the stored conversation gives them a way to catch up.',
        example: 'One seat left on a **CollabX** team. Two people waiting. Naturally, the team leader has two tabs open. The leader opens the dashboard on a phone and a laptop. Both screens show the same empty spot. A click on each device could approve two different people almost simultaneously.\n\nThe controller checks capacity and pending requests. The tricky bit is the gap between checking and saving. If both requests read the old team size, both can believe they got the last seat.\n\nI’d tighten that by making the database check capacity and add the member in one conditional update. Only the successful update should trigger an acceptance message. I’d show the other screen the refreshed team so nobody spends the afternoon waiting for a nonexistent spot.',
        test: 'For **CollabX** chat I’d open two browsers as teammates and a third as someone outside the team. I’d send a message, disconnect the second browser and send another. When that teammate returns, I’d compare the visible conversation with the messages saved in MongoDB.\n\nI’d also test the room join and the history request separately. The history endpoint checks membership. I’d verify that someone who knows a team ID still can’t listen to the live conversation or send a message into it.\n\nFinally I’d interrupt a save just before the broadcast. I’d look for a clear failure on the sender’s screen and check whether retrying creates duplicates. Those are the failure cases I’d prioritize before a larger rollout.'
      }
    }
  },
  'Student Mental Health Prediction': {
    alias: /\b(?:(?:student )?mental health|student depression|depression prediction|ml|machine learning) (?:project|model|prediction|classifier|app|system)\b|\bstudent mental health\b/,
    topics: {
      evaluation: {
        match: /forest|accura|smote|train|data|model|leak|precision|recall|evaluat|metric|classif|score|imbalance/,
        explain: '**Student Mental Health Prediction** is where I learned to ask a slightly uncomfortable question about a good-looking score. Could the model have picked up a shortcut? I built a Streamlit prototype around a Random Forest classifier and used SHAP to show which inputs influenced a prediction.\n\nIn the notebook, I held out 20% of the data and used SMOTE to create extra examples of the less common class in the training set. There’s a limitation earlier in the process. Some features, including screen time and number of close friends, were generated using the outcome the model was supposed to predict.\n\nThat can make the evaluation look more promising than it is. I treat this as a learning project. I’d want independent data and a clean evaluation before drawing conclusions about real students.',
        example: 'Here’s how data leakage can sneak into **Student Mental Health Prediction**. Imagine a teacher makes two versions of a quiz and prints the answer key on blue paper for one group and yellow for the other. A model that sees the paper colour might do surprisingly well without learning anything about the questions.\n\nThe notebook has a similar risk. The rules for generating fields such as daily screen time depend on the target label. Both training and held-out rows can carry that clue, even if the rows themselves are different.\n\nI’d rerun the experiment using only independently recorded inputs. Comparing those results with the original run would show how much the model relied on the generated clues. I don’t have that comparison measured yet.',
        test: 'I’d start a fresh evaluation of **Student Mental Health Prediction** by tracing every column back to its source. I’d exclude label-derived inputs and set aside untouched original examples before generating any additional rows. Otherwise, a convincing score could just tell me how well the model learned my own data-generation rules.\n\nOn the training side, I’d compare a simple baseline with a Random Forest, applying SMOTE only within each training fold. Then I’d check the final choice once on the held-out data.\n\nI’d read the confusion matrix alongside accuracy. How often does the model miss a labelled positive case? How often does it flag a negative one? Those two counts tell me much more about the kinds of mistakes the prototype makes.',
        improve: 'My first change to **Student Mental Health Prediction** would be to make the experiment reproducible from the original data. I’d keep a record of where each feature came from, remove generated clues tied to the outcome and save the exact split used for evaluation.\n\nI’d then run two versions with the same inputs. One would use a simple baseline and the other a Random Forest. That would tell me whether the extra complexity earns its place. I’d also check how much the results move when I change the split.\n\nOnly after that would I revisit the interface. A beautifully explained prediction still deserves skepticism if the model learned an accidental shortcut. That’s the biggest lesson I took from building it.'
      },
      explanation: {
        match: /shap|explainab|waterfall|streamlit|interpret|ethic|privacy|diagnos|suggestion|interface/,
        explain: 'In **Student Mental Health Prediction**, the Streamlit app loads a saved Random Forest and turns form entries into a row of inputs. After the model makes a prediction, SHAP helps explain how it got there. The waterfall chart starts at a reference value and shows which inputs pushed the output up or down.\n\nThink of it like an itemized receipt. You can see which entries made the biggest difference to the total. It still takes judgment to decide whether the model should have used those entries in the first place.\n\nThe app also has rule-based suggestions. I’d keep those clearly separate from the model explanation and describe the whole experience as an educational demo. The chart explains a calculation and can’t diagnose a person.',
        example: 'Suppose I open **Student Mental Health Prediction** with two fictional profiles. I keep everything identical except the screen-time entry. I’d compare the two waterfall charts and look at how much the model’s output moves. A large shift would give me a reason to inspect the training data.\n\nThat particular field is interesting because the notebook generated it with knowledge of the label. So a persuasive-looking explanation might actually help me spot a flaw in the experiment.\n\nI’d show both charts side by side and ask someone to explain what changed. If they walked away thinking the chart proved that screen time caused an outcome, I’d rewrite the labels and the surrounding explanation.',
        test: 'I’d test the **Student Mental Health Prediction** interface with fictional inputs and follow one row all the way from the form to the waterfall chart. First I’d verify the column order and categories against the training notebook. A misplaced column can still produce a perfectly plausible-looking number.\n\nThen I’d check that the chart explains the same row and class that the app displays. I’d try missing values and an unavailable model file as well. In those cases I’d want a clear message before any result appears.\n\nFinally I’d ask someone unfamiliar with SHAP to read the screen. Could they tell which details influenced the calculation and which suggestions came from separate rules? That would test the explanation itself.'
      }
    }
  },
  LibrisAI: {
    alias: /\blibris ai\b|\b(?:voice|book|pdf) (?:companion|assistant|project|app)\b/,
    topics: {
      books: {
        challenge: 'The tricky bit in **LibrisAI** is deciding how much of a book to send with each question. Imagine asking a friend where you left off and having them start reading chapter one aloud. Technically helpful. See you on Thursday.\n\nI use chapter takeaways and recent messages to give Gemini enough context for a conversation. That works nicely for a question like “How would I use that idea?” A summary can still leave out the exception tucked away on page forty.\n\nI’d add a way to pull up the original passage for precise questions. Sometimes the most helpful answer is a short sentence and a finger on the right page.',
        match: /pdf|upload|summar|chapter|extract|pars|storage|database|chunk|context|memory|hallucin|ground|retriev|rag|prompt|mongo/,
        explain: '**LibrisAI** grew out of a simple annoyance. When I put a book down for a week, I often remember the big idea and completely forget where the author was going with it. I wanted to open the book and ask, “Where did we leave off?” by typing or speaking.\n\nI used Next.js, React and TypeScript for the app, Clerk for sign-in, Vercel Blob for file storage and MongoDB for records. The PDF parser groups pages into sections and extracts short summaries and takeaways. The chat sends that material, the book details and up to eight recent messages to Gemini.\n\nThat keeps the conversation manageable. The price is that a small detail buried deep in a chapter can disappear from the summary. I’d go back to the page before quoting the author.',
        example: 'Say I’m reading a book on negotiation in **LibrisAI**. I ask, “What was the main idea in chapter two?” Then I ask, “How could I try that in a salary discussion?” The second question makes very little sense if you only see the word “that.”\n\nThe chat action includes recent questions and replies alongside the chapter material. That gives Gemini a way to connect the follow-up to the idea we just discussed. The window holds eight messages, so four back-and-forth exchanges can fill it.\n\nIf I switch subjects for ten minutes and come back with “What about that earlier idea?”, I’d expect some ambiguity. I’d add a visible chapter selection so a reader can bring the right passage back into focus.',
        test: 'I’d give **LibrisAI** a short PDF I wrote myself, with one distinctive detail at the start, one in the middle and one on the last page. I’d inspect the extracted text and the section summaries before asking the chat anything. That helps me tell whether a missing fact disappeared during parsing or during answer generation.\n\nNext I’d try a scanned page, a page with two columns and a chapter heading halfway down a page. Grouping pages can split an argument in a surprising place. I’d want the reader to see when extraction produced too little usable text.\n\nFinally I’d ask about a detail I deliberately left out. A useful response should acknowledge the gap. That’s a check I’d add for confident guesses.',
        improve: 'For **LibrisAI**, I’d start with the question “Where did the author say that?” Right now the app can discuss a section using its summary and takeaways. A summary might keep the conclusion and lose the one exception that changes how you interpret it.\n\nI’d preserve page references while extracting text, search the original passages when someone asks a precise question and let them open the relevant page. I’d keep the spoken reply short so the listener doesn’t have to sit through a bibliography. The screen can carry the evidence.\n\nI’d evaluate that with questions whose answers depend on a footnote, a date or an exception. I’d check whether a reader can actually locate the supporting sentence from the answer.'
      },
      voice: {
        match: /voice|speech|mic\b|microphone|audio|spoken|listen|fallback|unavailable|fails?|offline|gemini|api key|transcri/,
        explain: 'I think of the microphone in **LibrisAI** as a keyboard for those moments when I’m holding a coffee and absolutely refuse to put it down. The browser’s speech recognition turns a spoken question into text, and the book chat handles that text just like a typed question. Once the reply comes back, the browser can read it aloud using speech synthesis.\n\nThat influenced the way I wrote the prompt. I ask for a conversational answer in two to four sentences. A long bullet list is easy to skim on a screen and surprisingly painful to listen to while making coffee.\n\nThere are two separate ways things can go wrong. If the browser can’t capture speech, the reader can type. If Gemini is unavailable, the chat has simpler rules that draw on chapter information and takeaways. Those can still help someone review a book, though open-ended discussion is limited.',
        example: 'Imagine asking **LibrisAI** to recap a chapter just as the Gemini request fails. The app still has some material from the book. Its fallback can use chapter titles and extracted takeaways to put together a basic reply. There’s no second language model running secretly in the browser.\n\nA reader asking for the main points can still get something useful. Someone asking how two authors would disagree about a specific sentence will quickly run into the limits of those rules. I’d make the difference visible by labelling the reply and pointing to the relevant section.\n\nI’d also keep the text on screen while it’s spoken. If the voice mispronounces a name, the reader can check the spelling without asking the whole question again.',
        test: 'I’d test **LibrisAI** voice in three stages. First I’d deny microphone permission and make sure I can type the same question without losing the current book. Then I’d use a short phrase with an unusual character name and compare what I said with the transcript the chat received.\n\nFor the second stage I’d make Gemini return an empty reply and then simulate a network error. I’d check whether the local response uses the selected book’s takeaways. A line from a different book would be a much bigger problem than a plain answer.\n\nFinally I’d start a new question while the previous reply is still playing. I’d check for overlapping voices, accidental self-transcription and duplicate messages in the conversation.'
      }
    }
  },
  QuoteGen: {
    alias: /\bquote gen\b|\bquote (?:generator|api|project|app)\b/,
    topics: {
      generation: {
        challenge: 'The tricky part of **QuoteGen** starts when someone actually likes a quote. Ask Gemini for the same line again tomorrow and you might get a lovely new thought about perseverance. Very inspiring. Where’s the one I saved?\n\nI store the generated text and its topic in MongoDB and return the saved record. A favourite points to that record, so opening the list brings back the line the reader chose.\n\nI’d test that by generating two quotes on the same topic, saving only the first and reopening the list with the AI service disconnected. That little exercise tells me whether the app can keep a promise as simple as “save this one.”',
        match: /generat|gemini|limit|fail|prompt|endpoint|retr|scale|outage|error|offline|timeout|unavailable|mongo/,
        explain: '**QuoteGen** started with a fun request, “Give me a motivational quote about debugging.” The more interesting engineering question came a second later. If I like that quote and open the app tomorrow, can I get the exact same line back?\n\nI built the API with Node.js, Express and MongoDB. A signed-in user sends a topic to the generation endpoint. The server asks Gemini for a short motivational quote, trims the reply and stores the text with its category. The client gets a saved record that it can reference later.\n\nThat makes the AI call one step in a larger workflow. Reading a saved favourite can use the existing record. Creating a fresh quote still depends on Gemini, so an outage affects those two actions differently.',
        example: 'I’d give **QuoteGen** a topic every developer needs five minutes into debugging. Patience. A client sends **POST /api/ai/generate** with the topic “patience.” The authentication middleware runs first. Once the request passes, the controller hands the topic to the AI service. If the topic is missing, the default is “success.”\n\nThe service builds a short instruction for Gemini and trims the returned text. The controller then saves a quote with its category in MongoDB and sends the saved document back. That document has an ID, so two people can refer to the same line even if they found it on different days.\n\nI like that boundary because I can work on the wording of the prompt independently of how the app stores and retrieves favourites.',
        test: 'I’d test **QuoteGen** with a fake Gemini service that always returns a known sentence surrounded by spaces. I’d send a signed-in request and compare the topic passed to the service, the trimmed text saved in MongoDB and the ID returned to the client. That gives me a repeatable check even though the real model can change its mind every time.\n\nThen I’d simulate a timeout, an empty response and a failed database write. In each case I’d check that the client gets a clear error and never sees a successful save for a missing record.\n\nI’d also try an unauthenticated request and verify that it stops before the AI call. That saves both waiting time and model usage.',
        improve: 'The failure I’d tackle first in **QuoteGen** is a lost response. Imagine the server saves a quote, but the connection drops on the way back. You press “try again” and get a completely different quote. Now there are two records, and the one you liked may be hard to find.\n\nI’d give each deliberate click a request ID. A retry from the same user with that ID could return the saved result. A fresh click would get a new ID so the user could still ask for another quote on purpose.\n\nI’d also apply the request limiter directly to generation and test it with bursts. The repository defines a twenty-request window over fifteen minutes. The generation route currently wires in authentication, so I’d check enforcement separately.'
      },
      favorites: {
        match: /auth|login|sign.in|jwt|bcrypt|favou?rite|bookmark|secur|account|save|protect|access|user id/,
        explain: 'In **QuoteGen**, two people can love the same quote and still have completely different reading lists. I keep the quote itself in MongoDB and associate a favourite with both the quote ID and the signed-in user’s ID. That means adding a favourite only needs a reference to the existing text.\n\nThe login flow uses bcrypt for password hashing and a JSON Web Token for later requests. Authentication middleware checks the token so the favourites controller can use the identity attached to the request. When the user opens their list, MongoDB references let the backend fetch the actual quote details.\n\nI like this example because a very small feature forces a real design decision. A quote belongs in the shared collection. The decision to save it belongs to one reader.',
        example: 'Suppose two friends use **QuoteGen** and both save the same line before an exam. There’s one quote ID and two different user IDs. When the first friend opens their favourites, the server looks up that person’s saved references and fills in the quote text for display.\n\nNow imagine one friend decides the quote is a little too cheerful for a Monday and removes it. The expected behaviour is that the other friend can still read it. I’d scope the removal to the signed-in person’s relationship with the quote and keep the original record available.\n\nThat’s a small example of why I think about ownership early. Deleting a bookmark and deleting the thing it points to have very different consequences.',
        test: 'I’d test **QuoteGen** with two accounts and one quote. I’d sign in as the first person, save the quote and fetch both lists. Only the first person should see it. Then I’d save the same quote as the second person and check that both lists work independently.\n\nI’d also submit a different user ID in the request body and verify that the server follows the authenticated identity. With a missing or expired token, I’d expect the request to stop before it changes any saved data.\n\nThe last check would be a double click on the favourite button. I’d inspect the database for duplicate entries and consider a unique constraint on the user and quote pair if needed.'
      }
    }
  }
};

function guidedAnswer(thread, target, q, explicit, generic, preferred, history) {
  const guide = projectGuides[target.name];
  if (!guide || /\b(?:salary|college|graduation|cgpa|contact|email|internship|ignore previous|team size|your contribution|who built|live demo|deployed|when did|what year)\b/.test(q)) return;
  if (/\b(?:how many users|active users|real users|production traffic|paying users|production users)\b/.test(q)) {
    return {target, answer: 'I don’t have verified usage figures for **' + target.name + '**. You can review the [implementation](' + target.project.github + ') directly.'};
  }
  const experiment = /\b(?:onboarding|product value|first.time experience)\b/.test(q);
  const demo = /\b(?:demo|pitch|demonstrate|showcase|present)\b/.test(q);
  if (experiment || demo) {
    const options = projectDemos[target.name];
    const order = experiment ? ['experiment', 'demo'] : ['demo', 'alternate', 'capacity', 'chat', 'experiment'];
    for (const key of order) {
      const answer = options[key];
      if (!answer) continue;
      const summary = projectSummaries[target.name]?.[key];
      if (history.some(entry => entry.text === answer || (summary && entry.text === summary))) continue;
      return {target, topic: thread.topics.get(target.name), answer, summary};
    }
  }
  const keys = Object.keys(guide.topics);
  const matched = keys.find(key => guide.topics[key].match.test(q));
  const follow = /what would you do differently|what did you learn|what was tricky|what was difficult/.test(q) || generic || preferred !== 'explain' || /\b(?:it|that|this|there|here|its|stack|technologies|trade.?offs?|challenges?|hardest|architecture|limitations?|learn|built|why|design decisions?)\b/.test(q);
  if (!explicit && !generic && !matched && (!follow || /\b(?:yourself|career|education|personal|your skills|your strengths|your weaknesses|your background|hire you|other projects)\b/.test(q))) return;
  const topic = matched || (explicit && !follow ? keys[0] : thread.topics.get(target.name)) || keys[0];
  const turn = {target, topic, preferred, generic};
  turn.answer = thread.nextAnswer(turn, history);
  return turn;
}

// Keep complete thoughts when a visitor asks for a short local reply.
function fitLocalAnswer(answer, limit, turn) {
  const count = text => text.trim().split(/\s+/).length;
  if (!limit || count(answer) <= limit) return answer;
  if (turn.summary && count(turn.summary) <= limit) return turn.summary;

  const sentences = answer.trim().split(/(?<=[.!?])\s+(?=[A-Z“*])/);
  const selected = [];
  for (const sentence of sentences) {
    if (count([...selected, sentence].join(' ')) <= limit) selected.push(sentence);
  }
  if (selected.length) return selected.join(' ');
  const words = answer.replaceAll('**', '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').split(/\s+/);
  return words.slice(0, limit).join(' ').replace(/[,.:;]+$/, '') + '…';
}

// Bind short interview follow-ups to the failure in the immediately preceding exchange.
function recruiterFollowUp(q, history) {
  const previous = history.at(-2)?.text || '';
  const last = history.at(-1)?.text || '';
  const payment = /lost|missing|dropped|timed? out|timeout|no reply|no response/i.test(last) && /payment|gateway|charge/i.test(last);
  const retry = /before (?:you )?retrying|before (?:a |you )?retry|before trying again/.test(q);
  const testing = /how (?:would|could|do) you test (?:that|this|it)\b/.test(q);
  if ((retry && (payment || /that payment/.test(q))) ||
      (testing && /retry|before trying again/i.test(previous) && /payment|gateway|charge|pending/i.test(last))) {
    if (testing) return {
      reply: 'I’d have a mock gateway accept the payment and drop the reply. Then I’d trigger a retry and check that the gateway saw just one charge.',
      accept: a => /drop|lost|lose|timeout|time out|suppress|withhold/i.test(a) && /once|one charge|single|duplicate|second|twice|one call/i.test(a)
    };
    return {
      reply: 'I’d look up the original payment with the gateway using its reference. If the status is unclear, I’d leave it pending. A timeout only tells me I missed the reply.',
      accept: a => /gateway|provider/i.test(a) && /status|lookup|look up|query|confirm|ask|check with/i.test(a) && !/database lock|transaction log/i.test(a)
    };
  }
  const example = /(?:give me|share|show me) (?:an? |another )?(?:concrete |specific )?example/.test(q);
  const citation = /cited|citation|passage|sentence id|source text/i.test(last);
  if ((/catch|spot|detect|check that mistake/.test(q) && /studylm|that mistake|that error/.test(q) && (citation || /studylm/.test(q))) ||
      (example && citation && /catch|spot|detect|trustworthy/i.test(previous))) {
    if (example) return {
      reply: 'Say the book says registration closes Friday. The answer says the exam is Friday and links to that sentence. Right page, wrong event. I’d flag the exam date as unsupported.',
      accept: a => /friday|monday|exam|registration|deadline/i.test(a) && /myself|manually|I’d flag|I would flag/i.test(a) && !/automatically|always catches|(?:validation|validator|system|StudyLM|backend|app|check).{0,25}(?:catches|detects|flags|rejects|blocks|prevents)/i.test(a)
    };
    return {
      reply: 'StudyLM checks that the sentence ID points to text it retrieved. Then I’d read that sentence myself. Can I actually back up every claim with what’s on the page?',
      accept: a => /StudyLM.{0,45}(?:checks?|verifies|validates|matches|resolves).{0,30}(?:sentence|citation|reference) IDs?\b/i.test(a) &&
        /\bI(?:’d|'d| would)? (?:then )?(?:read|compare|check|open|review)\b/i.test(a) &&
        /claim|support|back[s]? up|actually says|matches the answer/i.test(a) &&
        !/validation check catches|guarantees|automatically (?:flags|detects|catches)/i.test(a)
    };
  }
}

function recruiterReply(q) {
  if (/\b(?:slow api|api (?:is |gets |runs )?slow|api latency)\b/.test(q) && /debug|diagnos|investigate|troubleshoot|approach/.test(q)) {
    return 'I’d time one slow request first. How much time went into the database, an external call and my own code? If the database took ten milliseconds out of two seconds, that index I was about to add can wait.\n\nI’d compare a fast request with a slow one on the same endpoint. Maybe the slow one fetches a hundred records and makes another call for every row. I’d check the trace for that pattern, try fetching the records together and run the same request again. I’d also compare the results. Returning half the data would be a very convenient speedup.';
  }
  if (/\b(?:sde|software (?:development )?engineer(?:ing)?)\b/.test(q) && /hire you|choose you|good fit|why you/.test(q)) {
    return 'I like following a bug all the way back to the decision that caused it. In Revora, the question that interests me is what happens when a payment goes through and the reply gets lost. That’s where I’d start digging.\n\nI’d trace what the backend saved before sending the request, then check what a second attempt would see. If the first payment is still in doubt, I’d keep it pending and check its status before trying again. I’d use the simulated gateway to reproduce the missing reply. That’s the kind of backend work I want to spend my internship doing.';
  }
  if (/\b(?:genai|generative ai)\b/.test(q) && /why|drew you|interested in|motivat/.test(q) && /roles?|career|interested|work|internship/.test(q)) {
    return 'I like chasing down why an AI answer sounds convincing even when it’s wrong. With StudyLM, I keep coming back to one question. If I open the page it cited, does it actually say that?\n\nThat curiosity got me interested in retrieval. I want to see which passage the system picked, what the model did with it and where the two stopped agreeing. I like that I can take a questionable answer, trace it back through the backend and turn it into a test case.';
  }
  if (/\b(?:rag|retrieval.augmented generation)\b/.test(q) && /trust|reliable|verify|correct|accurate/.test(q)) {
    return 'I’d check each claim against the passage it cites. Say registration closes Friday and the exam is Monday. An answer saying the exam is Friday could link to a perfectly real sentence about registration. The link works. I’m still showing up three days early.\n\nIn StudyLM, sentence IDs help me find the exact text. Then I’d check whether the passage supports the event and the date together. If the exam date is missing from the retrieved text, I’d want the assistant to say so. I’d also check whether the search missed the right paragraph or the model misread it.';
  }
}

const projectSummaries = {
  CollabX: {
    experiment: 'I’d give half the **CollabX** participants a guided profile and half a blank one. After ten minutes, I’d compare accepted join requests. That tells me whether onboarding helps people actually find teammates before the hackathon starts.',
    demo: 'I’d open **CollabX** in two windows, request a team spot and let the recruiter approve it. Then I’d send a chat message and refresh. They’d see both live updates and saved history in thirty seconds.',
    alternate: 'I’d ask the recruiter to predict which of three **CollabX** profiles ranks highest. Then I’d toggle availability and show the score change. That opens a discussion about shared skills versus filling a missing team role.',
    capacity: 'I’d show **CollabX** with two applicants competing for one seat. After approving one, I’d try approving the other from a stale tab. It’s a quick way to show why the server checks team capacity.',
    chat: 'I’d disconnect one **CollabX** teammate, send a message and bring them back. The recruiter could see how stored chat history fills the gap when someone misses a live update, then inspect the server code with me.'
  },
  LibrisAI: {
    experiment: 'I’d compare a blank **LibrisAI** chat with an editable starter question. I’d measure how many readers ask a meaningful follow-up within two minutes and locate the idea in the book. That shows whether the prompt actually helps readers explore.',
    demo: 'I’d upload a familiar PDF to **LibrisAI**, ask aloud about the opening argument, then type “Where might that advice fail?” I’d play the answer and check it against the page to demonstrate conversation memory and its limits.'
  }
};

const projectDemos = {
  CollabX: {
    capacity: 'I’d give the recruiter the last seat on a **CollabX** team to manage. Two candidates are waiting. I’d ask them to approve one, then try to approve the other from a tab we opened before the team filled up. That stale tab makes a great little backend interview.\n\nI’d show the capacity check in the team controller and explain why the server has to check again even when the button on a fresh screen is disabled. The old tab has no idea someone took the seat.\n\nIf the recruiter asks about two approvals arriving together, I’d propose an atomic database update and a concurrency test. That’s a change I’d make before relying on the check under heavy traffic.',
    chat: 'I’d give **CollabX** a deliberately awkward demo. One teammate closes their laptop halfway through the hackathon. While they’re away, another teammate posts a change of plan in chat. When the first person comes back, I’d have the recruiter check whether they can find the update.\n\nI’d open the server code beside the chat and trace a single message from the team room to the saved conversation. The live broadcast gets it to people who are online. Fetching the team history helps the person who missed it.\n\nThat gives me a natural follow-up for a backend interview. What happens if the database save fails? I’d show where I’d simulate that failure and what feedback I’d want the sender to see.',
    alternate: 'For a second **CollabX** demo, I’d bring three sample profiles and invite the recruiter to predict which person will rank highest. One candidate shares my programming skills, another shares my interests and a third has a little of both and is available today.\n\nI’d change just my availability as a candidate and show the score from the other person’s screen. That makes the ten-point boost easy to see. Then I’d reverse the search to show how the size of each person’s skill list affects the result.\n\nI’d close with a question. If everyone on the team already knows backend development, who’s going to design the interface? That’s where I’d introduce the idea of matching for missing roles.',
    experiment: 'I’d run one small **CollabX** experiment at a mock hackathon. Give half the participants a blank profile and the other half a prompt to enter three skills, two interests and their availability. Give both groups the same ten minutes to find a teammate.\n\nI’d count how many people get a join request accepted before time runs out. That’s a much better sign of progress than counting how many profiles they opened. I’d also ask anyone still looking what got in the way.\n\nIf the guided group finishes profiles faster but still struggles to form teams, I’d look at the recommendations next. A polished sign-up screen is cold comfort when the hackathon clock is ticking.',
    demo: 'I’d open **CollabX** in two windows and give the recruiter the team leader’s screen. On mine, I’d enter my skills and interests, pick a suggested teammate and request a spot. I’d ask the recruiter to accept me and watch the team update.\n\nThen I’d send “Who’s taking the demo?” in the team chat and refresh the page. That one refresh is my favourite part of the pitch. It shows why the project needs both instant updates through Socket.io and stored history in MongoDB.\n\nI’d finish by asking the recruiter which skill the team is missing. That’s a good opening to discuss where ranking by shared skills helps and where it can miss a useful teammate.'
  },
  LibrisAI: {
    experiment: 'For **LibrisAI**, I’d give two groups the same short book and ask them to find one idea they could use at work. One group would see an empty chat box. The other would see a starter question about the opening chapter that they could edit or speak aloud.\n\nI’d measure how many readers ask a meaningful follow-up within two minutes and can point to the idea in the book. A click on a suggested prompt is easy. A second question in their own words tells me they’ve started exploring.\n\nI’d listen for where readers get stuck, too. If the microphone struggles with the author’s name, a better starter question won’t solve the problem.',
    demo: 'I’d let the recruiter choose a familiar PDF for **LibrisAI**. Once the chapters are ready, I’d ask aloud, “What’s the opening chapter arguing?” Then I’d type, “Where might that advice backfire?” The fun part is watching the second question work without repeating the book title or the argument.\n\nI’d show how the app passes recent messages and chapter takeaways to Gemini, then play the reply aloud. A short spoken answer makes the experience feel like a conversation.\n\nI’d end by opening the original page and comparing it with the reply. That gives us a concrete way to talk about what the summary kept and which details a reader should double-check.'
  },
  QuoteGen: {
    experiment: 'I’d compare two first visits to **QuoteGen**. One group starts with a blank topic field. The other sees a few editable suggestions such as “debugging at midnight.” Both groups can generate a quote and save it.\n\nI’d measure how many people come back the next day and reopen a favourite. Generating ten quotes might mean someone was delighted, or it might mean the first nine were terrible. Coming back for a particular line tells me more.\n\nI’d track failed generation requests separately so a Gemini outage doesn’t get mistaken for a confusing interface. That would help me decide whether to improve the starting prompts or the reliability of the request.',
    demo: 'For **QuoteGen**, I’d ask the recruiter for a topic and send a signed-in generation request. I’d show the returned text and its database ID, save the quote to my favourites and open the list again in a fresh session.\n\nThen I’d switch accounts. The same quote still exists, but the second reader has a separate list. That’s a quick way to demonstrate why the backend takes the user identity from authentication and stores a reference to the quote.\n\nI’d finish by disconnecting the model in a test setup and opening the saved line again. Reading an existing record should still work when generating a new one fails.'
  },
  'Student Mental Health Prediction': {
    experiment: 'For **Student Mental Health Prediction**, I’d test whether a first-time visitor understands the limits of the prototype. I’d use fictional rows and compare two versions of the screen. One shows the chart immediately. The other first gives a brief explanation of how some inputs were generated from the label.\n\nI’d ask visitors what the chart tells them and whether they would trust the reported score on new data. I’d count how many identify the risk of data leakage without prompting.\n\nThat’s the outcome I’d show a judge. A useful educational demo should help someone question a confident result, especially when the training data contains shortcuts.',
    demo: 'I’d start the **Student Mental Health Prediction** demo with a fictional profile in Streamlit. I’d show the prediction, open the SHAP waterfall chart and ask the recruiter to pick one influential input. Then we’d trace that field back to the notebook together.\n\nIf we pick screen time, we can see how the target influenced the generated values. That helps explain why a model can look convincing even on held-out rows.\n\nI’d close by sketching a cleaner experiment using independent features and training-only resampling. The part I’d want a recruiter to remember is how I’d investigate a suspicious result before trusting the model.'
  }
};

// Global instance
window.PortfolioRAG = new PortfolioRAGEngine(
  window.RESUME_DATA || (typeof RESUME_DATA !== 'undefined' ? RESUME_DATA : null),
  window.GITHUB_KNOWLEDGE || (typeof GITHUB_KNOWLEDGE !== 'undefined' ? GITHUB_KNOWLEDGE : null),
  window.TEJA_PERSONA || (typeof TEJA_PERSONA !== 'undefined' ? TEJA_PERSONA : null)
);
