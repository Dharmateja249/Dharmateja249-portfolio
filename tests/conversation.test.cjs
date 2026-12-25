const assert=require('node:assert/strict');
const {test}=require('node:test');
global.window={location:{hostname:'localhost',protocol:'file:'}};
global.document={querySelector:()=>null};
global.fetch=async()=>({ok:false});
window.RESUME_DATA=require('../resume-data.js');
require('../rag-engine.js');
const engine=window.PortfolioRAG;
const offline=async questions=>{
  engine.resetConversation();
  const results=[];
  for (const [q,expected] of questions) {
    const answer=await engine.askQuestion(q);
    assert.match(answer,expected,q+': '+answer.slice(0,100));
    assert(!results.includes(answer),'Replayed: '+q);
    assert(!/undefined|I can answer questions about|have that detail in my portfolio/.test(answer));
    results.push(answer);
  }
  return results;
};
test('New examples after repeated prompts, even offline',async()=>{
  const a=await offline([
    ['How does StudyLM verify citations?',/StudyLM/],
    ['Give me an example',/StudyLM/],
    ['Tell me more',/StudyLM/],
    ['Can you give me an example?',/StudyLM/]
  ]);
  assert(a.every(answer=>answer.split(/\s+/).length>100));
  assert.equal(a.filter(answer=>/Submit by Friday/.test(answer)).length,1);
  await offline([
    ['How does StudyLM verify citations?',/StudyLM/],
    ['Give me an example',/Friday/],
    ['How does StudyLM verify citations?',/StudyLM/],
    ['Give me an example',/StudyLM/]
  ]);
});
test('Payment timeout and tests use different scenarios',async()=>{
  const a=await offline([
    ['Tell me about Revora',/Revora/],
    ['What if the payment service times out after receiving the request?',/timeout/],
    ['How would you test that?',/mock|simulat/],
    ['What about the tests?',/late|delayed/i]
  ]);
  assert(a.slice(1).every(answer=>answer.includes('Revora') && answer.split(/\s+/).length>100));
});
test('Switch projects, return by order and get the correct source link',async()=>{
  await offline([
    ['Explain StudyLM',/StudyLM/],
    ['Now switch to Revora. How do retries work?',/retry|attempt/i],
    ['What happens if it receives two requests at once?',/Revora/],
    ['Back to the first project. How do students check the source?',/StudyLM/],
    ['Where can I see the code?',/github.com.*StudyLM/i],
    ['What about the second project?',/Revora/],
    ['Where is the repository?',/github.com.*Revora/i]
  ]);
});
test('Evaluation is distinct from tests and from measured outcomes',async()=>{
 await offline([
   ['Why should we hire you for a GenAI role?',/StudyLM/],
   ['How would you measure that?',/first five|top five/],
   ['Could you walk through one specific example?',/temperature|lab manual/],
   ['What would you change if the results were poor?',/ranking|search/i]
 ]);
 await offline([['Tell me about StudyLM',/StudyLM/],['What about the database?',/PostgreSQL/],
 ['What about the tests?',/restart/],['Where can I see the code?',/github.com.*StudyLM/i]]);
});
test('Conversation recall, project alias, reset and bounded context', async()=>{
 const opening='For this interview, call my StudyLM example the blue notebook. How does StudyLM verify citations?';
 await offline([[opening,/StudyLM/],['Explain Revora',/Revora/],['What nickname did I give the first project at the start of this conversation?',/blue notebook/i]]);
 const {thread,dialogueHistory}=engine.sessionContext;
 for(let i=0;i<10;i++)await engine.askQuestion('What is my CGPA?');
 assert.match(await engine.askQuestion('What was my first question?'),/blue notebook/);
 assert.match(await engine.askQuestion('What did I ask you about before this?'),/first question/);
 const sent=thread.modelHistory(dialogueHistory);
 assert(sent.length<=16 && sent[0].text===opening);
 engine.resetConversation();
 assert.equal(engine.sessionContext.focusedProject,null);
 assert.equal(engine.sessionContext.dialogueHistory.length,0);
 assert.doesNotMatch(await engine.askQuestion('What nickname did I give the first project?'),/blue notebook/i);
});
test('Do not reinsert a delayed answer after reset',async()=>{
 const old=engine.askGemini;
 try{
   engine.resetConversation();
   let finish;
   engine.askGemini=()=>new Promise(resolve=>{finish=resolve});
   const pending=engine.askQuestion('Explain StudyLM in depth');
   engine.resetConversation();
   finish('This answer belongs to the old conversation');
   assert.equal(await pending,'');
   assert.equal(engine.sessionContext.dialogueHistory.length,0);
 }finally{engine.askGemini=old}
});
test('Model replies that replay the last walkthrough get a fresh example',async()=>{
 const old=engine.askGemini;
 try{
   engine.resetConversation();
   const first=await engine.askQuestion('Explain StudyLM');
   engine.askGemini=async()=>first;
   const next=await engine.askQuestion('Can you explain why that works in depth?');
   assert.match(next,/StudyLM/);
   assert.notEqual(first,next);
 }finally{engine.askGemini=old}
});

