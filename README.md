# Dharmateja Golla — Executive Engineering Portfolio & AI Twin

> **Computer Science Undergraduate @ BVRIT Narsapur (Class of 2027) • Ex-Sainik School Cadet (7 Years)**  
> *Systems Programming (C++) • Applied AI & Citations (StudyLM) • Deterministic Financial Safety (Revora)*

[![Live Portfolio](https://img.shields.io/badge/Live_Portfolio-Online-gold?style=for-the-badge&logo=google-chrome)](https://dharmateja249.github.io)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-blue?style=for-the-badge&logo=linkedin)](https://www.linkedin.com/in/golladharmateja/)
[![GitHub](https://img.shields.io/badge/GitHub-Dharmateja249-181717?style=for-the-badge&logo=github)](https://github.com/dharmateja249)

---

## 🏛️ Overview

A modern, high-performance executive portfolio engineered with a matte dark-charcoal & amber-gold aesthetic, featuring a **Conversational AI Twin with a local fallback** with offline RAG retrieval, multi-turn dialogue memory, project spotlight inspection, and verified credentials.

### Key Architectural Highlights
- **Offline AI Twin with optional Gemini**: Built-in conversational RAG engine (`rag-engine.js`) that operates completely in-browser without requiring backend servers. Ingests structured resume schemas, cognitive personas, and live DOM nodes.
- **Serverless Gemini endpoint** (`api/chat.js`): Optional Vercel Function for open-ended questions. Short portfolio facts and failed model requests use the local engine.
- **Executive UI/UX**: Keyboard Command Palette (`Ctrl+K` / `⌘K`), Center-Stage Project Spotlight Modal with live architecture flows, credential viewer, and responsive 4-tier cards.
- **Certified Credentials**: Reliance Foundation AI-DevOps Engineer & Foundation certificates, along with NPTEL Elite certifications from IIT Madras and IIT Roorkee.

---

## 🛠️ Tech Stack & Systems

| Layer | Technologies |
|---|---|
| **Core Languages** | C++ (OOP, Pointers, Memory Management), Python, JavaScript (ES6+), SQL, HTML5/CSS3 |
| **Applied AI & ML** | Multimodal RAG, Qdrant Vector Search, PDF.js Coordinate Highlighting, Random Forest, SHAP |
| **Systems & Architecture** | Low-Level Systems, Linux, Git, Docker, CI/CD Automation, REST APIs, JWT Auth |
| **Frontend Engineering** | Vanilla Modern JavaScript, CSS Grid/Flexbox, Custom Canvas, Behance Dark Luxury Theme |

---

## 🚀 Key Projects

1. **[StudyLM](#)**: Multimodal citation-grounded study companion that highlights exact source coordinates on PDFs with zero hallucination. 450+ unit tests.
2. **[Revora](#)**: Policy-gated autonomous payment recovery system with deterministic financial safety rules and 898 Pytest tests.
3. **[CollabX](#)**: Real-time hackathon team recruitment platform with live matchmaking and Socket.io messaging.
4. **[Mental Health Risk Classifier](#)**: Machine learning predictive model with SMOTE class balancing and SHAP explainability.
5. **[LibrisAI](#)**: AI-driven conversational book companion with voice and text synthesis.
6. **[QuoteGen](#)**: High-throughput quote generation microservice with JWT auth and rate-limiting middleware.

---

## 🌐 Deploying & Hosting

### Option 1: GitHub Pages (100% Free & Fast)
1. Push this repository to GitHub under the name `Dharmateja249.github.io` (or `portfolio`).
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**:
   - Branch: `main`
   - Folder: `/ (root)`
4. Click **Save**. Your site will be live at:
   `https://dharmateja249.github.io`

### Connect Gemini on Vercel

1. Push this version of the repository to GitHub. In Vercel, choose **Add New → Project** and import `Dharmateja249/Dharmateja249-portfolio`. If it is already imported, open that project. Use the repository root and the **Other** framework preset.
2. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/apikey). In Vercel, open **Project → Settings → Environment Variables** and add `GEMINI_API_KEY` as a secret for **Production**. Add it to **Preview** as well if you want to test preview deployments. Keep the key out of `index.html`, Git and chat messages.
3. Deploy or redeploy the project after adding the key. Try an open-ended question on the Vercel URL, such as “How does StudyLM combine keyword and vector search?” The frontend uses its same-origin `/api/chat` by default. The default model is `gemini-3.5-flash-lite`; you can override it with the server-side `GEMINI_MODEL` variable.
4. To enable Gemini on the existing **GitHub Pages** site, set `TEJA_SITE_ORIGIN` in Vercel to `https://dharmateja249.github.io` (omit the repository path) and redeploy Vercel. Set the `teja-chat-endpoint` meta tag in `index.html` to `https://dharmateja-portfolio-sigma.vercel.app/api/chat`, then push that change to the GitHub Pages branch. You can leave the tag empty if you only want Gemini on Vercel.

Teja falls back to local answers when there is no configured endpoint, the request times out, or Gemini returns an error. The function has a per-instance rate limit, which resets across instances. Configure the Gemini project quota and, if available, a Vercel Firewall rate limit for `/api/chat` for deployment-wide protection.

---

## 📬 Contact & Connect

- **Email**: [23211a0599@gmail.com](mailto:23211a0599@gmail.com)
- **LinkedIn**: [linkedin.com/in/golladharmateja](https://www.linkedin.com/in/golladharmateja/)
- **GitHub**: [github.com/dharmateja249](https://github.com/dharmateja249)
