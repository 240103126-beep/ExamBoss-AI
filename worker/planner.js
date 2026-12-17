async function ownedTopic(env,id,deck){if(deck==='demo')return true;return !!await env.DB.prepare('SELECT id FROM decks WHERE id=? AND owner=?').bind(deck,id).first()}
async function learningPrefs(env,id){return await env.DB.prepare('SELECT active_topic,day_start,day_end FROM learning_preferences WHERE owner=?').bind(id).first()||{active_topic:'demo',day_start:480,day_end:1320}}
function freeIntervals(events,start,end){let cursor=start;const out=[];for(const e of events.filter(e=>!e.deleted).sort((a,b)=>a.start_min-b.start_min)){if(e.end_min<=start||e.start_min>=end)continue;const a=Math.max(start,e.start_min),b=Math.min(end,e.end_min);if(a>cursor)out.push({start:cursor,end:a});cursor=Math.max(cursor,b)}if(cursor<end)out.push({start:cursor,end});return out.filter(f=>f.end-f.start>=15)}
function focusView(row){if(!row)return null;const elapsed=Math.min(row.planned_minutes*60000,row.elapsed_ms+(row.status==='running'?Math.max(0,Date.now()-row.last_tick):0));const {owner,...rest}=row;return {...rest,elapsed_ms:elapsed,server_now:Date.now()}}
async function plannerApi(request,env,path,id,p,d){
const url=new URL(request.url);
if(path==='/api/study-context'&&request.method==='GET'){
 const pref=await learningPrefs(env,id),decks=(await env.DB.prepare('SELECT id,title,questions FROM decks WHERE owner=? ORDER BY created DESC').bind(id).all()).results;
 return json({preferences:pref,topics:[...decks.map(v=>({id:v.id,title:v.title,count:JSON.parse(v.questions).length})),{id:'demo',title:'demo',count:20}]})
}
if(path==='/api/preferences'&&request.method==='POST'){
 const old=await learningPrefs(env,id),topic=d.topic===undefined?old.active_topic:String(d.topic),start=d.dayStart===undefined?old.day_start:Number(d.dayStart),end=d.dayEnd===undefined?old.day_end:Number(d.dayEnd);
 if(!await ownedTopic(env,id,topic))err('DECK_NOT_FOUND',404);if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||end-start<60)err('INVALID_HOURS');
 await env.DB.prepare('INSERT INTO learning_preferences(owner,active_topic,day_start,day_end) VALUES (?,?,?,?) ON CONFLICT(owner) DO UPDATE SET active_topic=excluded.active_topic,day_start=excluded.day_start,day_end=excluded.day_end').bind(id,topic,start,end).run();return json({active_topic:topic,day_start:start,day_end:end})
}
if(path==='/api/planner'&&request.method==='GET'){
 const start=url.searchParams.get('start')||localDay(p.timezone),end=url.searchParams.get('end')||start;if(!validDay(start)||!validDay(end)||end<start||(Date.parse(end)-Date.parse(start))/86400000>30)err('INVALID_DATE');
 const rows=(await env.DB.prepare('SELECT * FROM timetable WHERE owner=? AND day>=? AND day<=? ORDER BY day,start_min').bind(id,start,end).all()).results,pref=await learningPrefs(env,id);
 return json({start,end,preferences:pref,events:rows.map(({owner,...row})=>row),timezone:p.timezone})
}
if(path==='/api/planner/event'&&request.method==='POST'){
 const key=d.id?String(d.id):crypto.randomUUID(),row=d.id?await env.DB.prepare('SELECT * FROM timetable WHERE id=? AND owner=?').bind(key,id).first():null;
 if(d.id&&!row)err('EVENT_NOT_FOUND',404);if(row&&Number(d.revision)!==row.revision)err('EVENT_CHANGED',409);
 if(['done','remove','restore'].includes(d.action)){if(!row)err('EVENT_NOT_FOUND',404);
  const deleted=d.action==='remove'?1:d.action==='restore'?0:row.deleted,done=d.action==='done'?(row.done?0:1):row.done;
  const res=await env.DB.prepare('UPDATE timetable SET done=?,deleted=?,revision=revision+1 WHERE id=? AND owner=? AND revision=? AND (?=1 OR NOT EXISTS (SELECT 1 FROM timetable t WHERE t.owner=? AND t.day=? AND t.id<>? AND t.deleted=0 AND t.start_min<? AND t.end_min>?))').bind(done,deleted,key,id,row.revision,deleted,id,row.day,key,row.end_min,row.start_min).run();if(!res.meta.changes)err('TIME_CONFLICT',409);return json({ok:true,id:key})
 }
 const title=String(d.title||'').trim(),day=String(d.day),start=Number(d.start),end=Number(d.end),kind=['study','class','rest','exam'].includes(d.kind)?d.kind:'study',deck=d.deck?String(d.deck):null,note=String(d.note||'').trim();
 if(!title||title.length>100||note.length>1000||!validDay(day)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>1440||end<=start)err('INVALID_EVENT');if(deck&&!await ownedTopic(env,id,deck))err('DECK_NOT_FOUND',404);
 let res;if(row)res=await env.DB.prepare('UPDATE timetable SET title=?,day=?,start_min=?,end_min=?,kind=?,deck=?,note=?,revision=revision+1 WHERE id=? AND owner=? AND revision=? AND deleted=0 AND NOT EXISTS (SELECT 1 FROM timetable t WHERE t.owner=? AND t.day=? AND t.deleted=0 AND t.id<>? AND t.start_min<? AND t.end_min>?)').bind(title,day,start,end,kind,deck,note,key,id,row.revision,id,day,key,end,start).run();
 else res=await env.DB.prepare('INSERT INTO timetable(id,owner,title,day,start_min,end_min,kind,deck,note) SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM timetable WHERE owner=? AND day=? AND deleted=0 AND start_min<? AND end_min>?)').bind(key,id,title,day,start,end,kind,deck,note,id,day,end,start).run();
 if(!res.meta.changes)err('TIME_CONFLICT',409);return json({id:key,ok:true})
}
if(path==='/api/focus'&&request.method==='GET'){
 const active=await env.DB.prepare("SELECT * FROM focus_sessions WHERE owner=? AND status IN ('running','paused')").bind(id).first(),history=(await env.DB.prepare("SELECT * FROM focus_sessions WHERE owner=? AND status IN ('completed','stopped') ORDER BY finished DESC LIMIT 20").bind(id).all()).results;
 return json({active:focusView(active),history:history.map(focusView),server_now:Date.now()})
}
if(path==='/api/focus'&&request.method==='POST'){
 if(d.action==='start'){
 const deck=String(d.deck||'demo'),minutes=Number(d.minutes),goal=String(d.goal||'').trim();if(![5,15,25,45].includes(minutes)||goal.length>140)err('INVALID_FOCUS');if(!await ownedTopic(env,id,deck))err('DECK_NOT_FOUND',404);
 const key=crypto.randomUUID();const res=await env.DB.prepare("INSERT INTO focus_sessions(id,owner,deck,goal,planned_minutes,last_tick,created) SELECT ?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM focus_sessions WHERE owner=? AND status IN ('running','paused'))").bind(key,id,deck,goal,minutes,Date.now(),now(),id).run();if(!res.meta.changes)err('FOCUS_ALREADY_ACTIVE',409);
 return json({active:focusView(await env.DB.prepare('SELECT * FROM focus_sessions WHERE id=? AND owner=?').bind(key,id).first())})
 }
 const row=await env.DB.prepare('SELECT * FROM focus_sessions WHERE id=? AND owner=?').bind(String(d.id),id).first();if(!row)err('FOCUS_NOT_FOUND',404);if(!['running','paused'].includes(row.status))err('FOCUS_FINISHED',409);
 const elapsed=focusView(row).elapsed_ms;let status;
 if(d.action==='pause'&&row.status==='running')status='paused';else if(d.action==='resume'&&row.status==='paused')status='running';else if(d.action==='finish'){if(elapsed<row.planned_minutes*60000-1000)err('FOCUS_NOT_READY',409);status='completed'}else if(d.action==='stop')status='stopped';else err('INVALID_FOCUS');
 const res=await env.DB.prepare('UPDATE focus_sessions SET status=?,elapsed_ms=?,last_tick=?,finished=? WHERE id=? AND owner=? AND status=? AND last_tick=?').bind(status,elapsed,Date.now(),['completed','stopped'].includes(status)?now():null,row.id,id,row.status,row.last_tick).run();if(!res.meta.changes)err('FOCUS_CHANGED',409);
 return json({active:['running','paused'].includes(status)?focusView({...row,status,elapsed_ms:elapsed,last_tick:Date.now()}):null,session:focusView({...row,status,elapsed_ms:elapsed})})
}
return null;
}
