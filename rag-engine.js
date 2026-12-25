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
        return `Hi! I’m **Teja** (well, the AI version of me). Think of me like Dharmateja, but without the need for coffee or sleep! 😉

If you want the quick executive summary of who I am:
• **Core Engineering Foundation**: I'm a Computer Science student at **BVRIT Narsapur** (8.69 GPA, Class of 2027) with deep expertise in **Systems Engineering & C++**. I solve algorithmic challenges daily on LeetCode in C++ because I love knowing exactly how memory, pointers, and CPU cache work under the hood.
• **What I Build**: Production-grade full-stack and applied AI systems that don't break. My flagship project is **StudyLM** (a citation-grounded study tool with visual yellow PDF highlights and async scaling queues), alongside **Revora** (policy-gated payment recovery with deterministic financial safety).
• **Character & Discipline**: Before college, I spent **7 years (2016–2023) at Sainik School Kalikiri**, a military boarding school run under the Ministry of Defence. Living away from home since age 11 built my entire work ethic: extreme accountability, daily consistency, and staying completely calm when production servers crash.
• **Goal**: Actively seeking **entry-level engineering roles and internships** (focused on Applied AI, Full-Stack, and Backend Systems)!

👉 *Where would you like to dive in next?*
1. **Explore StudyLM**: See how the yellow PDF highlighter and background scaling queues work.
2. **Personal Journey**: Hear how 7 years in military boarding school built my engineering composure.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FAVORITE QUOTES & GUIDING PRINCIPLES
      // -----------------------------------------------------------------------
      case 'FAVORITE_QUOTES': {
        this.sessionContext.lastTopic = 'favorite_quotes';
        return `Here are the simple, in-depth quotes that guide my character, discipline, and engineering craft:

🛡️ **Cadet Discipline & Mental Composure (Sainik School Roots)**:
1. **"We don't rise to the level of our expectations, we fall to the level of our training."** — *Archilochus*
   • **Connection to my background**: Seven years of 5:30 AM winter bugles, rigorous drills, and obstacle courses at Sainik School Kalikiri taught me that under intense pressure, you don't magically improve—you rely completely on your foundational training. When production servers fail or tough bugs emerge, staying calm and methodical is second nature.
2. **"We are what we repeatedly do. Excellence, then, is not an act, but a habit."** — *Will Durant (on Aristotle)*
   • **Connection to my background**: Living in barracks with 100 cadets taught me that daily routine and showing up consistently every single day beats waiting for motivation every time.
3. **"Discipline is the bridge between goals and accomplishment."** — *Jim Rohn*
   • **Connection to my background**: Whether keeping an 8.69 GPA at BVRIT Narsapur or earning NCC 'A' certification, daily self-discipline is what turns ambitions into reality.

💻 **Systems Rigor & Software Craftsmanship**:
4. **"Bad programmers worry about the code. Good programmers worry about data structures and their relationships."** — *Linus Torvalds*
   • **Connection to my background**: Anyone can memorize syntax, but real computer science begins with memory layout, pointers, and data structures. That's why I practice LeetCode in C++ daily.
5. **"Simplicity is prerequisite for reliability."** — *Edsger W. Dijkstra*
   • **Connection to my background**: Fancy, complicated code is easy to write, but simple, readable code is what actually survives in production without breaking.
6. **"First, solve the problem. Then, write the code."** — *John Johnson*
   • **Connection to my background**: Before typing a single line of code, trace the edge cases and understand the problem deeply. Good planning saves hours of debugging.
7. **"Talk is cheap. Show me the code."** — *Linus Torvalds*
   • **Connection to my background**: I believe in building real, production-ready software (like StudyLM and Revora with real auth and scaling queues) rather than toy slide-deck prototypes.