test('Interviewer follow-ups stay with the last behavioral answer',async()=>{
  await offline([
    ['Tell me about yourself',/2027/],
    ['Give me an example',/upload/],
    ['What are your weaknesses?',/overengineer/i],
    ['Could you give me an example?',/prototype|textbook|dashboard/i],
    ['Can you give another example?',/Revora/]
  ]);
});
test('Retain the payment topic across pronouns without claiming live transactions',async()=>{
  await offline([
    ['Explain Revora',/Revora/],
    ['How does idempotency work?',/record|worker/],
    ['And if the gateway times out?',/unknown|timeout/i],
    ['How do you test that?',/mock|simulated/],
    ['Did it process real money?',/simulated|mock/]
  ]);
});
test('Direct facts and subject changes do not reuse an old project',async()=>{
  await offline([
    ['Explain StudyLM',/StudyLM/],
    ['Which tech stack did you use?',/FastAPI/],
    ['What is your CGPA?',/CGPA/],
    ['When are you available to start?',/2027/]
  ]);
  assert.equal(engine.sessionContext.focusedProject,null);
  assert.doesNotMatch(await engine.askQuestion('What about the tests?'),/StudyLM|Revora/);
});
test('No stale replies on switching back, code links stay factual',async()=>{
  await offline([
    ['Explain StudyLM',/StudyLM/],
    ['What about the database?',/PostgreSQL/],
    ['Tell me about Revora',/Revora/],
    ['What about the first project?',/StudyLM/],
    ['What would you test?',/restart/],
    ['Where can I see the code?',/github.com.*StudyLM/i]
  ]);
  const last=engine.sessionContext.dialogueHistory.at(-1).text;
  assert.equal(await engine.askQuestion('Repeat that'),last);
});

test('Project walkthroughs keep their subject when Gemini is unavailable', async () => {
  await offline([
    ['Tell me about CollabX', /CollabX/],
    ['How does matching work?', /60 out/],
    ['How would you test that?', /ranking/],
    ['Explain team chat', /Socket/]
  ]);
  await offline([
    ['Tell me about Student Mental Health Prediction', /SMOTE/],
    ['Give me an example', /leakage/],
    ['How would you test that?', /confusion matrix/],
    ['How does SHAP work?', /waterfall/]
  ]);
  await offline([
    ['Tell me about LibrisAI', /PDF/],
    ['How does voice work?', /speech/],
    ['Give me an example', /Gemini/],
    ['How would you test that?', /microphone/]
  ]);
  await offline([
    ['Tell me about QuoteGen', /Express/],
    ['How does authentication work?', /bcrypt/],
    ['Give me an example', /friends/],
    ['How would you test that?', /accounts/]
  ]);
});

