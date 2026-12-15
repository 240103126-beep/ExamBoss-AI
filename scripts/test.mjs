import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs';
const db=new DatabaseSync(':memory:');for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'));
const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)||null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){return {meta:{changes:Number(db.prepare(sql).run(...args).changes)}}}});
const env={DB:{prepare:wrap,async batch(a){db.exec('BEGIN');try{const r=[];for(const s of a)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}}};
const source=fs.readFileSync('dist/server/index.js','utf8');const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
const cookies={};async function call(path,data,user='a',origin='https://test.local'){const headers={'oai-authenticated-user-id':'platform-'+user,'Origin':origin,'Content-Type':'application/json',Cookie:cookies[user]||''};const r=await worker.fetch(new Request('https://test.local/api/'+path,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined}),env);if(r.headers.has('set-cookie'))cookies[user]=r.headers.get('set-cookie').split(';')[0];return {httpStatus:r.status,...await r.json()}}
assert.equal((await call('state')).httpStatus,401);
assert.equal((await call('auth/register',{username:'alice',password:'short'})).httpStatus,400);
assert.equal((await call('auth/register',{username:'alice',password:'StrongPassword-123',name:'Alice'})).httpStatus,200);
assert.equal((await call('auth/register',{username:'bobby',password:'OtherPassword-123',name:'Bob'},'b')).httpStatus,200);
assert.notEqual(db.prepare('SELECT password_hash FROM accounts WHERE username=?').get('alice').password_hash,'StrongPassword-123');
assert.equal((await call('start',{deck:'demo'},'a','https://foreign.test')).httpStatus,403);
const r=await call('start',{deck:'demo',mode:'battle',lang:'ru'});assert.equal(r.combat.hp,60);assert.equal(r.question.answer,undefined);
for(let i=0;i<10;i++){const row=db.prepare('SELECT questions FROM runs WHERE id=?').get(r.id),qs=JSON.parse(row.questions),q=qs[i%qs.length];const a=await call('answer',{run:r.id,index:i,answer:q.answer});assert.equal(a.httpStatus,200);assert.equal(a.reward,[2,5,9].includes(i)?[6,8,14][[2,5,9].indexOf(i)]:0);if(i===0)assert.equal(a.combat.hp,40);if(i===1)assert.equal(a.combat.hp,20);if(i===2){assert.equal(a.combat.hp,60);assert.equal(a.combat.enemy,1)}if(i===5){assert.equal(a.combat.hp,100);assert.equal(a.combat.enemy,2)}assert.equal(a.complete,i===9);assert.ok((await call('answer',{run:r.id,index:i,answer:q.answer})).httpStatus>=400)}
let s=await call('state');assert.equal(s.profile.coins,28);assert.equal(s.profile.campaign,1);assert.equal(s.streak.count,1);
assert.equal((await call('daily',{})).reward,6);assert.equal((await call('daily',{})).error,'REWARD_ALREADY_CLAIMED');assert.equal((await call('state')).profile.coins,34);
const next=await call('start',{deck:'demo',mode:'battle'});assert.equal(next.combat.location,'desert');assert.equal(next.combat.enemyType,'scarab');
const qs=JSON.parse(db.prepare('SELECT questions FROM runs WHERE id=?').get(next.id).questions);const wrong=(qs[0].answer+1)%qs[0].options.length;assert.equal((await call('answer',{run:next.id,index:0,answer:wrong})).combat.playerHp,80);
assert.equal((await call('hero',{hero:'mage'})).error,'NOT_ENOUGH_COINS');
db.prepare('UPDATE profiles SET coins=500 WHERE id=?').run('platform-a');await call('hero',{hero:'mage'});assert.equal((await call('state')).profile.coins,410);await call('hero',{hero:'mage'});assert.equal((await call('state')).profile.coins,410);
await call('item',{item:'fox'});assert.equal((await call('state')).profile.pet,'fox');assert.equal((await call('state')).profile.coins,330);
await call('item',{item:'potion'});assert.equal((await call('use-item',{run:next.id,item:'potion'})).combat.playerHp,100);assert.equal((await call('use-item',{run:next.id,item:'potion'})).error,'ITEM_ALREADY_USED');
const card=await call('start',{deck:'demo',mode:'cards'});assert.ok((await call('flip',{run:card.id})).answer);const before=(await call('state')).profile.coins;for(let i=0;i<6;i++)assert.equal((await call('answer',{run:card.id,index:i,known:true})).reward,0);assert.equal((await call('state')).profile.coins,before);assert.equal((await call('start',{deck:'demo',mode:'cards'})).error,'NO_DUE_CARDS');
assert.equal((await call('start',{deck:'demo',mode:'mistakes'})).total,1);
const match=await call('start',{deck:'demo',mode:'match'});const board=await call('match-board',{run:match.id});assert.equal(board.questions.length,4);assert.equal((await call('match-answer',{run:match.id,question:0,answer:1})).correct,false);for(let i=0;i<4;i++)assert.equal((await call('match-answer',{run:match.id,question:i,answer:i})).complete,i===3);
const sprint=await call('start',{deck:'demo',mode:'sprint'});assert.equal((await call('answer',{run:sprint.id,index:0,answer:-1})).correct,false);
const b=await call('state',null,'b');await call('friends',{code:b.profile.code});assert.equal((await call('state')).friends.length,1);
const duel=await call('challenge',{code:b.profile.code,deck:'demo',lang:'en'});assert.equal(duel.httpStatus,200);assert.equal((await call('duel-respond',{id:duel.id,accept:true},'b')).httpStatus,200);
let duelqs=JSON.parse(db.prepare('SELECT questions FROM duels WHERE id=?').get(duel.id).questions);const balance=(await call('state')).profile.coins;for(let i=0;i<6;i++){const q=duelqs[i];assert.equal((await call('duel-answer',{id:duel.id,index:i,answer:q.answer})).httpStatus,200);assert.equal((await call('duel-answer',{id:duel.id,index:i,answer:(q.answer+1)%q.options.length},'b')).httpStatus,200)}
const final=await call('duel?id='+duel.id);assert.equal(final.done,true);assert.equal(final.mine,6);assert.equal(final.theirs,0);assert.equal(final.reward,12);assert.equal((await call('duel?id='+duel.id)).reward,0);assert.equal((await call('state')).profile.coins,balance+12);
assert.equal((await call('answer',{run:next.id,index:1,answer:0},'b')).error,'INVALID_RUN');
await call('auth/logout',{});assert.equal((await call('state')).httpStatus,401);assert.equal((await call('auth/login',{username:'alice',password:'WrongPassword-123'})).error,'LOGIN_FAILED');assert.equal((await call('auth/login',{username:'alice',password:'StrongPassword-123'})).httpStatus,200);assert.equal((await call('state')).profile.name,'Alice');
console.log('PASS: password registration/login, cookies, CSRF, cumulative HP, enemy progression, location unlocks, defeat-only coins, atomic retries, streak rewards, hero/pet/items, spaced repetition, mistakes, matching, timeout, online duels, duel payouts, account isolation.');
