const range=n=>Array.from({length:n},(_,i)=>i),pick=a=>a[Math.floor(Math.random()*a.length)]
tests.forEach((t,i)=>{
 t.year=2026-Math.floor((i-(i>=12?1:0))/2)
 t.term=i===11?'Mimořádný':(i-(i>=12?1:0))%2?'Jaro':'Podzim'
 t.name=t.term+' '+t.year
})
function mix(){
 const base=pick(tests),plan=Array(32).fill(base.id)
 const cut=(t,k)=>!t.g.some(([a,b])=>a<=k&&k<b)
 const sig=(t,a,b)=>t.q.slice(a,b).map((x,i)=>(x=='-'?0:x.length)+'-'+t.b[a+i]).sort().join()
 for(let a=0;a<32;){
 let choices=[]
 for(let b=a+1;b<=32;b++){
 if(!cut(base,b))continue
 const pool=tests.filter(t=>cut(t,a)&&cut(t,b)&&sig(t,a,b)==sig(base,a,b))
 if(pool.length>1){choices.push({pool,b});if(choices.length==2)break}
 }
 if(choices.length){
 const {pool,b}=pick(choices)
 plan.fill(pick(pool.filter(t=>t!==base)).id,a,b);a=b
 }else{do{a++}while(!cut(base,a))}
 }
 return new Set(plan).size>1?plan:mix()
}
const get=id=>tests.find(t=>t.id===id)
let db=JSON.parse(localStorage.getItem('matura1')||'{}'),cfg=db.cfg??={clock:true,zoom:100},s,year='',term='',page
function save(){localStorage.setItem('matura1',JSON.stringify(db))}
function apply(){
 document.body.className=(cfg.dark?'dark ':'')+(cfg.blue?'blue':'')
 theme.textContent=cfg.dark?'☀':'☾';night.checked=!!cfg.dark;color.value=cfg.blue?'blue':'green';zoom.value=cfg.zoom;timer.checked=cfg.clock
 document.querySelectorAll('.sheet img').forEach(im=>im.style.width=cfg.zoom+'%')
 save();tick()
}
function toggle(){cfg.dark=!cfg.dark;apply()}
const options=a=>a.map(x=>'<option>'+x+'</option>').join('')
function home(){
 s=null
 app.innerHTML=`<div class="flex" style="margin-bottom:18px"><b id="who"></b><button onclick="editProfile()">Upravit profil</button></div>`+hero.innerHTML+(db[-1]?'<div class="flex bar"><b>Náhodný test · '+count(db[-1])+'/32</b><button onclick="resume(-1)">'+(db[-1].end?'Výsledky':'Pokračovat')+' →</button></div>':'')+
 '<div class="flex bar"><h2>Archiv testů <small id="total"></small></h2><div><select aria-label="Rok" id="yrs" onchange="year=this.value;list()"><option value="">Všechny roky</option>'+options(range(11).map(x=>2026-x))+'</select> <select aria-label="Termín" id="terms" onchange="term=this.value;list()"><option value="">Všechny termíny</option>'+options(['Jaro','Podzim','Mimořádný'])+'</select></div></div><div class="list" id="rows"></div>'
 identify();yrs.value=year;terms.value=term;list();scrollTo(0,0)
}
function list(){
 const arr=tests.filter(t=>(!year||t.year==year)&&(!term||term==t.term))
 total.textContent='('+arr.length+')'
 rows.innerHTML=arr.map(t=>`<button class="row" onclick="resume(${t.id})"><span class="badge ${t.term=='Podzim'?'fall':''}">${t.term=='Podzim'?'❧':'☼'}</span><b>${t.name}</b><small class="meta">32 úloh &nbsp; · &nbsp; 50 bodů</small><span class="space"></span><small>${db[t.id]?db[t.id].end?'Výsledky':count(db[t.id])+'/32':'Spustit'}</small><span class="arrow">→</span></button>`).join('')||'<p style="padding:24px">Pro tuto kombinaci není žádný test.</p>'
}
function count(o){return o.a.filter(x=>x.trim()&&!x.includes('_')).length}
function start(id){
 if(db[id]&&!db[id].end&&!confirm('Nahradit předchozí pokus novým testem?'))return
 if(db[id]?.end)db.past.unshift(db[id])
 db[id]={id,plan:id==-1?mix():Array(32).fill(id),a:Array(32).fill(''),marks:{},i:0,time:0}
 resume(id)
}
function resume(id){if(!db[id])return start(id);s=db[id];show(s.i);scrollTo(0,0)}
function tick(){let el=document.getElementById('clockText');if(el&&s)el.textContent=cfg.clock?'◷ '+Math.floor(s.time/60)+':'+String(s.time%60).padStart(2,'0'):''}
setInterval(()=>{if(s&&!s.end&&!document.hidden){s.time++;tick();if(s.time%5==0)save()}},1000)
function points(i,saved=s){
 let s=saved
 let t=get(s.plan[i]),q=t.q[i],a=s.a[i],b=t.b[i]
 if(q=='-')return s.marks[i]||0
 let ok=[...q].filter((x,j)=>x=='*'||a[j]==x).length
 if(b==2&&q.length==4){if(t.id==121)return ok>=3?2:ok?1:0;if(t.id==114&&i==16||t.id==107&&i==3)return ok>=3?2:ok>=2?1:0;return ok==4?2:ok>=(t.year==2016||t.id==107||t.id==114&&i==3?2:3)?1:0}
 return q.length==b?ok:ok==q.length?b:0
}
function grid(){
 document.getElementById('numbers').innerHTML=range(32).map(j=>`<button class="${s.a[j].trim()&&!s.a[j].includes('_')?'done':''} ${j==s.i?'now':''}" onclick="show(${j})">${j+1}</button>`).join('')
 progressText.textContent=count(s)+'/32 vyplněno'
}
function selectAnswer(j,x){
 const i=s.i,q=get(s.plan[i]).q[i],a=[...(s.a[i]||'_'.repeat(q.length))]
 a[j]=a[j]==x?'_':x;s.a[i]=a.join('');save();answers();grid()
}
function answers(){
 let i=s.i,t=get(s.plan[i]),q=t.q[i],b=t.b[i],a=s.a[i],yn=q.length==4&&b==2
 let choices=yn?['Ano','Ne']:[...('ABCDEF'.slice(0,q.length==1?4:q.length==4?6:5))]
 response.innerHTML=q=='-'?'<textarea aria-label="Odpověď" placeholder="Napiš odpověď…" oninput="s.a[s.i]=this.value;save();grid()" '+(s.end?'readonly':'')+'></textarea>':range(q.length).map(j=>`<div>${q.length>1?'<small>'+(i+1)+'.'+(j+1)+'</small>':''}${choices.map(x=>`<button ${s.end?'disabled':''} class="${a[j]==x[0]?'chosen':''}" onclick="selectAnswer(${j},'${x[0]}')">${x}</button>`).join('')}</div>`).join('')
 if(q=='-')response.firstChild.value=a
 if(s.end){
 response.insertAdjacentHTML('beforeend',q=='-'?`<p>Porovnej odpověď s <a target="_blank" href="pdf/${t.id+(t.id<10?3:2)}.pdf">klíčem CZVV ↗</a> a přiděl body.</p><div>${range(b+1).map(v=>`<button class="${s.marks[i]===v?'chosen':''}" onclick="s.marks[s.i]=${v};show(s.i)">${v}</button>`).join('')}</div>`:`<p>Správně &nbsp; <b>${[...q].map(x=>yn?({A:'Ano',N:'Ne','*':'libovolně'})[x]:x).join(' · ')}</b></p><b>${points(i)} / ${b} b.</b>`)
 }
}
function show(i){
 s.i=i;save()
 let t=get(s.plan[i]),g=t.g.find(([a,b])=>a<=i+1&&i+1<=b),from=g?t.pg[g[0]-1]:t.pg[i]
 let remaining=range(32).filter(j=>get(s.plan[j]).q[j]=='-'&&s.marks[j]==null)
 app.innerHTML=`<div class="flex"><button onclick="home()">← Přehled</button><h2>${s.id==-1?'Náhodný test':t.name}</h2><b id="clockText"></b></div>
 <div class="work"><div><div class="flex"><small>${t.name} · <button onclick="readTest()">Celé zadání</button></small><div><button onclick="change(-1)">‹</button> <small id="pn"></small> <button onclick="change(1)">›</button></div></div><div class="sheet" id="sheet"></div></div>
 <aside>${s.end?`<h2>${range(32).reduce((a,j)=>a+points(j),0)} / 50 bodů</h2>${remaining.length?`<button onclick="show(${remaining[0]})">Dohodnotit otevřené (${remaining.length})</button>`:'<small>Orientační výsledek</small>'}<hr>`:''}
 <div class="flex"><b>Úloha ${i+1}</b><small>${t.b[i]} b.</small></div>
 <p>${g?'Společný text od str. '+(from+1)+' pro úlohy '+g.join('–')+'. ':''}Řeš úlohu č. ${i+1}.</p>
 <div class="answer" id="response"></div>
 <div class="flex"><button onclick="show(${i-1})" ${i?'':'disabled'}>← Zpět</button><button class="primary" onclick="${i<31?'show('+(i+1)+')':s.end?'home()':'finish()'}">${i<31?'Další':s.end?'Přehled':'Vyhodnotit'} →</button></div>
 <hr><small id="progressText"></small><div id="numbers" class="grid"></div>
 <button onclick="${s.end?'start(s.id)':'finish()'}">${s.end?'Nový pokus':'Vyhodnotit test'}</button></aside></div>`
 page=t.pg[i];change(0);answers();grid();tick()
}
function change(d){
 let t=get(s.plan[s.i]);page=Math.min(t.pg.at(-1),Math.max(1,page+d))
 pn.textContent='Str. '+(page+1)+' / '+(t.pg.at(-1)+1)
 sheet.innerHTML=`<img style="width:${cfg.zoom}%" src="pages/${t.id}-${page}.webp" alt="Zadání – strana ${page+1}">`
 sheet.scrollTop=sheet.scrollLeft=0
}
function finish(){if(confirm('Odevzdat test? Vyplněno '+count(s)+' z 32. Odpovědi se uzamknou.')){s.date=Date.now();s.end=true;show(0)}}