test('Offline recruiter prompts resolve the previous project and vary repeated demos', async () => {
  const answers = await offline([
    ['Tell me about CollabX', /CollabX/],
    ['Which single onboarding experiment would best demonstrate product value to a skeptical judge?', /hackathon/],
    ['How would you demo the previous project to a skeptical recruiter in thirty seconds?', /CollabX/],
    ['How would you demo the project we just discussed to a skeptical recruiter in thirty seconds?', /CollabX/],
    ['Tell me about LibrisAI', /LibrisAI/],
    ['Which single onboarding experiment would best demonstrate product value to a skeptical judge?', /LibrisAI/],
    ['How would you demo the previous project to a skeptical recruiter in thirty seconds?', /CollabX/],
    ['How would you demo the project we just discussed to a skeptical recruiter in thirty seconds?', /CollabX/]
  ]);
  assert(answers.every(answer => answer.split(/\s+/).length > 100));
});

test('Word caps preserve the active project and detailed defaults', async () => {
  const replies = await offline([
    ['Tell me about CollabX', /CollabX/],
    ['Which single onboarding experiment would best demonstrate product value to a skeptical judge? In 40 words.', /CollabX/],
    ['How would you demo the previous project to a skeptical recruiter in thirty seconds? In 40 words.', /CollabX/],
    ['How would you demo the project we just discussed to a skeptical recruiter in thirty seconds? In 40 words.', /CollabX/],
    ['Tell me about LibrisAI', /LibrisAI/],
    ['Which single onboarding experiment would best demonstrate product value to a skeptical judge? In 45 words.', /LibrisAI/],
    ['How would you demo the previous project to a skeptical recruiter in thirty seconds? In 45 words.', /CollabX/],
    ['How would you demo the project we just discussed to a skeptical recruiter in thirty seconds? In 45 words.', /CollabX/],
    ['Tell me more', /CollabX/]
  ]);
  replies.forEach((reply, i) => {
    const words = reply.split(/\s+/).length;
    if ([0, 4, 8].includes(i)) assert(words > 100);
    else assert(words <= (i < 4 ? 40 : 45));
  });
});

test('Gemini receives the resolved project while the original prompt stays intact', async () => {
  await offline([['Tell me about CollabX', /CollabX/], ['Tell me about LibrisAI', /LibrisAI/]]);
  const q = 'How would you describe the previous project to a nontechnical founder? In 25 words.';
  const original = global.fetch;
  const location = window.location;
  try {
    window.location = {hostname:'localhost', protocol:'https:'};
    let sent;
    global.fetch = async (_, options) => {
      sent = JSON.parse(options.body);
      return {ok:true, json:async () => ({answer:'CollabX'})};
    };
    await engine.askGemini(q, engine.sessionContext.thread.resolve(q.toLowerCase()));
    assert.equal(sent.message, q.replace('the previous project', 'CollabX'));
    assert.match(sent.history.at(-1).text, /LibrisAI/);
  } finally {
    global.fetch = original;
    window.location = location;
  }
});

test('Recruiter follow-ups preserve lost replies and distinguish citation checks from support', async () => {
  const replies = await offline([
    ['Why should we hire you for an SDE internship? In 45 words.', /payment/],
    ['What would you check before retrying that payment? In 30 words.', /pending/],
    ['How would you test that? In 30 words.', /drop the reply/],
    ['Why are you interested in GenAI roles? In 45 words.', /StudyLM/],
    ['How would you catch that mistake in StudyLM? In 30 words.', /read that sentence myself/],
    ['Can you give me an example? In 30 words.', /registration closes Friday/]
  ]);
  for (const i of [1,2,4,5]) assert(replies[i].split(/\s+/).length <= 30);
});

test('Citation review accepts conversational first person but rejects automated proof', async t => {
  const q = 'How would you catch that mistake in StudyLM? In 30 words.';
  const good = 'StudyLM checks sentence IDs against retrieved text. I read the passage myself to see whether it supports the claim.';
  const fake = t.mock.method(engine, 'askGemini', async () => good);
  engine.resetConversation();
  assert.equal(await engine.askQuestion(q), good);
  engine.resetConversation();
  fake.mock.mockImplementation(async () => 'StudyLM checks sentence IDs and automatically catches unsupported claims.');
  assert.match(await engine.askQuestion(q), /read that sentence myself/);
});
