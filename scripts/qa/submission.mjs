// Repository packaging checks; deliberately not a course-compliance or grading assertion.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const required=[
  'README.md','AGENTS.md','REQUIREMENTS_STATUS.md','CHANGELOG.md','github-link.txt','.env.example',
  'docs/course-requirements.md','docs/submission/README.md','docs/submission/EVIDENCE_INDEX.md',
  'docs/submission/commit-audit.json','docs/submission/artifact-manifest.json',
  'docs/product/cusdev-script.md','docs/product/cusdev-log.md','docs/product/cusdev-synthesis.md',
  'docs/product/office-hours.md','docs/product/ceo-review.md','docs/product/design-review.md','docs/product/eng-review.md',
  'docs/product/research-provenance.md','docs/product/gstack-review.md','docs/product/unit-economics.md',
  'docs/specs/PRD.md','docs/specs/ARCHITECTURE.md','docs/specs/DATA_MODEL.md','openapi.yaml',
  'docs/agents/GRAPH.md','docs/agents/SKILLS_INVENTORY.md','docs/agents/PHONE_DELIVERY.md',
  'docs/load-testing/REPORT.md','docs/load-testing/evidence/corrected-summary.json',
  'docs/infra/tls-proof.png','docs/infra/evidence/ssl-labs.json',
  'docs/infra/domain-https.md','docs/infra/evidence/domain-live.json','docs/infra/evidence/domain-public.json',
  'docs/infra/backup-restore-drill.md','docs/infra/postmortem-01.md','docs/infra/RUNBOOKS.md','docs/infra/finops.md',
  'presentation/README.md','presentation/final_presentation.pdf','presentation/final_presentation.pptx',
  'presentation/product-info.md','presentation/dev-info.md','presentation/infra-info.md',
  'presentation/product-info.pdf','presentation/dev-info.pdf','presentation/infra-info.pdf',
  'presentation/speaking-notes-en.md','presentation/speaking-notes-simple-en.md'
];
for(const file of required){assert.ok(fs.existsSync(file),`Missing ${file}`);assert.ok(fs.statSync(file).size>0,`Empty ${file}`);}
assert.equal(fs.readFileSync('github-link.txt','utf8').trim(),'https://github.com/240103126-beep/Learnly');
const entrypoints=['README.md','REQUIREMENTS_STATUS.md','docs/submission/README.md','docs/submission/EVIDENCE_INDEX.md','presentation/README.md','docs/infra/domain-https.md'];
for(const file of entrypoints){
  const text=fs.readFileSync(file,'utf8');
  for(const match of text.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)){
    const target=match[1];
    if(/^(https?:|mailto:|#)/.test(target))continue;
    const relative=decodeURIComponent(target.split('#')[0]);
    assert.ok(fs.existsSync(path.resolve(path.dirname(file),relative)),`Broken link in ${file}: ${target}`);
  }
}
const manifest=JSON.parse(fs.readFileSync('docs/submission/artifact-manifest.json','utf8'));
assert.ok(manifest.artifacts.length>=10);
for(const item of manifest.artifacts){
  const bytes=fs.readFileSync(item.path);
  assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),item.sha256,`Stale artifact hash: ${item.path}`);
  assert.equal(bytes.length,item.bytes);
  if(item.path.endsWith('.pdf'))assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
  if(item.path.endsWith('.pptx'))assert.equal(bytes.subarray(0,2).toString(),'PK');
}
const script=fs.readFileSync('presentation/speaking-notes-simple-en.md','utf8');
assert.equal([...script.matchAll(/^## Slide \d+/gm)].length,11);
const audit=JSON.parse(fs.readFileSync('docs/submission/commit-audit.json','utf8'));
assert.equal(audit.timezoneInterpretation,'Asia/Almaty');
assert.ok(audit.commits.length>0);
console.log(`PASS submission: ${required.length} required paths, grading-entry links and ${manifest.artifacts.length} artifact hashes. This is packaging validation, not a grade or full rubric compliance.`);
