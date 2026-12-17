#!/usr/bin/env node
// Run from the repository root on the owner's Mac. No plaintext is written locally.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';

const magic=Buffer.from('LEARNLY-BACKUP-1\n');
function encrypt(plain,key){
  const iv=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
  const bytes=Buffer.concat([cipher.update(plain),cipher.final()]);
  return Buffer.concat([magic,iv,cipher.getAuthTag(),bytes]);
}
function decrypt(bytes,key){
  if(bytes.length<magic.length+28||!bytes.subarray(0,magic.length).equals(magic))throw Error('Invalid backup envelope');
  const off=magic.length,decipher=crypto.createDecipheriv('aes-256-gcm',key,bytes.subarray(off,off+12));
  decipher.setAuthTag(bytes.subarray(off+12,off+28));
  return Buffer.concat([decipher.update(bytes.subarray(off+28)),decipher.final()]);
}
if(process.argv.includes('--self-test')){
  const key=crypto.randomBytes(32),plain=Buffer.from('Synthetic backup: profile, wallet and private avatar');
  const sealed=encrypt(plain,key);assert.deepEqual(decrypt(sealed,key),plain);
  const corrupt=Buffer.from(sealed);corrupt[corrupt.length-1]^=1;
  assert.throws(()=>decrypt(corrupt,key));assert.throws(()=>decrypt(sealed,crypto.randomBytes(32)));
  assert.throws(()=>decrypt(sealed.subarray(0,20),key));
  console.log('PASS: encrypted round trip; tampered, truncated and wrong-key backups rejected');
  process.exit(0);
}
const mode=process.argv[2];
if(!['create','verify','restore-drill'].includes(mode))throw Error('Usage: node infra/hostlab/offhost-backup.mjs create | verify FILE | restore-drill FILE');
const privateDir=path.resolve('work/private-deploy'),dest=path.join(privateDir,'offhost-backups');
fs.mkdirSync(dest,{recursive:true,mode:0o700});fs.chmodSync(dest,0o700);
const keyPath=path.join(dest,'backup-key.bin');
if(mode==='create'&&!fs.existsSync(keyPath))fs.writeFileSync(keyPath,crypto.randomBytes(32),{mode:0o600,flag:'wx'});
if((fs.statSync(keyPath).mode&0o077)!==0)throw Error('Backup key must be readable only by its owner');
const key=fs.readFileSync(keyPath);assert.equal(key.length,32);
const sshArgs=['-i',path.join(privateDir,'learnly-hostlab-ed25519'),'-o','IdentitiesOnly=yes','-o','BatchMode=yes','-o','StrictHostKeyChecking=yes','-o','UserKnownHostsFile='+path.join(privateDir,'known_hosts'),'root@157.228.75.38'];
function run(program,args,options){try{return execFileSync(program,args,options)}catch{throw Error(program+' backup operation failed; private output withheld')}}
const ssh=(command,input)=>run('ssh',[...sshArgs,command],{input,maxBuffer:128*1024*1024,timeout:180000});
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const tar=(args,input)=>run('tar',args,{input,maxBuffer:128*1024*1024,timeout:30000,env:{...process.env,LC_ALL:'C',LANG:'C'}});
function inspect(plain){
  const names=tar(['-tf','-'],plain).toString().trim().split('\n');
  const stamp=names.find(n=>/^\d{8}T\d{6}Z\/SHA256SUMS$/.test(n))?.split('/')[0];
  if(!stamp)throw Error('Missing dated checksum manifest');
  const allowed=new Set([stamp+'/',stamp+'/postgres.dump',stamp+'/uploads.tar.gz',stamp+'/SHA256SUMS']);
  if(names.some(n=>!allowed.has(n))||names.length!==4)throw Error('Unexpected backup archive members');
  const sums=tar(['-xOf','-',stamp+'/SHA256SUMS'],plain).toString().trim().split('\n');
  assert.equal(sums.length,2);
  for(const name of ['postgres.dump','uploads.tar.gz']){
    const line=sums.find(s=>s.endsWith('  '+name));
    if(!line||!/^([a-f0-9]{64})  /.test(line))throw Error('Invalid checksum entry');
    const bytes=tar(['-xOf','-',stamp+'/'+name],plain);assert.equal(sha(bytes),line.slice(0,64));
    if(name==='postgres.dump')assert.equal(bytes.subarray(0,5).toString(),'PGDMP');
    else tar(['-tzf','-'],bytes); // Check the compressed avatar archive is readable.
  }
  return stamp;
}
let file=process.argv[3],plain,sealed;
if(mode==='create'){
  const output=ssh('/usr/local/sbin/learnly-backup').toString();
  const stamp=output.match(/Backup completed: (\d{8}T\d{6}Z)/)?.[1];
  if(!stamp)throw Error('Server did not confirm backup completion');
  plain=ssh('tar -C /var/backups/learnly -cf - '+stamp);
  assert.equal(inspect(plain),stamp);sealed=encrypt(plain,key);
  file=path.join(dest,stamp+'.learnly.enc');fs.writeFileSync(file,sealed,{mode:0o600,flag:'wx'});
}else{
  const resolved=path.resolve(file||'');
  if(path.dirname(resolved)!==dest||!/^\d{8}T\d{6}Z\.learnly\.enc$/.test(path.basename(resolved)))throw Error('Select a dated backup in the private offhost-backups directory');
  file=resolved;sealed=fs.readFileSync(file);
}
plain=decrypt(fs.readFileSync(file),key);const stamp=inspect(plain);
let restored=false;
if(mode==='restore-drill'){
  const target='/var/backups/learnly/offhost-'+stamp+'-'+crypto.randomBytes(4).toString('hex');
  const command='set -eu; umask 077; mkdir '+target+'; trap "rm -rf -- '+target+'" EXIT; tar -xf - --strip-components=1 -C '+target+'; /usr/local/sbin/learnly-restore-drill '+target+'/postgres.dump';
  const result=ssh(command,plain).toString();
  if(!result.includes('RESTORE_OK'))throw Error('Disposable restore did not confirm success');
  restored=true;
}
const report={at:new Date().toISOString(),mode,backupAt:stamp,encryptedBytes:sealed.length,encryptedSha256:sha(sealed),authenticatedDecryption:true,dumpAndUploadsChecksums:true,offhost:'owner Mac; private encrypted file',disposablePostgresRestore:restored,limits:'Key is separate from the VPS but stored alongside this local copy; no independent recovery server or automatic off-host schedule.'};
fs.writeFileSync(file+'.report.json',JSON.stringify(report,null,2)+'\n',{mode:0o600});
console.log(JSON.stringify(report,null,2));
