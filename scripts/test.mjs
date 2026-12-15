import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('drizzle/0000_studyquest.sql','utf8'));
const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)||null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(db.prepare(sql).run(...args).changes)}}}});
const env={DB:{prepare:wrap,async batch(a){db.exec('BEGIN');try{const r=[];for(const s of a)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}};
const source=fs.readFileSync('dist/server/index.js','utf8');const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
async function call(path,data,user='test-a',origin='https://test.local'){const headers={'oai-authenticated-user-id':user,'Origin':origin,'Content-Type':'application/json'};if(!user)delete headers['oai-authenticated-user-id'];const r=await worker.fetch(new Request('https://test.local/api/'+path,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined}),env);return {status:r.status,...await r.json()}}
assert.equal((await call('state',null,'')).status,401);
assert.equal((await call('start',{deck:'demo'},'test-a','https://foreign.test')).status,403);
assert.equal((await call('state')).profile.coins,0);
assert.equal((await call('hero',{hero:'mage'})).error,'NOT_ENOUGH_COINS');
const r=await call('start',{deck:'demo',mode:'battle',lang:'ru'});assert.equal(r.total,6);assert.equal(r.question.answer,undefined);
for(let i=0;i<6;i++){const row=db.prepare('SELECT questions FROM runs WHERE id=?').get(r.id);const q=JSON.parse(row.questions)[i];const a=await call('answer',{run:r.id,index:i,answer:q.answer});assert.equal(a.reward,20);assert.equal(a.complete,i===5);const retry=await call('answer',{run:r.id,index:i,answer:q.answer});assert.ok(retry.status>=400)}
assert.equal((await call('state')).profile.coins,120);
await call('hero',{hero:'mage'});let s=await call('state');assert.equal(s.profile.coins,0);assert.equal(s.profile.hero,'mage');assert.ok(s.profile.owned.includes('mage'));
await call('hero',{hero:'mage'});assert.equal((await call('state')).profile.coins,0);
const r2=await call('start',{deck:'demo',mode:'cards'});assert.ok((await call('flip',{run:r2.id})).answer);await call('answer',{run:r2.id,index:0,known:true});assert.equal((await call('state')).profile.coins,5);
assert.equal((await call('answer',{run:r2.id,index:1,known:true},'test-b')).error,'INVALID_RUN');
const b=await call('state',null,'test-b');await call('friends',{code:b.profile.code});assert.equal((await call('state')).friends.length,1);assert.equal((await call('state',null,'test-b')).friends.length,1);
assert.equal((await call('decks',{title:'Lecture',body:'A '.repeat(100),lang:'en'})).error,'AI_NOT_CONFIGURED');
assert.equal((await call('state')).runs.find(x=>x.id===r.id).answered,6);
console.log('PASS: identity, CSRF, answer validation, one-time rewards, purchase/equip, card rewards, user isolation, friends, AI configuration, progress.');
