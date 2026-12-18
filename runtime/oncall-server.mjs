import './telemetry.mjs';
import {createServer} from 'node:http';
import {timingSafeEqual,createHash} from 'node:crypto';
import {trace,context,propagation} from '@opentelemetry/api';
import {Queue,Worker} from 'bullmq';
import {diagnose,sanitizeAlert} from '../scripts/oncall/diagnose.mjs';
const {ALERT_WEBHOOK_TOKEN,TELEGRAM_BOT_TOKEN,TELEGRAM_ALLOWED_CHAT_ID,REDIS_PASSWORD}=process.env;
if(!ALERT_WEBHOOK_TOKEN||!TELEGRAM_BOT_TOKEN||!TELEGRAM_ALLOWED_CHAT_ID||!REDIS_PASSWORD)throw Error('Private alerting secrets required');
const connection={host:process.env.REDIS_HOST||'redis',port:6379,password:REDIS_PASSWORD,maxRetriesPerRequest:1,connectTimeout:3000};
const queue=new Queue('learnly-oncall',{connection,defaultJobOptions:{attempts:3,backoff:{type:'exponential',delay:5000},removeOnComplete:{age:86400,count:100},removeOnFail:{age:604800,count:100}}});
queue.on('error',()=>console.error(JSON.stringify({event:'queue_unavailable'})));
const tracer=trace.getTracer('learnly-oncall');let ready=0,probeMs=0,delivered=0;
const queries={errorRatio:'sum(rate(learnly_http_requests_total{status=~"5.."}[2m])) / clamp_min(sum(rate(learnly_http_requests_total[2m])),0.001)',p95ms:'histogram_quantile(0.95, sum(rate(learnly_http_duration_ms_bucket[2m])) by (le))'};
async function evidence(){const metrics={ready,probeMs};for(const[name,query]of Object.entries(queries)){try{const r=await fetch('http://prometheus:9090/api/v1/query?query='+encodeURIComponent(query),{signal:AbortSignal.timeout(3000)}),d=await r.json(),value=Number(d.data?.result?.[0]?.value?.[1]);if(Number.isFinite(value))metrics[name]=value}catch{}}
return {observedAt:new Date().toISOString(),metrics,release:/^[a-f0-9]{40}$/.test(process.env.SOURCE_COMMIT||'')?process.env.SOURCE_COMMIT:null};}
const worker=new Worker('learnly-oncall',async job=>{const parent=propagation.extract(context.active(),job.data.trace||{});return tracer.startActiveSpan('oncall.process',{},parent,async span=>{try{
 const facts=await evidence(),result=await diagnose(job.data.alert,{key:process.env.GEMINI_API_KEY,model:process.env.GEMINI_MODEL,evidence:facts});
 const item=job.data.alert.alerts[0],drill=job.data.drill===true,prefix=drill?'ПРОВЕРКА уведомлений Learnly (не реальный инцидент)':'Learnly: '+(item.status==='resolved'?'восстановлено':'оповещение');
 const text=prefix+'\n'+item.labels.alertname+' — '+item.status+'\nПроверка готовности: '+(facts.metrics.ready?'OK':'не отвечает')+'\n'+(result.summary||result.diagnosis?.map(x=>x.hypothesis).join('\n')||'Причина не установлена.')+'\n'+(result.checks?.join('\n')||'Проверьте доступность и последние изменения.')+'\nРевизия: '+(facts.release?.slice(0,12)||'неизвестна')+'\nДиагностика только для чтения; автоматического отката нет.';
 const r=await fetch('https://api.telegram.org/bot'+TELEGRAM_BOT_TOKEN+'/sendMessage',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:TELEGRAM_ALLOWED_CHAT_ID,text:text.slice(0,3900)}),signal:AbortSignal.timeout(10000)});const response=await r.json();if(!r.ok||!response.ok)throw Error('PHONE_DELIVERY_FAILED');delivered++;
 const proof={at:new Date().toISOString(),event:'phone_alert_delivered',drill,status:item.status,diagnosisMode:result.mode,evidence:facts,traceId:span.spanContext().traceId,elapsedMs:Date.now()-job.timestamp};console.log(JSON.stringify(proof));return proof;
}finally{span.end()}})}, {connection:{...connection,maxRetriesPerRequest:null},concurrency:1});
worker.on('error',()=>console.error(JSON.stringify({event:'oncall_worker_error'})));
async function probe(){const started=Date.now();try{const r=await fetch('http://learnly:8080/health/ready',{signal:AbortSignal.timeout(5000)});ready=r.ok?1:0}catch{ready=0}probeMs=Date.now()-started}
await probe();const timer=setInterval(probe,15000);
const authorized=value=>{const expected=Buffer.from('Bearer '+ALERT_WEBHOOK_TOKEN),given=Buffer.from(value||'');return given.length===expected.length&&timingSafeEqual(given,expected)};
const server=createServer(async(req,res)=>{const end=(code,value)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(value))};
 if(req.url==='/health'){end(200,{ok:true});return}if(req.url==='/metrics'){res.writeHead(200,{'Content-Type':'text/plain; version=0.0.4'});res.end('learnly_probe_ready '+ready+'\nlearnly_probe_duration_ms '+probeMs+'\nlearnly_phone_notifications_total '+delivered+'\n');return}
 if(req.url!=='/alerts'||req.method!=='POST'){end(404,{error:'NOT_FOUND'});return}if(!authorized(req.headers.authorization)){end(401,{error:'UNAUTHORIZED'});return}
 try{let body='';for await(const chunk of req){body+=chunk;if(Buffer.byteLength(body)>65536){end(413,{error:'TOO_LARGE'});return}}const input=JSON.parse(body),safe=sanitizeAlert(input),traceContext={};propagation.inject(context.active(),traceContext);
 for(let i=0;i<safe.alerts.length;i++){const a=safe.alerts[i];if(a.name==='Unknown')continue;const drill=input.alerts[i]?.labels?.drill==='true',alert={alerts:[{labels:{alertname:a.name,severity:a.severity},status:a.status}]};const id=createHash('sha256').update(JSON.stringify({alert,drill,window:Math.floor(Date.now()/300000)})).digest('hex');await queue.add('diagnose-and-notify',{alert,drill,trace:traceContext},{jobId:id})}
 end(202,{queued:true});
 }catch{end(503,{error:'ALERT_QUEUE_UNAVAILABLE'})}
});server.listen(9099,'0.0.0.0');process.on('SIGTERM',async()=>{clearInterval(timer);server.close();await worker.close();await queue.close();process.exit(0)});
