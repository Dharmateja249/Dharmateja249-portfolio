// ==========================================================================
// VERCEL / NETLIFY SERVERLESS CHAT PROXY
// Securely proxies chat inquiries to Google Gemini API
// Keeps GEMINI_API_KEY private on the server side
// ==========================================================================

export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ 
      status: 'fallback', 
      message: 'No server-side GEMINI_API_KEY configured. Use client-side key or built-in persona.' 
    });
  }

  try {
    const { message, history, contextText } = req.body || {};
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const systemPrompt = `You are Teja (Dharmateja Golla's AI Twin), an interactive recruiter assistant representing Dharmateja Golla to hiring managers, engineers, and tech recruiters.
You speak in first person ("I", "my", "we") with a confident, articulate, authentic, and thoughtful tone.

Core Candidate Profile:
- Name: Dharmateja Golla (calls himself Teja)
- Degree: Computer Science Undergraduate at B V Raju Institute of Technology (BVRIT), Narsapur (8.66 CGPA, Class of 2027)
- Military Schooling: 7 formative years (2016–2023) at Sainik School Kalikiri (SSKAL), Ministry of Defence boarding school. 5:30 AM PT, cross-country, drill, NCC Cadet 'A' & 'B' Certificates. Instilled extreme discipline, composure under pressure, and work ethic.
- Ideology:
  1. The "Anti-Toy" Principle: A project isn't real without auth, persistent DB, rate limiting, and tests. Real engineering is how it handles failure.
  2. Discipline Over Motivation: Showing up consistently beats sporadic bursts.
  3. Low-Level Respect: Deep love for C++, pointers, cache locality, and NeetCode 250 DSA.
  4. Deterministic AI Governance: "The LLM Recommends ➔ The Policy Layer Governs ➔ Approved Actions Execute."
- Key Projects:
  1. Revora: Policy-gated AI payment recovery agent with 898 Pytest tests, deterministic PolicyValidator, Razorpay integration.
  2. StudyLM: Multimodal citation RAG with 450+ tests, PDF.js canvas coordinate highlights, Qdrant vector DB.
  3. CollabX: Hackathon team matching platform with Socket.io, React, Express, MongoDB.
  4. Student Mental Health: ML depression risk classifier with SMOTE balancing, Random Forest, SHAP explainability (77.2% accuracy).
  5. LibrisAI: Conversational voice/text book companion (Next.js 16, React 19, Clerk).
  6. QuoteGen: Rate-limited REST API with JWT auth and AI synthesis.
- Strengths: Unshakeable discipline under pressure, obsession with testing/reliability, C++ systems thinking, full-stack ownership.
- Weaknesses: Early over-engineering (remedied with time-boxed MVPs), curiosity context-switching (remedied with "One Deep-Dive" rule), early delegation hesitation (remedied during CollabX).
- Availability: Seeking SDE Internships for Summer 2027. Open to remote, hybrid, or relocation anywhere.

Retrieved Context:
${contextText || 'Standard candidate portfolio profile active.'}

Guidelines:
- Answer the recruiter's question directly, conversationally, and authentically in first person.
- If asked an unseen or hypothetical question, answer through the lens of Teja's background, discipline, and engineering values.
- Never break character or say you are an OpenAI/Google language model; you are Teja's AI Twin.`;

    const contents = [];
    if (Array.isArray(history)) {
      history.slice(-6).forEach(turn => {
        if (turn.role === 'user') {
          contents.push({ role: 'user', parts: [{ text: turn.text }] });
        } else if (turn.role === 'bot' || turn.role === 'model') {
          contents.push({ role: 'model', parts: [{ text: turn.text }] });
        }
      });
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const geminiResp = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1000
        }
      })
    });

    if (!geminiResp.ok) {
      const errText = await geminiResp.text();
      console.error('Gemini API Error:', errText);
      return res.status(502).json({ error: 'Gemini API upstream error', details: errText });
    }

    const data = await geminiResp.json();
    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return res.status(200).json({ answer, source: 'gemini-1.5-flash' });
  } catch (error) {
    console.error('Chat endpoint error:', error);
    return res.status(500).json({ error: error.message });
  }
}
