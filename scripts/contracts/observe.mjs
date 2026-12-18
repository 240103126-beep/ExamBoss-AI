// Synthetic-test schema discovery only. Values, credentials and identifiers are never retained.
import fs from 'node:fs';
import Ajv from 'ajv/dist/2020.js';
if(process.env.CONTRACT_VALIDATE==='1')Error.stackTraceLimit=0;
const spec=process.env.CONTRACT_VALIDATE==='1'?JSON.parse(fs.readFileSync('openapi.yaml')):null,ajv=spec?new Ajv({strict:false,validateFormats:false}):null;if(ajv)for(const[k,v]of Object.entries(spec.components.schemas))ajv.addSchema(v,'#/components/schemas/'+k);
const file=process.env.CONTRACT_SHAPES||'work/private-deploy/contract-shapes.json';
let shapes=fs.existsSync(file)?JSON.parse(fs.readFileSync(file)):{};
export function merge(a,b){if(!a)return b;if(!b)return a;if(JSON.stringify(a)===JSON.stringify(b))return a;
 if(a.type===b.type&&a.type==='object'){const props={...a.properties};for(const[k,v]of Object.entries(b.properties||{}))props[k]=merge(props[k],v);return {type:'object',properties:props,required:(a.required||[]).filter(k=>(b.required||[]).includes(k)),additionalProperties:a.additionalProperties===false&&b.additionalProperties===false?false:merge(a.additionalProperties===false?null:a.additionalProperties,b.additionalProperties===false?null:b.additionalProperties)}}
 if(a.type===b.type&&a.type==='array')return {type:'array',items:merge(a.items,b.items)};
 const list=[...(a.anyOf||[a]),...(b.anyOf||[b])],unique=[];for(const s of list){const old=unique.findIndex(v=>v.type&&v.type===s.type);if(old>=0)unique[old]=merge(unique[old],s);else if(!unique.some(v=>JSON.stringify(v)===JSON.stringify(s)))unique.push(s)}return {anyOf:unique};}
export function infer(value){if(value===null)return {type:'null'};if(Array.isArray(value))return {type:'array',items:value.reduce((s,v)=>merge(s,infer(v)),null)||false};if(typeof value==='object'){const entries=Object.entries(value),dictionary=entries.some(([k])=>/^(?:[a-f0-9]{32,64}|[a-f0-9]{8}-[a-f0-9-]{27,})$/.test(k));if(dictionary)return {type:'object',properties:{},required:[],additionalProperties:entries.reduce((s,[,v])=>merge(s,infer(v)),null)};return {type:'object',properties:Object.fromEntries(entries.map(([k,v])=>[k,infer(v)])),required:entries.map(([k])=>k),additionalProperties:false}}return {type:typeof value==='number'?(Number.isInteger(value)?'integer':'number'):typeof value};}
globalThis.__learnlyContractCapture=async(request,response)=>{
const route=new URL(request.url).pathname;if(!route.startsWith('/api/'))return;const key=request.method+' '+route,shape=shapes[key]||{responses:{}};let input,output;
if(request.method!=='GET'&&request.headers.get('Content-Type')?.includes('application/json')){try{input=await request.json()}catch{}}
if(response.headers.get('Content-Type')?.includes('application/json'))output=await response.clone().json();
if(spec){const operation=spec.paths[route]?.[request.method.toLowerCase()];if(response.status<300&&!operation)throw Error('Undocumented successful operation '+key);if(operation){const schema=operation.responses[response.status]?.content?.['application/json']?.schema;if(output!==undefined&&(!schema||!ajv.validate(schema,output)))throw Error('Response contract '+key+' '+response.status+' '+JSON.stringify(ajv.errors));const req=operation.requestBody?.content?.['application/json']?.schema;if(response.status<300&&input!==undefined&&req&&!ajv.validate(req,input))throw Error('Request contract '+key+' '+JSON.stringify(ajv.errors));}}
if(response.status>=200&&response.status<300&&input!==undefined)shape.request=merge(shape.request,infer(input));if(output!==undefined)shape.responses[response.status]=merge(shape.responses[response.status],infer(output));shapes[key]=shape;fs.writeFileSync(file,JSON.stringify(shapes,null,2)+'\n',{mode:0o600});
};