8. **"Live as if you were to die tomorrow. Learn as if you were to live forever."** — *Mahatma Gandhi*
   • **Connection to my background**: Keeps me continuously curious, learning across DevOps, NPTEL Elite certifications from IITs, and modern AI engineering.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: PERSONAL JOURNEY (Where Born, Where Studied, What Learnt, 100 Cadets - Strictly Personal)
      // -----------------------------------------------------------------------
      case 'PERSONAL_JOURNEY': {
        this.sessionContext.lastTopic = 'personal_journey';
        return `My personal journey is all about learning independence, resilience, and brotherhood from a very young age:

📍 **Where I Was Born & Roots**:
I was born in **Wanaparthy, Telangana**. Growing up, I was an active, curious kid who loved taking things apart to see how they worked. My family always taught me to value humility, treat everyone with kindness, and never be afraid of hard work.

🏫 **Where I Studied**:
• **Sainik School Kalikiri (2016 – 2023)**: At age 11, I took a big step and left home to join Sainik School Kalikiri, a premier residential military boarding school in Andhra Pradesh run under the Ministry of Defence. I spent seven formative years there (from 6th through 12th grade), living in barracks alongside **100 fellow cadets**.
• **BVRIT Narsapur (2023 – Present)**: After finishing school with strong academics (91.8% in Class XII, MBiPC), I joined B V Raju Institute of Technology (BVRIT), Narsapur to pursue my Bachelor's degree in Computer Science.

🌱 **What I Learnt Along the Way**:

1. **Self-Reliance From Age 11**:
   • Leaving home at such a young age meant learning to stand on my own feet. There was no one to make my bed, wash my clothes, polish my boots, or organize my day. I learned that nobody else is responsible for your life—you have to take complete ownership with zero excuses.

2. **Brotherhood & Empathy (Living with 100 Cadets)**:
   • Living in the barracks with 100 boys from completely different backgrounds and cultures was an incredible life lesson. When you eat, train, study, and go through tough moments together every day, you learn to drop your ego, listen with genuine empathy, respect differences, and support your friends like family.

3. **Daily Discipline & The Power of Routine**:
   • Waking up to cold 5:30 AM bugle calls in the winter, morning PT, drills, cross-country runs, and structured study hours taught me that showing up consistently every single day beats waiting for motivation every time.

4. **Inner Calmness Under Pressure**:
   • Grueling obstacle courses, cross-country endurance runs, and strict inspections taught me not to panic when things get physically or mentally exhausting. I learned to breathe, stay patient, keep a positive attitude, and take things one step at a time.

5. **Humility & Gratitude**:
   • Above all, it instilled a deep respect for teachers, mentors, and fellow cadets, and taught me to stay humble and grounded no matter what milestones you achieve.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: SAINIK SCHOOL & MILITARY BACKGROUND (100 Cadets & Character)
      // -----------------------------------------------------------------------
      case 'SAINIK_SCHOOL': {
        this.sessionContext.lastTopic = 'sainik_school';
        return `My time at **Sainik School Kalikiri (SSKAL)** was a seven-year residential military boarding school experience (**2016 to 2023**, 6th to 12th grade) run under the Ministry of Defence.

Living in barracks with **100 fellow cadets** shaped my character and personal values in four foundational ways:

1. **Zero-Excuses Ownership**:
   • From morning parade inspections to daily duties, you couldn't blame anyone else if something wasn't right. It instilled a lifelong mindset of taking 100% responsibility for your actions.

2. **True Brotherhood with 100 Cadets**:
   • Living in close quarters with 100 cadets taught me how to communicate without ego, empathize with people from all walks of life, and pull together as a close-knit unit.

3. **Composure & Mental Endurance**:
   • Cold 5:30 AM bugles, grueling cross-country runs, and obstacle courses conditioned me to stay calm, patient, and level-headed through fatigue and challenging moments.

4. **Consistency Over Motivation**:
   • Military school drills happened rain or shine. That daily rhythm built an unshakeable habit of showing up every single day.

👉 *Where would you like to explore next?*
1. **Personal Journey**: Hear about where I was born and my journey growing up.
2. **Flagship Work**: Take a look at my primary engineering project (**StudyLM**).`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FLAGSHIP PROJECT STUDYLM (#1 Priority Project)
      // -----------------------------------------------------------------------
      case 'PROJECT_STUDYLM': {
        this.sessionContext.lastTopic = 'studylm';
        this.sessionContext.lastProject = 'studylm';
        return `**StudyLM** is my **#1 flagship project**—a multimodal, citation-grounded study assistant I built to solve AI hallucinations in college textbooks and research papers.

Here is the deep engineering breakdown:

• **The Real-World Problem**:
  Normal AI tools frequently hallucinate formulas, invent facts, or cite chapters that don't exist. If a college student is studying for an engineering or medical exam, an AI making up facts can cause them to fail. Students need mathematical proof of where an answer comes from.

• **1. Visual Citation Grounding (Yellow Canvas Highlights)**:
  • Instead of just returning plain text, StudyLM forces the AI to return exact sentence-level citation IDs.
  • My custom **PDF.js canvas viewer** resolves the physical bounding coordinates of those sentences on dynamic zoom levels and overlays a bright yellow highlight directly over the cited text on the page.
  • Users can verify the source with their own eyes in one click—zero blind trust required.

• **2. High-Scale Backend Engineering (500+ Page Textbooks)**:
  • *The Bottleneck*: When testing large 400+ page textbook PDFs, reading and vectorizing hundreds of dense pages at once caused memory starvation and froze the server event loop.
  • *The Architecture*: I redesigned ingestion into an **asynchronous PostgreSQL worker queue** with exponential backoff retries and sliced batch chunking.
  • *Zero-Downtime Blue/Green Swap*: In the Qdrant vector database, I implemented dual collections. While a new textbook indexes in the background, users continue searching active notes with zero query downtime. Once indexing completes, pointers swap instantly.

• **3. Hybrid Search Algorithm**:
  • Combines dense vector search in Qdrant with BM25 keyword matching scored through Reciprocal Rank Fusion (RRF), ensuring exact formulas and definitions are never missed.

• **Tech Stack**: Next.js 15, FastAPI, Qdrant Vector DB, PostgreSQL, PDF.js, Gemini API.
• **Code**: Check out the repository on GitHub at [StudyLM](https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant).

👉 *Where should we head next?*
1. **Safety Engineering**: See how I built deterministic financial safety in **Revora**.
2. **Strengths**: Hear about my 4 biggest superpowers on an engineering team.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: STRENGTHS & VALUE PROPOSITION (Engineering Capabilities First)
      // -----------------------------------------------------------------------
      case 'STRENGTHS': {
        this.sessionContext.lastTopic = 'strengths';
        return `If you're considering me for an engineering role, here is what I bring to the table—starting with my **core engineering capabilities**, backed by the **character and discipline** behind them:

### 🛠️ Core Engineering Capabilities

1. **Pattern-First Problem Solving in C++ & Strong CS Theory**:
   • I practice coding problems daily on my coding profile ([LeetCode](https://leetcode.com/u/Teja249/)) in **C++**. Rather than memorizing rote solutions, I master core algorithmic patterns (Two Pointers, Sliding Window, Monotonic Stacks, Graphs, Dynamic Programming) with strict $O(N)$ and $O(\\log N)$ efficiency.
   • Solving in C++ means I deeply understand memory allocation, pointers, and CPU cache locality. This theoretical foundation is backed by my **8.69 GPA** at BVRIT in core Computer Science coursework.

2. **Applied AI & Systems Architecture (Building Software That Doesn't Break)**:
   • I live by the "Anti-Toy" principle: I don't build three-line API wrappers. I build resilient software designed for failure modes.
   • In my flagship project **StudyLM**, I engineered sentence-level visual citation highlights on dynamic PDF canvas zoom levels, and built an asynchronous PostgreSQL worker queue with dual-collection blue/green Qdrant swaps to ingest 500+ page books without crashing the server.
   • In **Revora**, I built deterministic policy state machines and distributed idempotency locks to ensure an AI agent can never double-charge customers or violate banking velocity limits.

3. **End-to-End Full-Stack Execution**:
   • Comfortable across the complete modern stack: building responsive, clean user interfaces with **Next.js 16** and **React 19**, scalable backend microservices with **FastAPI (Python)** and **Express (Node.js)**, relational databases (**PostgreSQL**), NoSQL (**MongoDB**), and vector databases (**Qdrant**).

---

### 🛡️ Character, Personality & Work Ethic

4. **Military-Grade Composure & Pressure Handling**:
   • Honed over **7 formative years (2016–2023) at Sainik School Kalikiri**, a military boarding school under the Ministry of Defence.
   • Living away from home since age 11 in barracks with 100 cadets built extreme emotional composure. When builds fail, race conditions appear, or launch deadlines tighten, I don't panic. I stay level-headed, break down the problem into smaller parts, check logs, and methodically fix it.

5. **Extreme Ownership & Daily Consistency**:
   • Military school taught me zero-excuses accountability: if code breaks, I own it and resolve it. More importantly, it taught me that **discipline beats motivation**—showing up consistently every single day to write clean code, solve algorithms, and deliver on commitments.

👉 *Where would you like to dive in next?*
1. **Flagship Work**: Dive deeper into the architecture of **StudyLM**.
2. **Authentic Weaknesses**: Hear about the 3 areas I actively manage and remedy.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: TECHNICAL SKILLS & STACK (Engineering Capabilities First)
      // -----------------------------------------------------------------------
      case 'TECHNICAL_SKILLS_STACK': {
        this.sessionContext.lastTopic = 'tech_stack';
        return `Here is a clear breakdown of my technical stack and engineering toolkit—organized by layer, starting with my **core systems and backend foundation**:

### 💻 Core Languages
• **C++ (Primary for Systems & Algorithms)**: I use modern C++ daily for solving algorithms on LeetCode. It gives me a deep understanding of memory management, pointers, and CPU cache efficiency.
• **Python**: My primary language for backend microservices, asynchronous APIs (FastAPI), and Applied AI/ML pipelines (LangChain, Scikit-learn, SHAP).
• **JavaScript / TypeScript**: Used for production frontends (Next.js 16, React 19) and Node.js backend services.

---

### ⚙️ Backend, Systems & APIs
• **FastAPI (Python)**: High-performance asynchronous REST APIs, worker queues, and streaming AI responses.
• **Node.js & Express**: Clean MVC architectural patterns, JWT stateless authentication, Bcrypt password hashing, and token-bucket rate limiting.
• **PostgreSQL & SQLite**: Relational data modeling, ACID transactions, and persistent background job queues with exponential retries.
• **MongoDB Atlas**: Document schemas and real-time state management.
• **Qdrant Vector DB**: Vector embeddings, cosine similarity search, and blue/green dual-collection zero-downtime swaps.

---

### 🎨 Frontend Engineering
• **Next.js 16 (App Router) & React 19**: Server components, server actions, dynamic routing, and fast initial page loads.
• **Tailwind CSS**: Responsive, mobile-first design systems and accessible dark-mode UI.
• **HTML5 Canvas & PDF.js**: Precise pixel-coordinate text extraction and dynamic visual highlighting (engineered in **StudyLM**).

---

### 🤖 Applied AI & Engineering Guardrails
• **RAG Systems**: Citation-grounded document retrieval, sentence-level metadata attribution, and Reciprocal Rank Fusion (hybrid BM25 + dense vector search).
• **Deterministic Guardrails**: State machines and two-tier distributed locks to keep AI models from taking unverified actions (engineered in **Revora**).

👉 *Where would you like to dive in next?*
1. **Flagship Project**: See how I integrated FastAPI, Next.js, and Qdrant in **StudyLM**.
2. **C++ & Algorithms**: Learn why I choose C++ for daily problem solving.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: HOW I LEARN NEW TECHNOLOGIES (Discipline & Prototypes)
      // -----------------------------------------------------------------------
      case 'HOW_I_LEARN': {
        this.sessionContext.lastTopic = 'learning_approach';
        return `When picking up a new language, database, or engineering tool, I follow a disciplined 3-step learning approach:

1. **Read Official Documentation & Understand the Mental Model**:
   • I avoid superficial 10-minute video tutorials. Instead, I read the official documentation, architectural whitepapers, and core API specs. Understanding how a tool manages memory, handles concurrency, or connects to sockets means I won't be surprised when things break later.

2. **The "3-Day MVP Rule" (Build Immediately)**:
   • You don't truly understand a technology until you encounter its compiler errors and runtime bottlenecks. Within 2 to 3 days of reading about a tool, I write a miniature, end-to-end working prototype (like spinning up a vector database or configuring a WebSocket server) to feel the developer ergonomics firsthand.

3. **Inspect Failure Modes & Edge Cases**:
   • Once the prototype works, I deliberately test how it fails: What happens when the network drops? How does it handle memory limits? How does it retry failed requests? That's how I learned to build background worker queues in **StudyLM** and deterministic safety gates in **Revora**.

👉 *Where would you like to go next?*
1. **Flagship Work**: See how this process helped me engineer **StudyLM**.
2. **Engineering Mindset**: Hear about my "Anti-Toy" philosophy.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: EDUCATION & ACADEMICS (BVRIT Narsapur & Sainik School)
      // -----------------------------------------------------------------------
      case 'EDUCATION_ACADEMICS': {
        this.sessionContext.lastTopic = 'education';
        return `Here is a complete snapshot of my academic journey and formal coursework:

### 🎓 College Education: BVRIT Narsapur
• **Degree**: Bachelor of Technology (B.Tech) in **Computer Science and Engineering**
• **Timeline**: 2023 – 2027 (Currently a sophomore, graduating in **2027**)
• **Academic Performance**: **8.69 / 10.0 CGPA**
• **Core CS Coursework Completed & Active**:
  - Data Structures and Algorithms (Mastered in C++)
  - Object-Oriented Programming (OOP)
  - Database Management Systems (DBMS & SQL)
  - Operating Systems & System Programming
  - Computer Networks & Protocols
  - Discrete Mathematics & Theory of Computation

---

### 🛡️ Schooling: Sainik School Kalikiri (SSKAL)
• **Institution**: Sainik School Kalikiri, Andhra Pradesh (Under the Ministry of Defence)
• **Timeline**: 2016 – 2023 (Class 6 through Class 12, CBSE Board)
• **Class XII (2023)**: MBiPC (Mathematics, Biology, Physics and Chemistry), 91.8%
• **Class X (2021)**: 94.6%
• **Foundation**: Seven years of military boarding school education fostering extreme self-discipline, teamwork, and composure under pressure alongside top-tier academic scores.

👉 *Where would you like to explore next?*
1. **Problem Solving**: See how academic CS theory translates to my daily C++ practice.
2. **Flagship Work**: Dive into **StudyLM**, built during my college engineering journey.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CONTACT & RESUME (Direct Links & Access)
      // -----------------------------------------------------------------------
      case 'CONTACT_RESUME': {
        this.sessionContext.lastTopic = 'contact';
        return `I'd love to connect with you! Here is how you can easily reach me and review my credentials:

• **📧 Email**: [23211a0599@gmail.com](mailto:23211a0599@gmail.com) (I check this multiple times daily)
• **💼 LinkedIn**: [linkedin.com/in/golladharmateja](https://www.linkedin.com/in/golladharmateja/) (Feel free to connect or send a message)
• **💻 GitHub**: [github.com/Dharmateja249](https://github.com/Dharmateja249) (Explore all 6 repositories, commits, and daily C++ DSA solutions)
• **📄 Complete Resume**: You can view and download my official PDF resume directly using the **"Download Resume"** button in the header at the top of this page!
• **📍 Location**: Hyderabad, Telangana, India (Fully open to relocate anywhere or work remotely).

👉 *What would you like to check out while you're here?*
1. **Flagship Work**: Inspect the code and architecture of **StudyLM**.
2. **Career opportunities**: Review my role preferences and timeline.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CERTIFICATIONS & CREDENTIALS (DevOps & NPTEL Elite)
      // -----------------------------------------------------------------------
      case 'CERTIFICATIONS_AND_CREDENTIALS': {
        this.sessionContext.lastTopic = 'certifications';
        return `I hold technical and national academic certifications across **AWS Cloud**, **DevOps Engineering**, **NPTEL (IIT Madras & IIT Roorkee)**, and **Leadership**:

• **AWS Certified Cloud Practitioner** — Amazon Web Services, issued December 19, 2026 and valid through December 19, 2029. Covers foundational cloud concepts, core AWS services, security and pricing. [Verify on Credly](https://www.credly.com/badges/a64d935d-5501-4903-9353-da8e90982830/public_url).

### 🛠️ Technical & DevOps Engineering
1. **AI - DevOps Engineer Certificate Programme**
   • *Issuer*: **Reliance Foundation Skilling Academy** (Sep 2026) • *Credential ID*: \`RFSA000629610\`
   • *Scope*: AI-integrated DevOps methodologies, continuous integration & continuous deployment (CI/CD) pipelines, cloud automation, containerization, and modern release engineering.
2. **AI - DevOps Engineer Foundation Course**
   • *Issuer*: **Reliance Foundation Skilling Academy** (Sep 2026) • *Credential ID*: \`RFSA000629590\`
   • *Scope*: Foundational DevOps practices, distributed version control workflows, automated build scripts, Linux systems, and AI developer tooling.

---

### 🏅 NPTEL Online Certifications (Ministry of Education & IITs)
3. **English Language for Competitive Exams — Elite + Gold Medal (90%)**
   • *Administered by*: **IIT Madras** (Jan — Apr 2026, 12-week course) • *Roll No*: \`NPTEL26HS74S356203713\`
   • *Achievement*: Top-tier **Elite + Gold Medalist** with a **90%** consolidated score (perfect 25/25 on assignments).
4. **Developing Soft Skills and Leadership Through Indian Knowledge System — Elite (88%)**
   • *Administered by*: **IIT Roorkee** (Jul — Oct 2026, 12-week course) • *Roll No*: \`NPTEL26HS133S868104940\`
   • *Achievement*: **Elite (88%)** consolidated score (perfect 25/25 assignments, 63/75 proctored exam) among 6,627 registered candidates.
5. **Soft Skills — Elite (70%)**
   • *Administered by*: **IIT Roorkee** (Jul — Oct 2025, 12-week course) • *Roll No*: \`NPTEL25HS159S458212615\`
   • *Achievement*: **Elite (70%)** consolidated score covering interpersonal workplace communication and cross-functional team collaboration.

---

### 🛡️ Defense & Leadership Certifications
6. **NCC Cadet 'A' & 'B' Certificates**
   • *Issuer*: National Cadet Corps & Ministry of Defence (2016–2023, Sainik School Kalikiri).

💡 *Tip: You can inspect and view the official certificate documents directly in the **"Certifications & Achievements"** section on this page!*

👉 *Where would you like to explore next?*
1. **Flagship Work**: See how DevOps and backend architecture power **StudyLM**.
2. **Core Capabilities**: Review my technical stack and C++ problem solving.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: WEAKNESSES (Genuine, Self-Aware & Action-Oriented)
      // -----------------------------------------------------------------------
      case 'WEAKNESSES': {
        this.sessionContext.lastTopic = 'weaknesses';
        return `I believe any engineer who claims they have zero weaknesses is either pretending or hasn't shipped real code yet! Here are three genuine areas I keep on a short leash:

1. **Over-engineering simple projects early on**:
   • *What happens*: When starting a project, my brain naturally wants to plan for a million users right away. If someone asks for a simple utility, I immediately start architecting distributed worker queues and complicated policy checks before version 1 even works.
   • *Why it's a problem*: It can delay getting the first working version into user hands.
   • *How I fix it*: I enforce a strict **"3-Day MVP Rule"**. I build the simplest working prototype in 2 to 3 days using the most straightforward tools possible. Only after real users test it and ask for improvements do I layer on heavier architecture.

2. **Getting distracted by shiny new tools ("Tool Hopping")**:
   • *What happens*: Because I love exploring how software works under the hood, whenever a cool new C++ feature, vector search trick, or web framework drops, I have a strong urge to start tinkering with it right away.
   • *Why it's a problem*: It creates context switching and delays core milestones.
   • *How I fix it*: I follow a strict **"One Deep-Dive Rule"**. I only adopt a new tool if it directly resolves an active performance or scaling bottleneck in my core project.

3. **Hesitation to delegate tasks (early college days)**:
   • *What happens*: Coming from military boarding school self-reliance, during my first college hackathons I tried to write every single module myself so nothing could slip.
   • *Why it's a problem*: It causes burnout, slows down delivery, and leaves teammates feeling sidelined.
   • *How I fix it*: When I built **CollabX**, I deliberately changed my approach. I spent the first two hours designing clean API contracts and database schemas with my team, and then handed full ownership of specific features to teammates. We shipped over 15 modules together—far faster than any solo effort could.

👉 *Where would you like to go from here?*
1. **Flagship Work**: Take a look at **StudyLM** and its multimodal RAG architecture.
2. **Teamwork Story**: Hear how I resolved technical conflict during a hackathon sprint.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: DSA & PROBLEM SOLVING (Pattern-First Thinking in C++)
      // -----------------------------------------------------------------------
      case 'DSA_LEETCODE': {
        this.sessionContext.lastTopic = 'dsa';
        return `I treat Data Structures and Algorithms as a daily craft, with **C++** as my weapon of choice:

• **Pattern-First Thinking Over Memorization**:
  Instead of trying to memorize 500 isolated problems, I focus on mastering core problem-solving templates:
  1. *Two Pointers & Sliding Window*: For contiguous arrays and linear string searches ($O(N)$).
  2. *Monotonic Stacks*: For next-greater-element and histogram optimization ($O(N)$).
  3. *Binary Search Variations*: Searching rotated arrays and finding boundary conditions ($O(\\log N)$).
  4. *Graph BFS/DFS & Topo Sort*: Cycle detection and dependency resolution.
  5. *Dynamic Programming*: Breaking complex decisions into memoized subproblems.
  Once you master the pattern, you can solve any unseen interview variation with confidence!

• **Why C++?**:
  In high-level languages like Python or JavaScript, computer memory and pointers are hidden behind garbage collectors. In C++, you have to understand how memory works, how arrays sit in CPU cache, and how references function. That low-level understanding makes me write faster, cleaner code in every other language too.

• **LeetCode Practice**:
  I actively solve, optimize, and document problems on my coding profile [LeetCode](https://leetcode.com/u/Teja249/).

• **Academic Theory**:
  At BVRIT Narsapur, I maintain an **8.69 GPA** with top grades in core theoretical computer science: Data Structures, Analysis of Algorithms, and OOP.

👉 *Where should we head next?*
1. **Systems Thinking**: Hear why C++ fundamentals improve my high-level web code.
2. **Flagship Work**: Dive into **StudyLM** to see applied algorithms in action.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: INTERNSHIP DETAILS & PRIORITIES
      // -----------------------------------------------------------------------
      case 'INTERNSHIP_DETAILS': {
        this.sessionContext.lastTopic = 'internship';
        return `Yes! I am actively preparing and seeking entry-level roles and internships, with expected graduation in 2027:

• **Target Role & Technical Priorities**:
  1. **Primary Focus — Applied AI / GenAI Engineer**: Production RAG, intelligent agents, deterministic guardrails, and retrieval pipelines (like StudyLM and Revora).
  2. **Secondary Focus — Full-Stack Software Engineer**: Next.js 16/React 19 frontends, FastAPI/Express backends, and databases.
  3. **Tertiary Focus — Backend & Systems Engineer**: High-throughput microservices, C++ systems, and distributed queues.
  • **Environment**: Open and flexible to any high-growth engineering team with strong technical mentorship and challenging problems to solve.

• **Location Flexibility**:
  Fully open to **In-Person**, **Hybrid**, or **Remote** roles. I am 100% willing to relocate anywhere for the right team!

• **Let's Connect**:
  Reach out directly at [23211a0599@gmail.com](mailto:23211a0599@gmail.com) or connect on [LinkedIn](https://www.linkedin.com/in/golladharmateja/).

👉 *What would you like to explore next?*
1. **Flagship Work**: Check out the architecture of **StudyLM**.
2. **Why Hire Me?**: Review my 4 core strengths and engineering mindset.`;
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
        return `Across my GitHub profile (**@Dharmateja249**), I've built 6 featured engineering systems that solve real-world problems:

1. 🌟 **StudyLM (Flagship Project)** (FastAPI, Next.js 15, Qdrant):
   • A citation-grounded study assistant that answers questions from textbooks and highlights the exact sentence in bright yellow inside a custom PDF viewer. Built with background worker queues and dual-collection blue/green swap to smoothly handle 500+ page books.

2. **Revora** (FastAPI, Razorpay API):
   • An AI revenue recovery agent that safely retries failed payments using smart timing while strictly enforcing banking compliance rules so customers are never double-charged.

3. **CollabX** (React, Express, Socket.io, MongoDB):
   • A team-matching platform for hackathons that pairs students using compatibility algorithms and provides live chat and a shared Kanban board.

4. **Student Mental Health Prediction** (Python, Scikit-learn, SHAP):
   • A machine learning system that spots depression risk in college students and uses SHAP explainability to highlight lifestyle factors like sleep loss.

5. **LibrisAI** (Next.js 16, React 19, Clerk):
   • A conversational reading companion where you can upload digital books and discuss themes and characters through natural voice and text.

6. **QuoteGen** (Node.js, Express, MongoDB, JWT):
   • A clean REST API that generates quotes using AI, featuring JWT authentication and token-bucket rate limiting to stop web scraping.

👉 *Which project should we inspect deeper?*
1. **StudyLM**: See the citation highlighter and async scaling queue.
2. **Revora**: See the deterministic financial safety state machine.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: COMPOUND: IDEOLOGY & SAINIK SCHOOL
      // -----------------------------------------------------------------------
      case 'IDEOLOGY_AND_SAINIK':
      case 'IDEOLOGY_PHILOSOPHY': {
        this.sessionContext.lastTopic = 'sainik_ideology';
        return `My engineering philosophy is built on three practical principles born from my 7 years at **Sainik School Kalikiri**:

1. **Discipline over motivation**:
   • Motivation is what gets you excited on Sunday night. But discipline is what sits with you at 3 AM when you are tracking down a difficult bug or memory leak in C++. Sainik School taught me that showing up consistently every single day beats sporadic bursts of energy every time.

2. **The "Anti-Toy" standard**:
   • Anyone can write three lines of Python to call an AI model and call it an "AI startup". But real engineering begins when things fail: proper user authentication, persistent databases, rate limiting, and defensive error boundaries. If your gear failed during a military exercise, there were real consequences; I hold my code to that same zero-excuses standard.

3. **Deterministic code must hold the steering wheel**:
   • AI models are creative and great for natural language, but they are probabilistic (they can make mistakes). For critical things like payments, banking, or medical advice, AI should only make suggestions. Strict, rule-based code must always make the final decision.

👉 *Where would you like to explore next?*
1. **Personal Journey**: Hear about the daily military routine that built this mindset.
2. **Flagship Work**: See how these principles formed **StudyLM**.`;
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
        return `One of the most challenging engineering bottlenecks I tackled was in **StudyLM**:

• **The Problem**:
  During testing, I tried uploading a dense 400-page computer science textbook PDF. Almost immediately, the server ran out of memory. Background workers locked up, and vector indexing in Qdrant froze halfway through, making the server unresponsive to other users.

• **The Investigation**:
  Synchronously extracting text, chunking sentences, and generating vector embeddings for hundreds of pages at once was exhausting RAM and creating unhandled race conditions with user search requests.

• **The Solution**:
  1. **Background Queue Pipeline**: Redesigned ingestion into an asynchronous PostgreSQL worker queue with automatic retry backoffs, slicing books into small batches processed in the background.
  2. **Zero-Downtime Blue/Green Swap**: Set up dual collections in Qdrant. While the new textbook indexed in the background collection, users continued searching the active collection. Once complete, pointers swapped instantly.

• **The Result**:
  StudyLM now smoothly ingests 500+ page documents with sub-second search times and zero server crashes!

👉 *What would you like to explore next?*
1. **Flagship Work**: See the visual yellow highlighter in **StudyLM**.
2. **Mistake Story**: Hear about a failure in Revora and how it was fixed.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: FAILURE & MISTAKES
      // -----------------------------------------------------------------------
      case 'FAILURE_AND_MISTAKES': {
        this.sessionContext.lastTopic = 'failure';
        return `In military school, if you trip on the obstacle course or drop your gear during drill, you don't make excuses—you stand back up, figure out why your footing slipped, and train harder.

In software engineering, I treat mistakes as valuable telemetry pointing to where a system needs hardening:

• **A Real Mistake I Made in Revora**:
  Early on, I gave an AI model too much freedom to propose payment retries for failed card charges. During testing, the model hallucinated and suggested retrying a failed card 5 times in 10 minutes with a 30% discount! In real life, retrying a card 5 times that fast violates Reserve Bank of India (RBI) velocity cooling rules and gets a merchant's payment gateway account suspended immediately.

• **How I Fixed It**:
  That failure catalyzed my biggest architectural rule: *"The AI Recommends ➔ The Policy Layer Governs ➔ Approved Actions Execute."* I built a deterministic **PolicyValidator** state machine. Now, the AI can only suggest friendly timing, but strict rule-based code validates cooldown timers and transaction limits before any payment API can be called.

• **My Takeaway**:
  Never let an AI hold unchecked authority in financial or mission-critical workflows. When a bug happens, write a regression test, put clear guardrails in place, and ship the fix.

👉 *Where should we head next?*
1. **Flagship Work**: Dive into **StudyLM**.
2. **Composure**: Hear how military school built my calmness under pressure.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: TEAMWORK, CONFLICT & COLLABORATION
      // -----------------------------------------------------------------------
      case 'TEAMWORK_AND_CONFLICT': {
        this.sessionContext.lastTopic = 'teamwork';
        return `Having lived in a dormitory with 100 cadets for seven years at Sainik School, I am very comfortable working with people of all personalities and backgrounds.

When disagreements happen on an engineering team, here is my playbook:
• **Drop the ego**: Disagreements shouldn't be about who talks louder, who is older, or who has more seniority. The only question that matters is: *What provides the best experience for the user and keeps the code maintainable?*
• **Let data make the decision (CollabX Story)**:
  During a 24-hour hackathon, two teammates were locked in an intense debate about real-time chat. One teammate wanted raw WebSockets with a custom binary protocol; the other wanted basic HTTP long-polling. 
  Instead of letting the team argue for hours, I built a quick 30-minute benchmark testing both under throttled mobile network conditions. Socket.io clearly showed the best balance of automatic reconnection fallback and room management without tons of extra maintenance. We looked at the numbers together, agreed, and got back to shipping.

👉 *What would you like to explore next?*
1. **Weaknesses**: Hear how CollabX cured my hesitation to delegate.
2. **Flagship Work**: Inspect **StudyLM**.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: PRESSURE & DEADLINES
      // -----------------------------------------------------------------------
      case 'PRESSURE_AND_DEADLINES': {
        this.sessionContext.lastTopic = 'pressure';
        return `Tight deadlines and high-pressure situations are where my military boarding school background really pays off:

1. **Rule #1: Never panic**:
   • Rushing around in a panic only produces buggy code and missed details. Taking a breath and assessing the situation calmly saves hours of rework.
2. **Ruthless prioritization (The Core Path)**:
   • When the clock is ticking, you can't build twenty features. I identify the one or two core user flows that *must* work flawlessly and protect them at all costs.
3. **Clean interfaces before code**:
   • Even in a rush, spending 15 minutes locking down clear API contracts and data models prevents teammates from stepping on each other's toes.
4. **Deep work sprints**:
   • I turn off notifications, work in focused 90-minute blocks, test each piece as I build it, and commit clean code.

👉 *Where should we head next?*
1. **Personal Journey**: Hear about the daily military routine that built this composure.
2. **Flagship Work**: See **StudyLM** in action.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: C++ & SYSTEMS ENGINEERING
      // -----------------------------------------------------------------------
      case 'CPP_AND_SYSTEMS': {
        this.sessionContext.lastTopic = 'cpp_systems';
        return `People often ask me: *"Why do you spend so much time writing C++ when modern web startups build everything in Python and TypeScript?"*

Here is why:
1. **Understanding what the computer is actually doing**:
   • In C++, there is no magic. You can't ignore stack vs heap memory, pointers, or cache locality. Understanding how data physically lives in computer memory gives you a deep, low-level intuition for performance.
2. **It makes you a better programmer in every other language**:
   • Once you understand memory management and data layouts in C++, you automatically write better Python, Go, and JavaScript. You avoid copying large objects unnecessarily, you choose more efficient data structures, and you know how to write fast backend APIs.
3. **The joy of high performance**:
   • C++ runs directly on the machine with zero garbage collection pauses. When you write an algorithm in C++ that executes in sub-millisecond time, it feels like building a finely tuned sports car engine!
4. **LeetCode in C++**:
   • I solve all my coding interview problems in C++ on my coding profile ([LeetCode](https://leetcode.com/u/Teja249/)).

👉 *What would you like to explore next?*
1. **DSA Patterns**: See the pattern-first templates I focus on.
2. **Flagship Work**: Dive into **StudyLM**.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CAREER GOALS & AMBITIONS
      // -----------------------------------------------------------------------
      case 'CAREER_GOALS': {
        this.sessionContext.lastTopic = 'career_goals';
        return `Here is where I'm headed and what drives me:

• **Immediate Goal (entry-level roles and internships)**:
  Secure an intensive **Software Development Engineer (SDE) Internship** where I can contribute to mission-critical backend systems, high-scale APIs, or production AI infrastructure alongside experienced engineering mentors.
• **Next 3 to 5 Years**:
  Grow into a high-ownership Software Engineer leading end-to-end service architectures, driving API scaling, and maintaining high engineering standards with clean code and reliable tests.
• **Long-Term Vision**:
  Evolve into a **Principal / Systems Architect**, designing foundational distributed infrastructure that reliably powers millions of daily user requests with high speed and zero downtime.

👉 *What would you like to explore next?*
1. **Career opportunities**: Review my role preferences and availability.
2. **Flagship Work**: Explore **StudyLM**.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: HOBBIES & OFF-DUTY LIFE
      // -----------------------------------------------------------------------
      case 'OFF_DUTY_HOBBIES': {
        this.sessionContext.lastTopic = 'hobbies';
        return `Outside of writing code and building projects, here is how I spend my time:

• **Long-Distance Running & Fitness**:
  Running is my favorite mental reset. Coming from military school cross-country runs, going for a 5K or 10K run clears away screen fatigue, builds stamina, and keeps my mind sharp.
• **Tactical Chess**:
  I love playing chess because it trains you to evaluate trade-offs, look for hidden threats, and think two or three moves ahead—just like designing software architectures!
• **Reading Engineering Outage Post-Mortems**:
  I genuinely enjoy reading detailed post-mortems from companies like Cloudflare, AWS, and Stripe to understand how large-scale distributed systems break and how engineers fixed them.
• **Community Service (NSS Volunteer)**:
  I actively volunteer with the **National Service Scheme (NSS)** at BVRIT, helping organize blood donation drives and digital literacy workshops for local communities.

👉 *Where should we head next?*
1. **Personal Journey**: Hear about my 7 years at Sainik School Kalikiri.
2. **Flagship Work**: Take a look at **StudyLM**.`;
      }

      // -----------------------------------------------------------------------
      // DIMENSION: CONTEXTUAL FOLLOW-UP
      // -----------------------------------------------------------------------
      case 'CONTEXTUAL_FOLLOWUP': {
        const lastTopic = this.sessionContext.lastTopic;
        if (lastTopic === 'sainik_school' || lastTopic === 'sainik_ideology') {
          return `To add a bit more on my time at **Sainik School Kalikiri**: what made the biggest difference was how it stripped away procrastination. When your entire day from 5:30 AM to 10:00 PM is budgeted down to 15-minute blocks for seven years, you develop an internal clock. That stamina is what allows me to dive into an ambiguous coding problem or a legacy codebase without getting distracted or fatigued.

👉 *Would you like to see how I applied this discipline to **StudyLM**, or look into my daily **C++ problem-solving patterns**?*`;
        }
        if (lastTopic === 'weaknesses') {
          return `Expanding on that: the key to managing weaknesses is treating them like system bugs. You don't ignore them or make excuses; you put simple constraints in place. For instance, with over-engineering, if I can't build and test a basic prototype in 3 days, I force myself to strip away features until it fits the time limit.

👉 *Would you like to hear about my **flagship project StudyLM**, or explore my **availability for entry-level roles and internships**?*`;
        }
        if (lastTopic === 'revora') {
          return `To add more context on **Revora**: what surprised other engineers was that my deterministic safety checks had more code than the AI prompt layer itself. But that's the whole point—the AI is great at drafting polite reminder messages, while deterministic code is great at saying: "No, this exceeds the RBI velocity limit."

👉 *Would you like to compare Revora with **StudyLM (flagship)**, or hear about my **Sainik School background**?*`;
        }
        if (lastTopic === 'studylm') {
          return `More on **StudyLM**: another neat architectural part was the coordinate mapping. Extracting text bounding boxes from PDF.js and calculating exact coordinates on dynamic zoom levels required careful math in TypeScript so the yellow highlight snaps directly over the exact words being cited.

👉 *Would you like to see the **scaling worker queues** in StudyLM, or check out my **strengths & value proposition**?*`;
        }
        return `Happy to share more! Is there a particular project architecture, technical decision, or life story you'd like to explore next?

👉 *Try asking about **StudyLM (flagship)** or my **7 years at Sainik School Kalikiri**!*`;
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

        return `That's a thoughtful question! I don't have that specific detail in my notes right now, but I'd love to chat about it. Feel free to shoot me an email at [23211a0599@gmail.com](mailto:23211a0599@gmail.com) or connect on [LinkedIn](https://www.linkedin.com/in/golladharmateja/)!`;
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
    return `**Revora** is a project about what to do after a payment fails. It retrieves payment context and similar past cases so the LLM can recommend a recovery action, such as a retry or a payment reminder. The model stops at the recommendation.

A deterministic policy validator then checks whether the recommendation can proceed, including the retry budget and cooldown. An approved action can reach the Razorpay integration. Idempotency controls are designed to prevent a repeated request from executing the same action twice.

The portfolio documents the implementation and automated tests. It does not establish that Revora processed live payments. [Revora source](https://github.com/Dharmateja249/Revora).`;
  }

  answerSpecificQuestion(query) {
    const q = query.toLowerCase();
    const previousProject = this.sessionContext.focusedProject;
    this.sessionContext.focusedProject = null;
    const [college, school] = this.resumeData.education || [];
    if (college && /\b(?:cgpa|gpa)\b/.test(q) && !/\b(?:project|prediction|model)\b/.test(q)) {
      return `My current **${college.gpa}** at ${college.institution}.`;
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
        return `My projects prepared me for backend engineering by giving me practice with three parts of the job: designing APIs, handling failures, and enforcing rules around sensitive operations.

**StudyLM — Background processing and recovery.** Document ingestion can take longer than a normal API request. StudyLM uses a FastAPI backend and a PostgreSQL-backed worker queue to move ingestion out of the request path. The queue persists jobs and retries failed work with backoff, so a transient failure does not require the user to start over. It gave me experience thinking through what happens to work in progress when a service fails. [StudyLM source](${study.github})

**Revora — Validation and safe retries.** In a payment workflow, the same action may be attempted again after a timeout. Revora uses idempotency controls to prevent duplicate execution and a policy validator to decide whether an action can proceed. The AI recommends an action, while code enforces the rules before the gateway is called. This taught me to make critical rules explicit and test failure paths alongside successful ones. [Revora source](${revora.github})

**QuoteGen — API contracts and access control.** I built Express REST endpoints with JWT authentication, MongoDB persistence, and rate-limiting middleware. That gave me practice defining what a request can do, separating access checks from application logic, and limiting repeated requests before they overload the service. [QuoteGen source](${quotes.github})

In an entry-level backend role, I can bring that same approach to a new endpoint or workflow: define the data and API contract, decide what can fail or be retried, and write tests for those cases before shipping.`;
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
    if (names(project) === 'revora' && /\b(?:live|production|real money|real payments|customers|workflow|how|explain)\b/.test(q)) {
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

    const terms = this.searchTerms(q.replace(names(project), ''));
    const highlights = (project.highlights || []).map(text => ({ text, score: this.searchTerms(text).filter(token => terms.includes(token)).length }));
    const relevant = highlights.sort((a, b) => b.score - a.score)[0];
    return `**${project.title}**: ${relevant?.score ? relevant.text : project.description} ${source}.`;
  }

  async askGemini(message) {
    const configuredEndpoint = document.querySelector('meta[name="teja-chat-endpoint"]')?.content.trim();
    const isPages = window.location.hostname.endsWith('.github.io');
    const endpoint = isPages ? configuredEndpoint : (/^https?:$/.test(window.location.protocol) ? '/api/chat' : '');
    if (!endpoint || message.length > 1000) return null;

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: this.sessionContext.dialogueHistory.slice(-4) }),
        signal: AbortSignal.timeout(14500)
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

  quickPromptAnswer(question) {
    const prompts = {
      'How does StudyLM verify citations?': 'StudyLM asks the model to return sentence IDs. The backend checks those IDs against retrieved passages and looks up the source coordinates so you can see the exact sentence highlighted in the document. The grounding tests also cover invented citation markers and unsupported questions. [Read the grounding tests](https://github.com/Dharmateja249/StudyLM-Citation-Grounded-RAG-Study-Assistant/blob/main/backend/tests/test_grounding.py).',
      'What happens if Revora receives the same payment twice?': 'Revora checks whether the recovery action already has an execution record. If one worker has reserved it, the second request gets the in-progress status without another gateway call. A replay of a completed attempt reuses its result. The [concurrency test](https://github.com/Dharmateja249/Revora/blob/main/backend/tests/test_execution_idempotency.py#L141-L220) checks this with a mock gateway.',
      'Where can I see your C++ code?': 'My [C++ practice repository](https://github.com/Dharmateja249/DSA_NEETCODE250) has my data structures and algorithms solutions. Try [Group Anagrams](https://github.com/Dharmateja249/DSA_NEETCODE250/blob/main/Data%20Structures%20%26%20Algorithms/anagram-groups/submission-0.cpp) to see how I use sorted strings as hash keys.',
      'When are you available to start?': 'I’m open to software engineering and GenAI internships and entry-level roles. I expect to graduate in 2027. My exact start date depends on the role and academic schedule. [Contact me](https://www.linkedin.com/in/golladharmateja/) to discuss your timeline.'
    };
    return Object.hasOwn(prompts, question) ? prompts[question] : null;
  }

  async askQuestion(query) {
    if (!query || !query.trim()) return '';

    const cleanQuery = query.trim().replace(/^an you\b/i, 'Can you');
    const history = this.sessionContext.dialogueHistory;
    const previousQuestion = history.findLast(turn => turn.role === 'user')?.text || '';
    const followUp = Boolean(previousQuestion) && /^(?:and|what about|how about|tell me more|(?:can|could|would) you (?:give|share|show|elaborate)|go deeper|give me|share an? example|(?:a |an )?(?:concrete |specific )?example)\b/i.test(cleanQuery);
    const intent = this.classifyIntent(cleanQuery);
    const quickAnswer = this.quickPromptAnswer(cleanQuery);
    const specific = quickAnswer || this.schoolWorkAnswer(cleanQuery, previousQuestion, followUp) || this.answerSpecificQuestion(cleanQuery);
    const asksForDepth = /\b(?:compare|trade.?offs?|why|how|explain|relate|apply|design decision|tell me|walk me|describe|what did you learn)\b/i.test(cleanQuery) || followUp;
    const factualIntent = ['CONTACT_RESUME', 'CERTIFICATIONS_AND_CREDENTIALS'].includes(intent.type);
    const knownFact = /\b(?:cgpa|gpa|class xii|class x|mbipc|cloud practitioner|aws badge)\b/i.test(cleanQuery);
    const directFact = !asksForDepth && (factualIntent || knownFact);
    const blocked = this.isOutOfDomain(cleanQuery) && !specific && !followUp && intent.type === 'KNOWLEDGE_RETRIEVAL';
    const modelAnswer = !quickAnswer && !blocked && !directFact && (asksForDepth || !specific)
      ? await this.askGemini(cleanQuery)
      : null;
    if (specific) this.sessionContext.lastTopic = null;

    let response = modelAnswer || specific;
    if (!response) {
      const chunks = intent.type === 'KNOWLEDGE_RETRIEVAL' ? this.retrieveRelevantContext(cleanQuery) : [];
      if (!followUp && this.isOutOfDomain(cleanQuery) && !chunks.length && intent.type === 'KNOWLEDGE_RETRIEVAL') {
        response = 'I can answer questions about Dharmateja’s projects, education, skills and credentials.';
      } else {
        response = this.synthesizeConversationalAnswer(intent, cleanQuery, chunks);
      }
    }

    // Record in dialogue history
    this.sessionContext.dialogueHistory.push({ role: 'user', text: cleanQuery });
    this.sessionContext.dialogueHistory.push({ role: 'bot', text: response });

    return response;
  }
}

// Global instance
window.PortfolioRAG = new PortfolioRAGEngine(
  window.RESUME_DATA || (typeof RESUME_DATA !== 'undefined' ? RESUME_DATA : null),
  window.GITHUB_KNOWLEDGE || (typeof GITHUB_KNOWLEDGE !== 'undefined' ? GITHUB_KNOWLEDGE : null),
  window.TEJA_PERSONA || (typeof TEJA_PERSONA !== 'undefined' ? TEJA_PERSONA : null)
);
