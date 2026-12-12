const fs=require('fs');
const c=fs.readFileSync('content.js','utf8').replace(/if \(typeof module[^\n]*\n?/,'');
const outs=fs.readFileSync('outs.json','utf8');
const src=fs.readFileSync('index.src.html','utf8');
fs.writeFileSync('index.html',src.replace('/*DATA*/',()=>c+'\nconst OUTS='+outs.replace(/</g,'\\u003c')+';\n'));
