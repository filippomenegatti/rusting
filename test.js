const fs=require('fs'),cp=require('child_process');
const {LESSONS,PROJECTS}=require('./content.js');
const strip=c=>c.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*/g,m=>m[0]=='"'?m:'');
const items=[...LESSONS.map(l=>({...l,key:l.id})),...PROJECTS.flatMap(p=>p.steps.map((s,i)=>({...s,key:p.id+'-'+(i+1)})))];
const outs={};
for(const it of items){
  const d=require('os').tmpdir()+'/rust-scrivendo/'+it.key; fs.mkdirSync(d,{recursive:true});
  fs.writeFileSync(d+'/m.rs',it.solution);
  try{cp.execSync(`rustc --edition 2021 -o ${d}/m ${d}/m.rs 2>&1`)}catch(e){console.log('COMPILE FAIL',it.key,e.stdout+'');continue}
  const o=cp.execSync(d+'/m').toString().replace(/\n$/,'');
  outs[it.key]=o;
  if(it.out && it.out!==o) console.log('OUT MISMATCH',it.key,JSON.stringify(o),JSON.stringify(it.out));
  if(!it.out) console.log('OUT for',it.key,'\n'+o);
  const sc=strip(it.solution), st=strip(it.starter);
  it.checks.forEach(([re,l])=>{ if(!re.test(sc)) console.log('SOL FAILS',it.key,l); });
  if(it.checks.every(([re])=>re.test(st))) console.log('STARTER PASSES ALL',it.key);
  fs.writeFileSync(d+'/s.rs',it.starter);
  try{cp.execSync(`rustc --edition 2021 -o ${d}/s ${d}/s.rs 2>&1`); console.log('starter compiles',it.key)}catch(e){}
}
fs.writeFileSync('outs.json',JSON.stringify(outs,null,1));
