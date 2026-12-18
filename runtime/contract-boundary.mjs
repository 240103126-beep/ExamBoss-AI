import fs from 'node:fs';import Ajv from 'ajv/dist/2020.js';
const spec=JSON.parse(fs.readFileSync(new URL('../openapi.yaml',import.meta.url),'utf8')),ajv=new Ajv({strict:false,validateFormats:false}),cache=new Map();
for(const[k,s]of Object.entries(spec.components.schemas))ajv.addSchema(s,'#/components/schemas/'+k);
function validator(key,schema){if(!schema)return null;if(!cache.has(key))cache.set(key,ajv.compile(schema));return cache.get(key)}
export function validRequest(route,method,body){const op=spec.paths[route]?.[method.toLowerCase()];if(!op)return !spec.paths[route];const schema=op.requestBody?.content?.['application/json']?.schema,check=validator(method+' '+route+' request',schema);return !check||check(body)}
export function validResponse(route,method,status,body){const op=spec.paths[route]?.[method.toLowerCase()];if(!op)return true;const schema=op.responses[status]?.content?.['application/json']?.schema,check=validator(method+' '+route+' '+status,schema);return !!check&&check(body)}
