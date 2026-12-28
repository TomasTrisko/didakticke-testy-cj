const fs=require('fs')
eval(fs.readFileSync('data.js','utf8')+fs.readFileSync('app.js','utf8').split('let db')[0]+`
for(let t of tests){
 if(t.q.length!=32||t.pg.length!=32||t.b.reduce((a,b)=>a+b)!=50||t.q.filter(x=>x=='-').length!=5)throw Error(t.name)
 for(let p of t.pg)if(!fs.existsSync('pages/'+t.id+'-'+p+'.webp'))throw Error(t.name)
}
for(let n=0;n<1000;n++){
 let a=mix()
 if(a.reduce((b,id,i)=>b+get(id).b[i],0)!=50||a.filter((id,i)=>get(id).q[i]=='-').length!=5)throw Error()
 a.forEach((id,i)=>get(id).g.forEach(([l,r])=>{if(i>=l-1&&i<r&&a.slice(l-1,r).some(x=>x!=id))throw Error()}))
}
console.log('OK')
`)
