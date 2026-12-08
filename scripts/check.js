const fs=require('fs'),d='www/papers/';let bad=0;
for(const p of JSON.parse(fs.readFileSync(d+'index.json'))){
  JSON.parse(fs.readFileSync(d+p.file)).questions.forEach((q,i)=>{
    const ok=q.text&&(q.type==='num'?q.answer!==''&&Number.isFinite(Number(q.answer)):q.type==='mcq'&&q.options?.length===4&&[0,1,2,3].includes(q.answer));
    if(!ok){bad++;console.log(p.file,'question',i+1,'is invalid')}
  });
}
console.log(bad?bad+' problems':'All papers OK');process.exit(bad?1:0);
