// ===== Engine =====
const SK='mekong-sim-v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CHANGE=['unlock','reset','mfa','addg','remg','disable','enable','move','revoke','mustchange'];
let S=null;
const UI={view:'queue',no:null,q:'',ou:'All'};

function newState(){return {v:1,nextNo:1001,shiftsDone:0,shift:null,tix:{},ad:freshAD(),results:[],kb:[],
  mgr:[{id:'welcome',from:'Vannak Sok, IT Manager',date:'Day 0',read:false,text:'Welcome to Mekong Freight, Chan! 👋\n\nYou start on the Help Desk (Level 1). Before your first shift, please read three articles in the Knowledge Base: Impact, urgency & priority; Identity verification; and Writing to users.\n\nEvery change you make in Active Directory or Microsoft 365 must be done against a ticket, just like at any real company. I review your written replies every week, and after about 30 good tickets we\'ll talk about your promotion.\n\n— Vannak'}],
  outbox:[],updatedAt:0,active:null,lastSummary:null,promo:null}}
function load(){try{const v=JSON.parse(localStorage.getItem(SK));if(v&&v.v===1)return v}catch(e){}return newState()}
function save(){S.updatedAt=Date.now();try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}schedSync()}
const clockStr=m=>{const t=8*60+Math.round(m);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
const U=sam=>S.ad.users[sam];
const nm=sam=>{const u=U(sam);return u?u.first+' '+u.last:sam};
const inits=sam=>{const u=U(sam);return u?(u.first[0]+u.last[0]):'?'};
const T=i=>TIX[i.def];
const nowT=()=>S.shift?S.shift.clock:0;

function pickUser(def,taken){
  const ok=def.pool.filter(s=>{const u=U(s);return u&&u.enabled&&u.ou!=='Disabled Users'&&!taken.includes(s)&&!(def===TIX.access&&(u.groups.includes('Finance-Share-RO')||u.groups.includes('Finance-Share')))});
  return ok.length?ok[Math.floor(Math.random()*ok.length)]:null;
}
function startShift(training){
  const n=S.shiftsDone;let plan;
  if(training){plan={name:'Training shift with Mony',training:true,arr:[{d:'lockout',at:0,u:'leakhena.ros'},{d:'forgot',at:4,u:'sokun.vann'},{d:'access',at:9,u:'ratha.kim'}]};S.shift={no:0,name:plan.name,training:true,clock:0,arr:plan.arr.map(a=>({...a,done:false})),tix:[]};tick();save();return}
  if(n<SHIFTS.length)plan={name:SHIFTS[n].name,arr:SHIFTS[n].t.map(([d,at])=>({d,at,u:TIX[d].user}))};
  else{const pool=[...REPEATS].sort(()=>Math.random()-.5);const taken=[];const arr=[];const ats=[0,6,14,22];
    for(const d of pool){if(arr.length>=4)break;const u=pickUser(TIX[d],taken);if(!u)continue;taken.push(u);arr.push({d,at:ats[arr.length],u})}
    plan={name:'Day '+(n+1),arr}}
  S.shift={no:n+1,name:plan.name,clock:0,arr:plan.arr.map(a=>({...a,done:false})),tix:[]};
  tick();save();
}
function spawn(a){
  const def=TIX[a.d];const u=U(a.u);
  const i={no:S.nextNo++,def:a.d,user:a.u,arrive:a.at,training:!!S.shift.training,hints:0,status:'new',triage:null,log:[],acts:[],asked:[],verify:null,tools:[],approval:null,outcome:null,temps:[]};
  def.setup&&def.setup(u,S.ad);
  i.log.push({t:a.at,k:'msg',who:a.u,txt:def.body(u)});
  S.tix[i.no]=i;S.shift.tix.push(i.no);a.done=true;
  if(a.at>0)toast(`New request ${tk(i.no)} from ${u.first}`);
}
function tick(){
  if(!S.shift)return;const c=S.shift.clock;
  S.shift.arr.forEach(a=>{if(!a.done&&a.at<=c)spawn(a)});
  S.shift.tix.forEach(no=>{const i=S.tix[no];const ap=i.approval;
    if(ap&&!ap.answered&&ap.due<=c){ap.answered=true;const def=T(i);
      if(ap.ok){ap.got=true;i.log.push({t:ap.due,k:'msg',who:ap.by,txt:def.approval.text(U(i.user))});}
      else if(def.approval){i.log.push({t:ap.due,k:'msg',who:ap.by,txt:`I'm not the right person to approve this. Please check who owns it (see the Knowledge base).`});}
      else i.log.push({t:ap.due,k:'msg',who:ap.by,txt:`Why do you need my approval for this? Please just fix it.`});
      if(i.status==='pending')i.status='open';toast(`${tk(i.no)}: reply from ${U(ap.by).first}`);}
  });
}
function adv(m){S.shift.clock+=m;tick()}
function nextEvent(){if(!S.shift)return null;const c=S.shift.clock;const ts=[];
  S.shift.arr.forEach(a=>{if(!a.done)ts.push(a.at)});
  S.shift.tix.forEach(no=>{const ap=S.tix[no].approval;if(ap&&!ap.answered)ts.push(ap.due)});
  const f=ts.filter(t=>t>c);return f.length?Math.min(...f):null}
function actionable(){return S.shift&&S.shift.tix.some(no=>['new','open'].includes(S.tix[no].status))}
function shiftComplete(){return S.shift&&S.shift.arr.every(a=>a.done)&&S.shift.tix.every(no=>S.tix[no].status==='closed')}

const vOK=i=>['callback','manager'].includes(i.verify);
function act(i,a,u,x){i.acts.push({a,u,x,t:nowT(),vOK:vOK(i),apOK:!!(i.approval&&i.approval.got)})}
function sys(i,txt){i.log.push({t:nowT(),k:'sys',txt})}

// ----- grading -----
function commScore(i){
  const o=i.outcome,u=U(i.user),lines=[];let p=0;const rep=(o.reply||'').trim();
  const words=s=>s.split(/\s+/).filter(Boolean).length;
  if(o.type==='resolve'){
    const w=words(rep);if(w>=20)p+=5;else if(w>=10)p+=2;else lines.push('Reply is very short — say what you did and what they should do.');
    if(u&&new RegExp('\\b'+u.first+'\\b','i').test(rep))p+=3;else lines.push(`Greet them by name ("Hi ${u?u.first:''}").`);
    if(/\b(i've|i have|i|we've|we have|we)\b[^.]{0,30}\b(unlocked|reset|added|created|disabled|enabled|cleared|restarted|installed|archived|removed|moved|checked|cleaned|set up|turned)\b/i.test(rep))p+=4;else lines.push('Say what you did ("I\'ve unlocked…").');
    if(/let me know|reply|get back|contact|call (me|us)|reach|still (not|isn)/i.test(rep))p+=3;else lines.push('End with "let me know if…" so they can come back.');
  }else{
    const n=(o.note||'').trim();const w=words(n);
    if(w>=20)p+=5;else if(w>=10)p+=2;else lines.push('Escalation note too short: who, what, since when, impact, what you tried.');
    if(/tried|checked|confirmed|cleared|restarted|asked|verified|pinged|called/i.test(n))p+=3;else lines.push('Say what you already tried, so the next team doesn\'t repeat it.');
    if(/users?|people|staff|affected|whole|all|everyone|deadline|customers|branch|only/i.test(n))p+=2;else lines.push('State the impact (how many people, any deadline).');
    if(words(rep)>=8){p+=3;if(u&&new RegExp('\\b'+u.first+'\\b','i').test(rep))p+=2;else lines.push('Greet the user by name in your update.')}
    else lines.push('Also update the user: tell them who is handling it now.');
  }
  return {p:Math.min(15,p),lines};
}
function grade(i){
  const def=T(i),u=U(i.user),ad=S.ad,L=[];let sc=0;const sec=[];
  const add=(ok,pts,max,txt)=>{L.push({ok,pts,max,txt});sc+=pts};
  if(i.triage){const tr=i.triage;const tOk=(def.typeOk||[def.type]).includes(tr.type);add(tOk,tOk?5:0,5,tOk?`Type: ${tr.type}`:`Type: you chose ${tr.type||'—'} — better: ${def.type}`);
    const cOk=tr.cat===def.cat;add(cOk,cOk?5:0,5,cOk?`Category: ${def.cat}`:`Category: you chose "${tr.cat}" — better: "${def.cat}"`);
    const p=+tr.pri,pOk=def.priOk.includes(p),d=Math.min(...def.priOk.map(x=>Math.abs(x-p)));const pp=pOk?15:d===1?7:0;
    add(pOk,pp,15,pOk?`Priority P${p} ${PNAME[p]} (Impact ${tr.imp||'?'} × Urgency ${tr.urg||'?'})`:`Priority: you got P${p} (Impact ${tr.imp||'?'} × Urgency ${tr.urg||'?'}) — expected P${def.priOk.join(' or P')}`);}
  else add(false,0,25,'Never categorised (type, category, impact, urgency)');
  def.checks.forEach(([pts,txt,f])=>{let ok=false;try{ok=!!f(i,u,ad)}catch(e){}add(ok,ok?pts:0,pts,txt)});
  const exp=def.expect||'resolve',o=i.outcome;let op=0,ot='';
  if(exp==='resolve'){if(o.type==='resolve'){op=(o.code||'').startsWith('Not Solved')?5:15;ot=(o.code||'').startsWith('Not Solved')?'Closed as Not Solved — this was fixable':'Resolved it yourself'}else{op=3;ot=`Reassigned to ${o.team} — you could have fixed this yourself`}}
  else{if(o.type==='escalate'&&o.team===exp){op=15;ot=`Reassigned to the right group (${exp})`}else if(o.type==='escalate'){op=5;ot=`Reassigned to ${o.team} — should be ${exp}`}else{op=0;ot=`Resolved it yourself — this needed ${exp}`}}
  add(op===15,op,15,ot);
  const cm=commScore(i);add(cm.p>=12,cm.p,15,'Communication');
  // unrelated accounts
  const mine=[i.user,def.target].filter(Boolean);
  if(i.acts.some(x=>x.u&&!mine.includes(x.u)&&x.a!=='create'&&x.a!=='mbxview'&&!x.a.startsWith('tool'))){add(false,-10,0,'Changed an account not related to this ticket');}
  if(i.hints&&!i.training)add(false,-Math.min(15,i.hints*3),0,`Asked Mony for help ×${i.hints}`);
  // SLA
  const took=i.closeT-i.arrive,target=SLA[def.pri];const slaOk=took<=target;
  if(!slaOk)add(false,-10,0,`Missed the SLA (${took} min, target ${target})`);
  // critical
  if(!def.noVerify&&i.acts.some(x=>CHANGE.includes(x.a)&&!x.vOK))sec.push('Changed an account before verifying identity');
  const txt=(o.reply||'')+' '+(o.note||'')+' '+i.log.filter(l=>l.k==='note').map(l=>l.txt).join(' ');
  if(i.temps.some(t=>txt.includes(t)))sec.push('Wrote a password in the ticket/reply');
  (def.crit||[]).forEach(([t,f])=>{try{if(f(i,u,ad))sec.push(t)}catch(e){}});
  sc=Math.max(0,Math.min(100,sc));if(sec.length)sc=Math.min(sc,40);
  return {score:sc,lines:L,sec,slaOk,took,target,tips:cm.lines};
}
function closeTicket(i,outcome){
  adv(3);i.outcome=outcome;i.closeT=nowT();i.status='closed';
  const g=grade(i);i.grade=g;
  const r={no:i.no,def:i.def,user:i.user,score:g.score,sla:g.slaOk,sec:g.sec.length>0,secWhy:g.sec,pri:i.triage?+i.triage.pri:null,cat:i.triage?i.triage.cat:null,
    outcome:outcome.type==='resolve'?'resolved ('+(outcome.code||'')+')':'reassigned: '+outcome.team,type:i.triage?i.triage.type:null,reply:outcome.reply||'',note:outcome.note||'',shift:S.shift.no,date:new Date().toISOString().slice(0,10),took:g.took};
  if(!i.training){S.results.push(r);S.outbox.push({k:'result',id:String(i.no),data:r});}
  if(S.active===i.no)S.active=null;save();
  showDebrief(i);
}
function endShift(){
  if(S.shift.training){const keep=new Set();Object.keys(S.tix).forEach(k=>{if(S.tix[k].training)delete S.tix[k]});S.shift=null;S.active=null;S.trained=true;save();sheet(`<div class="shh"><h3>Training done</h3>${X}</div><p>Mony: "Nice. You've seen the 5 steps: read, categorise, check, fix, close. From now on you're on your own, but you can still tap <b>Ask Mony</b> on any request (costs 3 points)."</p><button class="pri-btn" data-a="close">Back to requests</button>`);render();return}
  const rs=S.results.filter(r=>r.shift===S.shift.no);const avg=rs.length?Math.round(rs.reduce((a,r)=>a+r.score,0)/rs.length):0;
  S.lastSummary={no:S.shift.no,name:S.shift.name,n:rs.length,avg,sla:rs.filter(r=>r.sla).length,sec:rs.filter(r=>r.sec).length};
  S.outbox.push({k:'shift',id:'shift-'+S.shift.no,data:{...S.lastSummary,date:new Date().toISOString()}});
  // archive closed tickets of old shifts to keep state small
  const keep=new Set(S.shift.tix);Object.keys(S.tix).forEach(k=>{if(!keep.has(+k))delete S.tix[k]});
  S.shiftsDone++;S.shift=null;S.active=null;save();showSummary();
}

// ----- promotion -----
function promo(){
  const R=S.results,last15=R.slice(-15),last10=R.slice(-10);
  const avg=last15.length?Math.round(last15.reduce((a,r)=>a+r.score,0)/last15.length):0;
  const sla=R.length?Math.round(100*R.filter(r=>r.sla).length/R.length):0;
  const kbOk=S.kb.filter(k=>k.approved).length;
  return [
   {t:'Tickets closed',v:R.length,goal:30,ok:R.length>=30,show:`${R.length} / 30`},
   {t:'Average score (last 15)',v:avg,goal:80,ok:R.length>=15&&avg>=80,show:R.length?`${avg} / 80`:'—'},
   {t:'SLA met',v:sla,goal:90,ok:R.length>=10&&sla>=90,show:R.length?`${sla}% / 90%`:'—'},
   {t:'No security incidents (last 10)',ok:R.length>=10&&!last10.some(r=>r.sec),show:last10.some(r=>r.sec)?'✘ incident':R.length>=10?'✔ clean':'—'},
   {t:'Knowledge articles approved',v:kbOk,goal:3,ok:kbOk>=3,show:`${kbOk} / 3`},
  ];
}

// ===== Sync (online → private database) =====
let db=null,syncT=null,syncing=false,syncState='offline';
function setSync(s){if(window.MekongSync&&MekongSync.on()){const el=$('#sync');if(el){el.dataset.s={ok:'ok',busy:'busy',pending:'pending',off:'offline',error:'pending'}[MekongSync.state]||'offline';el.title=MekongSync.label()}return}syncState=s;const el=$('#sync');if(el){el.dataset.s=s;el.title={offline:'Offline – saved on this device',pending:'Will sync when online',ok:'Synced',busy:'Syncing…'}[s]}}
function schedSync(){setSync(db&&navigator.onLine?'pending':'offline');clearTimeout(syncT);syncT=setTimeout(flush,2500)}
async function flush(){
  if(!db||syncing||!navigator.onLine){setSync(db?'pending':'offline');return}
  syncing=true;setSync('busy');
  try{
    while(S.outbox.length){const it=S.outbox[0];
      if(it.k==='result')await db.doc('results/r'+it.id).set(it.data);
      else if(it.k==='shift')await db.doc('shifts/'+it.id).set(it.data);
      else if(it.k==='kb')await db.doc('kb/'+it.id).set(it.data);
      else if(it.k==='promo')await db.doc('promo/request').set(it.data);
      S.outbox.shift();try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}}
    await db.doc('sim/state').set({updatedAt:S.updatedAt,json:JSON.stringify(S)});
    setSync('ok');
  }catch(e){setSync('pending')}
  syncing=false;
}
async function pull(){
  if(!db)return;
  try{const snap=await db.doc('sim/state').get();
    if(snap.exists&&!(snap.metadata&&snap.metadata.fromCache)){const d=snap.data();
      if(d.updatedAt>S.updatedAt&&d.json){const v=JSON.parse(d.json);if(v&&v.v===1){S=v;try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}render();toast('Progress loaded from your other device')}}}}catch(e){}
  try{const q=await db.collection('manager').get();let n=0;
    q.docs.forEach(d=>{const m=d.data();const id='m-'+d.id;if(!S.mgr.find(x=>x.id===id)){S.mgr.push({id,from:String(m.from||'Vannak Sok, IT Manager'),date:String(m.date||''),text:String(m.text||''),read:false});n++}});
    if(n){try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}render();toast('New message from your manager')}}catch(e){}
  try{const q=await db.collection('kb').get();let ch=0;
    q.docs.forEach(d=>{const m=d.data();const k=S.kb.find(x=>x.id===d.id);if(k&&(k.approved!==!!m.approved||(m.feedback&&k.feedback!==m.feedback))){k.approved=!!m.approved;k.feedback=m.feedback?String(m.feedback):'';ch++}});
    if(ch){try{localStorage.setItem(SK,JSON.stringify(S))}catch(e){}render();toast('Your manager reviewed a knowledge article')}}catch(e){}
  flush();
}
