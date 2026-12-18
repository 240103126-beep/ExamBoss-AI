// Read-only public checks. No auth tokens, cookies or private response bodies are retained.
import fs from 'node:fs';
import tls from 'node:tls';
import {resolve4} from 'node:dns/promises';
import assert from 'node:assert/strict';

const host='learnly.kz', base=`https://${host}`;
const redirects=[];
for(const url of [`http://${host}/`,`https://www.${host}/`,'https://nurmakhanulyadil.hlab.kz/']){
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(15000)});
  assert.ok([301,308].includes(response.status),`${url}: redirect expected`);
  assert.equal(response.headers.get('location'),`${base}/`);
  redirects.push({url,status:response.status,location:response.headers.get('location')});
  await response.body?.cancel();
}
const response=await fetch(`${base}/health/ready`,{signal:AbortSignal.timeout(15000)});
assert.equal(response.status,200);
assert.equal((await response.json()).ok,true);
const headers={};
for(const name of ['strict-transport-security','x-content-type-options','x-frame-options','content-security-policy']){
  headers[name]=response.headers.get(name);
}
assert.match(headers['strict-transport-security']||'',/max-age=31536000/);
const certificates=[];
for(const name of [host,`www.${host}`]){
  const certificate=await new Promise((resolve,reject)=>{
    const socket=tls.connect({host:name,port:443,servername:name,rejectUnauthorized:true},()=>{
      const c=socket.getPeerCertificate();
      resolve({host:name,trusted:socket.authorized,protocol:socket.getProtocol(),subjectAltName:c.subjectaltname,issuer:c.issuer.O,validFrom:c.valid_from,validTo:c.valid_to,fingerprint256:c.fingerprint256});
      socket.end();
    });
    socket.setTimeout(15000,()=>socket.destroy(new Error('TLS timeout')));
    socket.on('error',reject);
  });
  assert.equal(certificate.trusted,true);
  certificates.push(certificate);
}
const addresses=await resolve4(host);
assert.ok(addresses.includes('157.228.75.38'));
const evidence={checkedAt:new Date().toISOString(),base,dns:{A:addresses},readiness:{status:response.status,ok:true},headers,redirects,certificates,source:'scripts/qa/verify-domain.mjs',limits:['This public check does not establish an SSL Labs grade or prove a future renewal.','Caddy automatic certificate management is configured; a future renewal has not yet occurred.']};
if(process.argv.includes('--write'))fs.writeFileSync('docs/infra/evidence/domain-public.json',JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify(evidence,null,2));
