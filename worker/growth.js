// Owner-scoped study materials, planning and complete multi-round matching.
function validDay(s){return /^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00Z'))&&new Date(s+'T12:00:00Z').toISOString().slice(0,10)===s}
async function growthApi(request,env,path,id,p,d){
const url=new URL(request.url);
if(path==='/api/lecture'&&request.method==='GET'){
 const deck=url.searchParams.get('deck')||'demo';let title,body;
 if(deck==='demo'){title='Learnly · Computer science';body=normalizeQuestions(seed[LANGUAGE_NAMES[url.searchParams.get('lang')]?url.searchParams.get('lang'):'ru']).map(q=>q.prompt+'\n'+q.options[q.answer]+'. '+q.explanation).join('\n\n')}
 else{const row=await env.DB.prepare('SELECT title,body FROM decks WHERE id=? AND owner=?').bind(deck,id).first();if(!row)err('DECK_NOT_FOUND',404);({title,body}=row)}
 const note=await env.DB.prepare('SELECT body FROM study_notes WHERE owner=? AND deck=?').bind(id,deck).first();return json({title,body,note:note?.body||''})
}
if(path==='/api/note'&&request.method==='POST'){
 const deck=String(d.deck||''),body=String(d.body||'');if(body.length>10000)err('NOTE_TOO_LONG');if(deck!=='demo'&&!await env.DB.prepare('SELECT id FROM decks WHERE id=? AND owner=?').bind(deck,id).first())err('DECK_NOT_FOUND',404);
 await env.DB.prepare('INSERT INTO study_notes(owner,deck,body) VALUES (?,?,?) ON CONFLICT(owner,deck) DO UPDATE SET body=excluded.body').bind(id,deck,body).run();return json({ok:true})
}
if(path==='/api/timetable'&&request.method==='GET'){
 const day=url.searchParams.get('day')||localDay(p.timezone);if(!validDay(day))err('INVALID_DATE');const events=(await env.DB.prepare('SELECT * FROM timetable WHERE owner=? AND day=? ORDER BY start_min').bind(id,day).all()).results;
 let cursor=480;const free=[];for(const e of events.filter(e=>!e.deleted)){if(e.start_min>cursor&&e.start_min>480)free.push({start:cursor,end:Math.min(1320,e.start_min)});cursor=Math.max(cursor,e.end_min)}if(cursor<1320)free.push({start:cursor,end:1320});return json({day,events:events.filter(e=>!e.deleted).map(({owner,...e})=>e),deleted:events.filter(e=>e.deleted).map(({owner,...e})=>e),free:free.filter(e=>e.end-e.start>=15)})
}
if(path==='/api/timetable'&&request.method==='POST'){
 if(['done','remove','restore'].includes(d.action)){
 const row=await env.DB.prepare('SELECT * FROM timetable WHERE id=? AND owner=?').bind(String(d.id),id).first();if(!row)err('EVENT_NOT_FOUND',404);
 if(d.action==='restore'){const overlap=await env.DB.prepare('SELECT id FROM timetable WHERE owner=? AND day=? AND deleted=0 AND id<>? AND start_min<? AND end_min>?').bind(id,row.day,row.id,row.end_min,row.start_min).first();if(overlap)err('TIME_CONFLICT',409)}
 await env.DB.prepare(d.action==='done'?'UPDATE timetable SET done=? WHERE id=? AND owner=?':'UPDATE timetable SET deleted=? WHERE id=? AND owner=?').bind(d.action==='done'?(row.done?0:1):d.action==='remove'?1:0,row.id,id).run();return json({ok:true})
 }
 const title=String(d.title||'').trim(),day=String(d.day),start=Number(d.start),end=Number(d.end),kind=['study','class','rest','exam'].includes(d.kind)?d.kind:'study';
 if(!title||title.length>100||!validDay(day)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||end<=start)err('INVALID_EVENT');
 if(d.deck&&d.deck!=='demo'&&!await env.DB.prepare('SELECT id FROM decks WHERE id=? AND owner=?').bind(String(d.deck),id).first())err('DECK_NOT_FOUND',404);
 const overlap=await env.DB.prepare('SELECT id FROM timetable WHERE owner=? AND day=? AND deleted=0 AND start_min<? AND end_min>?').bind(id,day,end,start).first();if(overlap)err('TIME_CONFLICT',409);
 const key=crypto.randomUUID();await env.DB.prepare('INSERT INTO timetable(id,owner,title,day,start_min,end_min,kind,deck) VALUES (?,?,?,?,?,?,?,?)').bind(key,id,title,day,start,end,kind,d.deck?String(d.deck):null).run();return json({id:key})
}
if(path==='/api/match-board'&&request.method==='POST'){
 const r=await env.DB.prepare('SELECT * FROM runs WHERE id=? AND owner=?').bind(String(d.run),id).first();if(!r||r.mode!=='match')err('INVALID_RUN');const qs=JSON.parse(r.questions),solved=JSON.parse(r.answers),all=qs.map((q,i)=>i),first=all.find(i=>!solved.includes(i)),offset=first===undefined?qs.length:Math.floor(first/4)*4;
 const active=all.slice(offset,offset+4).filter(i=>!solved.includes(i));const answers=active.map(i=>({key:i,text:qs[i].options[qs[i].answer]+(qs.filter(q=>q.options[q.answer]===qs[i].options[qs[i].answer]).length>1?' · '+qs[i].explanation:'')}));for(let i=answers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[answers[i],answers[j]]=[answers[j],answers[i]]}
 return json({questions:active.map(i=>({key:i,text:qs[i].prompt})),answers,solved:solved.length,total:qs.length,round:Math.min(Math.ceil(qs.length/4),Math.floor(offset/4)+1),rounds:Math.ceil(qs.length/4),complete:!!r.complete})
}
if(path==='/api/match-answer'&&request.method==='POST'){
 const r=await env.DB.prepare('SELECT * FROM runs WHERE id=? AND owner=?').bind(String(d.run),id).first();if(!r||r.mode!=='match'||r.complete)err('INVALID_RUN');const qs=JSON.parse(r.questions),solved=JSON.parse(r.answers),first=qs.findIndex((q,i)=>!solved.includes(i)),offset=Math.floor(first/4)*4;
 if(!Number.isInteger(d.question)||!Number.isInteger(d.answer)||d.question<offset||d.answer<offset||d.question>=Math.min(offset+4,qs.length)||d.answer>=Math.min(offset+4,qs.length)||solved.includes(d.question)||solved.includes(d.answer))err('INVALID_ANSWER');
 if(d.question!==d.answer)return json({correct:false,complete:false});solved.push(d.question);const complete=solved.length===qs.length;
 const res=await env.DB.batch([env.DB.prepare('UPDATE runs SET answers=?,correct=correct+1,complete=? WHERE id=? AND owner=? AND answers=?').bind(JSON.stringify(solved),complete?1:0,r.id,id,r.answers),env.DB.prepare('UPDATE profiles SET xp=xp+4 WHERE id=? AND changes()=1').bind(id)]);if(!res[0].meta.changes)err('ANSWER_ALREADY_SAVED',409);let reward=0;if(complete){await recordDay(env,id);reward=await sessionReward(env,id,r,solved.length,qs.length)}return json({correct:true,complete,reward,explanation:qs[d.question].explanation,total:qs.length,solved:solved.length})
}
return null;
}
