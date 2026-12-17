// Local QA adapter: emulates D1 and uses an explicitly named test identity.
import {DatabaseSync} from 'node:sqlite';
import {createServer} from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const db=new DatabaseSync(process.env.STUDYQUEST_DB||':memory:');
if(!db.prepare("SELECT name FROM sqlite_master WHERE name='profiles'").get()){for(const f of fs.readdirSync('drizzle').filter(f=>f.endsWith('.sql')).sort())db.exec(fs.readFileSync('drizzle/'+f,'utf8'))}
const wrap=(sql,args=[])=>({bind(...a){return wrap(sql,a)},async first(){return db.prepare(sql).get(...args)||null},async all(){return {results:db.prepare(sql).all(...args)}},async run(){const r=db.prepare(sql).run(...args);return {meta:{changes:Number(r.changes)}}}});
const uploads=path.resolve(process.env.STUDYQUEST_BUCKET||'../../work/qa-uploads');fs.mkdirSync(uploads,{recursive:true});
const objectPath=key=>{const file=path.resolve(uploads,key);if(!file.startsWith(uploads+path.sep))throw Error('Invalid QA object key');return file};
const bucket={async put(key,bytes){const file=objectPath(key);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,new Uint8Array(bytes));},async get(key){const file=objectPath(key);return fs.existsSync(file)?{body:new Uint8Array(fs.readFileSync(file)),httpMetadata:{contentType:'image/jpeg'}}:null},async delete(key){const file=objectPath(key);if(fs.existsSync(file))fs.unlinkSync(file)}};
const env={BUCKET:bucket,AI_PROVIDER:process.env.AI_PROVIDER||'gemini',GEMINI_API_KEY:process.env.GEMINI_API_KEY,OPENAI_API_KEY:process.env.OPENAI_API_KEY,DB:{prepare:wrap,async batch(stmts){db.exec('BEGIN');try{let res=[];for(const s of stmts)res.push(await s.run());db.exec('COMMIT');return res}catch(e){db.exec('ROLLBACK');throw e}}}};
const source=fs.readFileSync('dist/server/index.js','utf8');const worker=(await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))).default;
createServer(async(req,res)=>{try{let chunks=[];for await(const c of req)chunks.push(c);const body=Buffer.concat(chunks),headers=new Headers(req.headers);headers.set('oai-authenticated-user-id','local-qa-user');headers.set('oai-authenticated-user-full-name','Local QA');const r=await worker.fetch(new Request('http://127.0.0.1:8765'+req.url,{method:req.method,headers,...(body.length?{body,duplex:'half'}:{})}),env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){console.error(e);res.writeHead(500);res.end('QA server error')}}).listen(8765,'127.0.0.1',()=>console.log('Local QA: http://127.0.0.1:8765 (test identity only; no simulated hosted sign-in)'));
