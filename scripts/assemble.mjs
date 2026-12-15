import fs from 'node:fs';
const html=fs.readFileSync('web/index.html','utf8').replace('/*STYLE*/',fs.readFileSync('web/style.css','utf8')).replace('/*SCRIPT*/',fs.readFileSync('web/app.js','utf8'));
fs.writeFileSync('worker/index.js','const PAGE = '+JSON.stringify(html)+';\n'+fs.readFileSync('worker/backend.js','utf8'));
