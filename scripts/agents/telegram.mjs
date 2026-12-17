// Owner-paired phone intake. Tokens and update bodies are never logged.
import fs from 'node:fs';
import path from 'node:path';
import {spawn,execFileSync} from 'node:child_process';
import {authorizedMessage,advanceHealth} from './telegram-policy.mjs';
const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_ALLOWED_CHAT_ID;
if(!token||!/^\d+$/.test(chat||''))throw Error('Run the local Learnly Telegram setup first.');
const dir=path.resolve('work/private-deploy');fs.mkdirSync(dir,{recursive:true,mode:0o700});
const lock=path.join(dir,'telegram-runner.lock'),stateFile=path.join(dir,'telegram-offset.json');
try{fs.writeFileSync(lock,String(process.pid),{mode:0o600,flag:'wx'})}catch{throw Error('Another runner may be active. Stop it before starting this bot again.');}
const cleanup=()=>{try{fs.unlinkSync(lock)}catch{}};
process.on('exit',cleanup);for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>process.exit(0));
let offset=0;if(fs.existsSync(stateFile)){offset=Number(JSON.parse(fs.readFileSync(stateFile)).offset);if(!Number.isSafeInteger(offset)||offset<0)throw Error('Invalid private bot offset');}
const saveOffset=()=>{const temp=stateFile+'.tmp';fs.writeFileSync(temp,JSON.stringify({offset})+'\n',{mode:0o600});fs.renameSync(temp,stateFile)};
async function telegram(method,body){
  let r;try{r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(35000)})}catch{throw Error('TELEGRAM_NETWORK')}
  if(!r.ok)throw Error('TELEGRAM_STATUS_'+r.status);const d=await r.json();if(!d.ok)throw Error('TELEGRAM_REQUEST_FAILED');return d.result;
}
const reply=text=>telegram('sendMessage',{chat_id:chat,text:text.slice(0,4000)});
const help='Learnly\n/status — доступность сайта\n/feature Описание задачи — создать Issue и запустить ограниченную разработку с PR на проверку\n/help — команды\nИзменения не публикуются в рабочий сайт автоматически.';
let health={failures:0,notified:false},checking=false;
const healthTimer=setInterval(async()=>{
  if(checking)return;checking=true;
  try{let ready=false;try{ready=(await fetch('https://nurmakhanulyadil.hlab.kz/health/ready',{signal:AbortSignal.timeout(10000)})).ok}catch{}
    const next=advanceHealth(health,ready);
    if(next.notice)await reply(next.notice==='unavailable'?'Learnly: две проверки готовности подряд не прошли. Причина пока не установлена. https://nurmakhanulyadil.hlab.kz':'Learnly снова отвечает на проверку готовности.');
    health=next.state;
  }catch{console.error(JSON.stringify({event:'health_notification_failed'}))}finally{checking=false}
},60000);
process.on('exit',()=>clearInterval(healthTimer));
console.log('Learnly Telegram runner started; private paired chat only.');
while(true){try{
  for(const u of await telegram('getUpdates',{offset,timeout:25,allowed_updates:['message']})){
    if(!Number.isSafeInteger(u.update_id)||u.update_id<offset)continue;
    offset=u.update_id+1;saveOffset(); // At-most-once intake: reconnects cannot repeat feature runs.
    const text=authorizedMessage(u,chat);if(text===null)continue;
    if(text==='/status'){
      let ok=false;try{ok=(await fetch('https://nurmakhanulyadil.hlab.kz/health/ready',{signal:AbortSignal.timeout(10000)})).ok}catch{}
      await reply(ok?'Learnly работает: https://nurmakhanulyadil.hlab.kz':'Learnly не ответил на проверку готовности. Причина пока не установлена.');continue;
    }
    if(!text.startsWith('/feature ')){await reply(help);continue;}
    const task=text.slice(9).trim();if(task.length<5||task.length>2000){await reply('Опишите задачу: от 5 до 2000 символов.');continue;}
    if(!process.env.GEMINI_API_KEY){await reply('Для разработки не настроен Gemini. /status продолжает работать.');continue;}
    let url;try{url=execFileSync('gh',['issue','create','--repo','240103126-beep/Learnly','--title',task.slice(0,100),'--label','phone-triggered','--label','ai-agent','--body','Phone-originated request from the paired owner chat.\n\n'+task],{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']}).trim()}catch{await reply('Не удалось создать GitHub Issue. Задача не запущена; проверьте вход gh на Mac.');continue;}
    if(!/^https:\/\/github\.com\/240103126-beep\/Learnly\/issues\/\d+$/.test(url))throw Error('INVALID_ISSUE_RESULT');
    const issue=url.split('/').at(-1);await reply('Задача: '+url+'\nНачинаю ограниченный запуск. Рабочий сайт автоматически не изменяется.');
    const proc=spawn('node',['scripts/agents/graph.mjs',issue,'--publish'],{env:process.env,stdio:['ignore','pipe','pipe'],shell:false});let status='';
    proc.stdout.on('data',b=>{status=(status+b).slice(-20000)});proc.stderr.on('data',()=>{});
    const timer=setTimeout(()=>proc.kill('SIGTERM'),930000);const code=await new Promise(resolve=>{proc.on('error',()=>resolve(-1));proc.on('close',resolve)});clearTimeout(timer);
    let detail='';try{const result=JSON.parse(status.trim().split('\n').at(-1));if(/^https:\/\/github\.com\/240103126-beep\/Learnly\/pull\/\d+$/.test(result.pr||''))detail='\n'+result.pr;if(Number.isSafeInteger(result.usedTokens))detail+='\nТокенов: '+result.usedTokens;}catch{}
    await reply((code===0?'Запуск завершён. Результат требует проверки.':'Запуск остановлен. Рабочий сайт не изменён; проверьте приватные журналы.')+detail);
  }
}catch(error){console.error(JSON.stringify({event:'phone_intake_error',code:/^TELEGRAM_(STATUS_\d+|NETWORK|REQUEST_FAILED)$/.test(error.message)?error.message:'PRIVATE_FAILURE'}));await new Promise(resolve=>setTimeout(resolve,5000));}}
