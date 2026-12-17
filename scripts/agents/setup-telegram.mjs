// The token is supplied only through the owner's hidden terminal prompt.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {pairedChat} from './telegram-policy.mjs';
const token=process.env.TELEGRAM_BOT_TOKEN;
if(!/^\d{5,20}:[A-Za-z0-9_-]{20,100}$/.test(token||''))throw Error('Неверный формат токена. Запустите настройку ещё раз.');
async function api(method,body){
  let response;try{response=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body||{}),signal:AbortSignal.timeout(35000)})}catch{throw Error('Не удалось связаться с Telegram. Проверьте интернет и повторите настройку.')}
  if(response.status===409)throw Error('Этот бот уже запущен на другом ноутбуке. Остановите тот процесс и повторите настройку.');
  if(!response.ok)throw Error('Telegram отклонил запрос: HTTP '+response.status+'. Токен не сохранён.');
  const result=await response.json();if(!result.ok)throw Error('Telegram не подтвердил запрос.');return result.result;
}
try{
  const me=await api('getMe');if(!me.is_bot||!/^\w+$/.test(me.username||''))throw Error('Не удалось подтвердить бота.');
  const webhook=await api('getWebhookInfo');if(webhook.url)throw Error('У бота уже подключён другой сервис (webhook). Настройка остановлена без изменения этого подключения.');
  const nonce=crypto.randomBytes(16).toString('hex'),command='/connect '+nonce;
  console.log('\nБот проверен: @'+me.username+'\nОткройте https://t.me/'+me.username+' и отправьте ему в ЛИЧНОМ чате:\n\n'+command+'\n\nОжидаю подтверждение до 5 минут. Токен не отображается и не отправляется в чат.');
  const deadline=Date.now()+300000;let offset=0,chat;
  while(Date.now()<deadline&&!chat){
    const updates=await api('getUpdates',{offset,timeout:20,allowed_updates:['message']});
    for(const update of updates){offset=Math.max(offset,update.update_id+1);const candidate=pairedChat(update,command);
      if(candidate){chat=candidate;break;}
    }
  }
  if(!chat||!/^\d+$/.test(chat))throw Error('Время подтверждения истекло. Запустите настройку ещё раз.');
  const dir=path.resolve('work/private-deploy');fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const target=path.join(dir,'telegram.env'),temp=target+'.'+crypto.randomBytes(4).toString('hex');
  fs.writeFileSync(temp,'TELEGRAM_BOT_TOKEN='+token+'\nTELEGRAM_ALLOWED_CHAT_ID='+chat+'\nTELEGRAM_BOT_USERNAME='+me.username+'\n',{mode:0o600,flag:'wx'});fs.renameSync(temp,target);
  fs.writeFileSync(path.join(dir,'telegram-offset.json'),JSON.stringify({offset})+'\n',{mode:0o600});
  await api('sendMessage',{chat_id:chat,text:'Learnly: подключение подтверждено. Этот личный чат разрешён для команд. Токен сохранён только на вашем Mac. Запуск обработчика выполняется отдельно.'});
  fs.writeFileSync(path.join(dir,'telegram-status.json'),JSON.stringify({connected:true,bot:me.username,at:new Date().toISOString(),pairing:'one-time private-chat challenge',notification:'delivered'},null,2)+'\n',{mode:0o600});
  console.log('\nГотово: бот подключён, проверочное сообщение отправлено. Вернитесь в Codex и напишите «Бот подключён».');
}catch(error){console.error('\n'+error.message);process.exitCode=1;}
