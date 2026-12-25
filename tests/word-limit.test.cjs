const {test}=require('node:test');
const assert=require('node:assert/strict');

test('Gemini retries overlong or unfinished replies without truncating them', async t=>{
  const {default:chat}=await import('../api/chat.js');
  const key=process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY='test';
  t.after(()=>{if(key===undefined) delete process.env.GEMINI_API_KEY; else process.env.GEMINI_API_KEY=key});
  const replies=['This exceeds the word limit.', 'Check the passage.', 'A missing ending', 'Too many words again.', 'Read the sentence.'];
  t.mock.method(global,'fetch',async()=>({ok:true,json:async()=>({candidates:[{finishReason:'STOP',content:{parts:[{text:replies.shift()}]}}]})}));
  const req={method:'POST',headers:{'content-type':'application/json'},body:{message:'Explain citations in 3 words.'}};
  const res={status(code){this.code=code;return this},json(body){return body},setHeader(){}};
  assert.equal((await chat(req,res)).answer,'Check the passage.');
  await chat(req,res);
  assert.equal(res.code,502);
  assert.equal((await chat(req,res)).answer,'Read the sentence.');
  assert.equal(replies.length,0);
});
