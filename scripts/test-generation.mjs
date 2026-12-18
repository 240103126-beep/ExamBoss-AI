import assert from 'node:assert/strict';
import {validResponse} from '../runtime/contract-boundary.mjs';
import {sqliteD1} from '../runtime/sqlite.mjs';
import fs from 'node:fs';
import {postgresD1,migratePostgres} from '../runtime/postgres.mjs';
let DB,pg;if(process.env.GENERATION_DB==='postgres'){const {PGlite}=await import('@electric-sql/pglite');pg=new PGlite();const pool={query:async(sql,args=[])=>{const r=await pg.query(sql,args);return {...r,rowCount:r.affectedRows??r.rows.length}}};await migratePostgres(pool,fs);DB=postgresD1(pool)}else DB=sqliteD1();
const worker=(await import('../dist/server/index.js?generation-regression')).default,env={DB,AI_PROVIDER:'gemini',GEMINI_API_KEY:'synthetic-not-a-key'};
let cookie='',calls=0,mode='invalid',release;
const source='Random access\n\n memory stores data used by running programs. A processor executes instructions. An SSD retains files when power is off. Operating systems manage resources.';
async function call(route,body){const r=await worker.fetch(new Request('https://generation.test/api/'+route,{method:'POST',headers:{Origin:'https://generation.test','Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)}),env);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return {status:r.status,...await r.json()}}
await call('auth/register',{identifier:'generation@example.test',kind:'email',password:crypto.randomUUID()+'-123',adult:true,name:'Generation QA'});
const owner=(await DB.prepare('SELECT id FROM profiles').first()).id,real=globalThis.fetch;
globalThis.fetch=async()=>{calls++;if(mode==='wait')await new Promise(r=>release=r);const quote=mode==='invalid'?'The Moon is made of cheese.':'Random access memory stores data used by running programs.';return Response.json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({questions:Array.from({length:5},(_,i)=>({prompt:'What does RAM store? '+i,options:['Running data','Images only','Nothing','Passwords only'],answer:0,explanation:'RAM holds working data.',type:'choice',sourceQuote:quote}))})}}]})};
const draft={title:'Regression lecture',body:source,count:5,lang:'en'};
try{
assert.equal((await call('decks',draft)).status,502);assert.equal((await DB.prepare("SELECT count(*) AS n FROM ai_requests WHERE status='success'").first()).n,0,'Invalid output cannot consume success allowance');
for(let i=0;i<15;i++)await DB.prepare("INSERT INTO ai_requests(id,owner,kind,created,status) VALUES (?,?,'generate',?,'success')").bind('legacy-'+i,owner,new Date(Date.now()-120000).toISOString()).run();
mode='wait';const pending=call('decks',draft);while(!release)await new Promise(r=>setTimeout(r,5));const before=calls;const duplicate=await call('decks',draft);assert.equal(duplicate.error,'AI_GENERATION_PENDING');assert.equal(calls,before);mode='valid';release();const good=await pending;assert.equal(good.status,200,'Legacy invalid successes do not block real saved lectures');
const saved=await DB.prepare('SELECT questions FROM decks WHERE id=?').bind(good.id).first();for(const q of JSON.parse(saved.questions))assert.equal(source.slice(q.source.start,q.source.end),q.source.quote);
const groundedRun=await call('start',{deck:good.id,mode:'battle',count:5,lang:'en'});const groundedAnswer=await call('answer',{run:groundedRun.id,index:0,answer:0});const {status:answerStatus,...answerBody}=groundedAnswer;assert.equal(answerStatus,200);assert.equal(validResponse('/api/answer','POST',200,answerBody),true,'Generated lecture feedback with a source quote must satisfy the response contract');
const again=await call('decks',draft);assert.equal(again.id,good.id);assert.equal(calls,before,'Retry returns the saved lecture without another model call');
for(let i=0;i<6;i++)await DB.prepare("INSERT INTO ai_requests(id,owner,kind,created,status) VALUES (?,?,'generate',?,'failed')").bind('burst-'+i,owner,new Date().toISOString()).run();const burst=await call('decks',{...draft,title:'New lecture'});assert.equal(burst.error,'AI_BURST_LIMIT');assert.ok(burst.retryAfterSeconds>0&&burst.retryAfterSeconds<=60);
await DB.prepare('DELETE FROM ai_requests').run();for(let i=0;i<14;i++)await DB.prepare('INSERT INTO decks(id,owner,title,body,questions,created,lang) VALUES (?,?,?,?,?,?,?)').bind('daily-'+i,owner,'Saved '+i,source,'[]',new Date().toISOString(),'en').run();const daily=await call('decks',{...draft,title:'Daily cap'});assert.equal(daily.error,'AI_DAILY_LIMIT');assert.ok(daily.retryAfterSeconds>0);assert.equal((await DB.prepare('SELECT count(*) AS n FROM ai_generation_locks').first()).n,0);
console.log('PASS: invalid generations do not consume daily allowance; legacy phantom successes ignored; whitespace-grounded citations preserved; concurrent/duplicate generation calls suppressed; distinct minute/day limits and lock release.');
}finally{globalThis.fetch=real;if(pg)await pg.close();else await DB.close()}
