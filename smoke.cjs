const fs=require('fs')
for(const id of 'app hero theme night color zoom timer yrs terms total rows progressText response sheet pn'.split(' '))global[id]={style:{},firstChild:{},insertAdjacentHTML(){}}
global.profile={showModal(){},close(){}}
global.student={};global.grade={}
let stored
global.localStorage={getItem(){return stored},setItem(k,v){stored=v}}
global.document={body:{},getElementById(){return {}},querySelectorAll(){return []}}
global.scrollTo=global.setInterval=()=>{}
global.confirm=()=>true
eval(fs.readFileSync('data.js','utf8')+fs.readFileSync('app.js','utf8')+`
student.value='Alex';grade.value='4.A';register({preventDefault(){}})
if(JSON.parse(stored).profile.grade!='4.A')throw Error('profile')
for(let t of tests){
 start(t.id)
 for(let i=0;i<32;i++){
 show(i)
 if(t.q[i]=='-'){s.a[i]='text';s.marks[i]=t.b[i]}
 else [...t.q[i]].forEach((x,j)=>selectAnswer(j,x))
 }
 finish()
 if(range(32).reduce((a,i)=>a+points(i),0)!=50)throw Error(t.name)
 for(let i=0;i<32;i++)show(i)
 home()
}
start(0);finish();results()
if(attempts().length!=24||!summary(attempts()[0]).pending||summary(attempts()[1]).score!=50)throw Error('history')
review(1);home();db=JSON.parse(stored);results()
if(attempts().length!=24)throw Error('reload')
start(-1);toggle();home();resume(-1);console.log('OK')
`)