db.past??=[]
function editProfile(){
 student.value=db.profile?.name||''
 grade.value=db.profile?.grade||''
 profile.showModal()
}
function register(e){
 e.preventDefault()
 db.profile={name:student.value.trim(),grade:grade.value.trim()}
 save();profile.close()
 if(document.getElementById('who'))identify()
}
function identify(){
 const el=document.getElementById('who')
 if(el&&db.profile)el.textContent=db.profile.name+' · '+db.profile.grade
}
function attempts(){
 return [...db.past,...Object.values(db).filter(o=>o?.end)].sort((a,b)=>(b.date||0)-(a.date||0))
}
function summary(o){
 const pending=range(32).some(i=>get(o.plan[i]).q[i]=='-'&&o.marks[i]==null)
 return {pending,score:range(32).reduce((n,i)=>n+points(i,o),0)}
}
function review(j){s=attempts()[j];show(s.i);scrollTo(0,0)}
function results(){
 s=null
 const all=attempts(),scores=all.map(summary),finals=scores.filter(x=>!x.pending).map(x=>x.score*2)
 const avg=finals.length?Math.round(finals.reduce((a,b)=>a+b)/finals.length)+' %':'–'
 const best=finals.length?Math.max(...finals)+' %':'–'
 app.innerHTML=`<div class="flex"><h2>Historie pokusů</h2><button onclick="home()">← Přehled</button></div><b id="who"></b>
 <div class="stats flex"><div>Odevzdáno<strong>${all.length}</strong></div><div>Průměr<strong>${avg}</strong></div><div>Nejlepší<strong>${best}</strong></div></div>
 <p>${all.length?'Průměr a nejlepší výsledek počítáme z plně ohodnocených testů.':'Po prvním odevzdání tu uvidíš své výsledky.'}</p>
 <div class="list" style="margin-top:20px">${all.map((o,j)=>{
 const {score,pending}=scores[j]
 return `<div class="attempt flex"><div><b>${o.id==-1?'Náhodný test':get(o.id).name}</b><br><small>${o.date?new Date(o.date).toLocaleString('cs-CZ'):'Starší pokus'} · ${Math.floor(o.time/60)} min ${o.time%60} s</small></div><progress max="50" value="${score}"></progress><b>${score}/50 · ${pending?'průběžně':score*2+' %'}</b><button onclick="review(${j})">${pending?'Dohodnotit':'Detail'} →</button></div>`
 }).join('')}</div>`
 identify();scrollTo(0,0)
}
apply();home()
if(!db.profile)editProfile()



function readTest(){
 const t=get(s.plan[s.i])
 original.href='pdf/'+t.id+'.pdf'
 book.innerHTML=range(t.pg.at(-1)).map(j=>'<img loading="lazy" style="width:'+cfg.zoom+'%" src="pages/'+t.id+'-'+(j+1)+'.webp" alt="Strana '+(j+2)+'">').join('')
 reader.showModal()
 book.children[page-1].scrollIntoView({block:'start'})
}
