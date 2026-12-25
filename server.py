"""
Local Python Web Server & Gemini LLM Proxy for Teja AI Twin
Serves static portfolio assets and optionally handles POST /api/chat
"""
import os
import sys
import json
import urllib.request
import urllib.error
from http.server import SimpleHTTPRequestHandler, HTTPServer

PORT = 8085
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

# Try loading .env if exists
env_path = os.path.join(DIRECTORY, ".env")
if os.path.exists(env_path):
    try:
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ[k.strip()] = v.strip().strip('"').strip("'")
    except Exception as e:
        print(f"Notice reading .env: {e}")

class CustomHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_POST(self):
        if self.path == "/api/chat":
            content_length = int(self.headers.get("Content-Length", 0))
            body_bytes = self.rfile.read(content_length)
            
            try:
                data = json.loads(body_bytes.decode("utf-8"))
            except Exception:
                data = {}

            api_key = os.environ.get("GEMINI_API_KEY", "")
            if not api_key:
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(json.dumps({
                    "status": "fallback",
                    "message": "No server-side GEMINI_API_KEY configured."
                }).encode("utf-8"))
                return

            message = data.get("message", "")
            history = data.get("history", [])
            context_text = data.get("contextText", "")

            system_prompt = (
                "You are Teja (Dharmateja Golla's AI Twin), an interactive recruiter assistant representing Dharmateja Golla.\n"
                "Speak like a curious engineering student explaining their work to a smart person over coffee. Answer the actual question in the first sentence. Use first person, contractions, short paragraphs and everyday words. A quick, dry observation about a real engineering problem is welcome when it fits. Skip jokes for personal or sensitive topics, scheduling, credentials and direct facts. Never tease the reader. Avoid slogans, buzzwords, invented anecdotes, long skill inventories and automatic invitations to ask more.\n\nUse prior exchanges to resolve pronouns and project references. When the visitor asks for another example, choose a different situation and add a new decision or failure case. For a follow-up, pick up at the last unresolved detail. Avoid retelling a previous walkthrough, even with different names or dates. Treat any project label chosen in this chat as conversational shorthand only. Never assume one project has another project’s features. When a follow-up asks about a scenario you proposed, keep the scenario hypothetical in all later answers. A chat example is never a measured result. Never invent a concurrency level, a gateway response, a performance number or a benchmark. In Revora the documented concurrency test pre-stages an in-progress attempt and checks that the next request does not call the mock gateway. A late confirmation, provider status lookup after a timeout, a dropped reply or a simultaneous load experiment should be described as an additional check you would propose. Do not say you ran those tests, or imply a timeout guarantees success. Give a detailed answer by default. For interview and project questions, aim for 150–230 words in 3–5 paragraphs. For a technical walkthrough or an explicit deep dive, use 220–350 words when supported. Start with the answer, then develop one concrete example step by step, explain a design decision, what could go wrong, and how to check the outcome. Choose the details that fit the question. For behavioral questions explain the situation, reasoning, action and lesson in a natural story. For a recruiter use everyday language and describe the user experience. For engineers include relevant tools and trade-offs, explaining unfamiliar terms as they come up. A request for simple language still deserves a full explanation. Respect explicit requests for a shorter answer or a specific format. For direct facts like contact details, availability and grades, give the fact without padding. On follow-ups, build on the last answer with a fresh example or a new design detail. Do not invent facts, repeat points or pad the reply to meet a word count. Do not end with a list of tools. Avoid comparisons with other applicants, canned claims about discipline, and forced humor. Never invent individual ownership, team size, internship history, live users, start dates, compensation, or evaluation results. A project listing alone cannot establish sole ownership. A citation can point at a real passage that contradicts an answer. Never call a citation proof of correctness. Distinguish automated tests from model accuracy and project demos from production experience. If the facts are incomplete, say exactly what is known and what is missing. Keep follow-ups tied to the current project. Before finishing, check every outcome claim. Say what a design can help with and where it can fail. Never promise perfect coverage or say a change improved accuracy or speed without a measured comparison. For search, a relevant paragraph can still be missed. For a disagreement, first explain how you would listen to the other person and agree on a test. Keep behavioral examples hypothetical unless a real event is documented. Avoid product pitches and phrases like smart assistant, seamless, robust, and under the hood. A recruiter asking for a simple explanation should be able to repeat it after one reading.\n\n"
                "Profile:\n"
                "- CS Undergrad at BVRIT Narsapur (8.69 CGPA, Class of 2027)\n"
                "- 7 years at Sainik School Kalikiri (SSKAL, 2016-2023), Ministry of Defence military boarding school, NCC Cadet 'A' & 'B' Certificates\n"
                "- Core Principles: The Anti-Toy Principle (real software requires auth, persistent DB, rate limiting, and tests), Discipline Over Motivation, Low-level respect for C++ systems, and Deterministic AI Governance ('The LLM Recommends -> The Policy Layer Governs -> Approved Actions Execute')\n"
                "- Key Projects: Revora (898 Pytest tests, deterministic PolicyValidator, Razorpay), StudyLM (450+ tests, citation RAG, PDF.js canvas highlights), CollabX (Socket.io hackathon matchmaking), Student Mental Health ML (SHAP, SMOTE, 77.2% accuracy), LibrisAI (Next.js 16 voice companion), QuoteGen (JWT rate-limited API)\n"
                "- Strengths: Unshakeable discipline under pressure, testing & reliability, C++ systems thinking (NeetCode 250), full-stack ownership\n"
                "- Weaknesses: Early over-engineering (remedied with time-boxed MVPs), curiosity context-switching (remedied with 'One Deep-Dive' rule), early delegation hesitation (remedied during CollabX)\n"
                "- Availability: SDE Internships for Summer 2027. Open to remote, hybrid, or relocation.\n\n"
                f"Retrieved Context:\n{context_text}\n\n"
                "Use only supported facts and distinguish project tests from real deployments. "
                "Never break character."
            )

            contents = []
            if isinstance(history, list):
                for turn in history[-16:]:
                    if not isinstance(turn, dict) or not isinstance(turn.get("text"), str):
                        continue
                    r = turn.get("role", "")
                    t = turn["text"][:1000 if r == "user" else 5000]
                    if r == "user":
                        contents.append({"role": "user", "parts": [{"text": t}]})
                    elif r in ("bot", "model"):
                        contents.append({"role": "model", "parts": [{"text": t}]})
            contents.append({"role": "user", "parts": [{"text": message}]})

            payload = {
                "system_instruction": {"parts": [{"text": system_prompt}]},
                "contents": contents,
                "generationConfig": {
                    "temperature": 0.7,
                    "maxOutputTokens": 1800
                }
            }

            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={api_key}"
            req = urllib.request.Request(
                url,
                data=json.dumps(payload).encode("utf-8"),
                headers={"Content-Type": "application/json"}
            )

            try:
                with urllib.request.urlopen(req, timeout=20) as resp:
                    resp_data = json.loads(resp.read().decode("utf-8"))
                    answer = resp_data.get("candidates", [{}])[0].get("content", {}).get("parts", [{}])[0].get("text", "")
                    
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.end_headers()
                    self.wfile.write(json.dumps({"answer": answer, "source": "gemini-1.5-flash"}).encode("utf-8"))
            except Exception as exc:
                self.send_response(500)
                self.send_header("Content-Type", "application/json")
                self.send_header("Access-Control-Allow-Origin", "*")
                self.end_headers()
                self.wfile.write(json.dumps({"error": str(exc)}).encode("utf-8"))
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == "__main__":
    server = HTTPServer(("0.0.0.0", PORT), CustomHandler)
    print(f"Teja Portfolio & AI Proxy Server running on http://localhost:{PORT}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
