// ===== Events =====
const val=id=>{const e=$('#'+id);return e?e.value:''};
function calcPri(){const a=val('fimp'),b=val('furg');return a&&b?PRIO[a+'-'+b]:null}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a],[data-v]');if(!b||b.disabled)return;
  if(b.dataset.v){go(b.dataset.v);return}
  const a=b.dataset.a,d=b.dataset;const i=UI.no?S.tix[UI.no]:null;
  switch(a){
  case 'close':closeSheet();render();break;
  case 'clockin':startShift();render();toast('Shift started. Good luck!');break;
  case 'syncsetup':sheet(`<div class="shh"><h3>Set up sync</h3>${X}</div>
    <p>Do this once on each device. It takes 3 minutes the first time.</p>
    <ol class="steps"><li>On GitHub: <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>. Or open <b>github.com/settings/personal-access-tokens/new</b></li>
    <li>Name: <b>mekong-sync</b> · Expiration: <b>1 year</b></li><li>Repository access: <b>Only select repositories → mekong-it-save</b></li>
    <li>Permissions → Repository permissions → <b>Contents: Read and write</b></li><li>Generate token → copy it → paste it below</li></ol>
    <label>Sync key (your token)<input id="tok" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…"></label>
    <p class="k">It's saved only on this device and only opens your private save repo. Save a copy in your password manager for your other device.</p>
    <p id="terr" class="bad"></p><button class="pri-btn" data-a="doconnect">Connect</button>`);break;
  case 'doconnect':{const b=$('[data-a=doconnect]');b.disabled=true;b.textContent='Connecting…';MekongSync.connect(val('tok')).then(err=>{if(err){$('#terr').textContent=err;b.disabled=false;b.textContent='Connect'}else{closeSheet();render();toast('Sync is on ✅')}});break}
  case 'syncnow2':MekongSync.syncNow().then(()=>{render()});toast('Syncing…');break;
  case 'syncoff':MekongSync.disconnect();render();toast('Sync turned off on this device');break;
  case 'train':startShift(true);render();toast('Training started. Open the first ticket.');break;
  case 'playbooks':playbooks();break;
  case 'hint':{const st=guideSteps(i);const n=st.findIndex(s=>!s.tip&&!s.done);if(n<0)break;if(i.hintIx===n&&!st[n].done){toast('Mony already told you: see the card above');break}i.hintIx=n;i.hints=(i.hints||0)+1;sys(i,'🧑‍💼 Asked Mony for the next step');save();render();$('#main').scrollTop=0;break}
  case 'open':UI.no=+d.no;UI.edit=false;if(S.tix[UI.no].status!=='closed')S.active=UI.no;go('ticket');break;
  case 'back':go('queue');break;
  case 'skip':{const ne=nextEvent();if(ne!==null){S.shift.clock=ne;tick();save();render()}break}
  case 'endshift':endShift();break;
  case 'triage':{const t=val('ftype'),c=val('fcat'),p=calcPri();if(!t||!c||!p){toast('Fill in Type, Category, Impact and Urgency');break}
    const first=!i.triage;i.triage={type:t,cat:c,imp:+val('fimp'),urg:+val('furg'),pri:p};if(i.status==='new')i.status='open';UI.edit=false;
    sys(i,`${first?'Categorised':'Updated'}: ${t} · ${c} · Impact ${i.triage.imp} · Urgency ${i.triage.urg} → P${p} ${PNAME[p]} · State: In Progress`);adv(1);save();render();break}
  case 'retriage':UI.edit=true;render();break;
  case 'contact':{const u=U(d.u);sheet(`<div class="shh">${av(d.u,1)}<div><h3>${esc(u.first+' '+u.last)}</h3><span class="k">${esc(u.title)}</span></div>${X}</div>
    <div class="sec"><div class="kv"><span>Department</span><b>${esc(u.dept)}</b></div><div class="kv"><span>Office</span><b>${esc(u.ou)}</b></div><div class="kv"><span>Directory phone</span><b>${esc(u.phone)}</b></div><div class="kv"><span>Manager</span><b>${u.mgr?esc(nm(u.mgr)):'—'}</b></div><div class="kv"><span>Computer</span><b>${esc(u.pc)}</b></div></div>`);break}
  case 'ask':askSheet();break;
  case 'askq':{const n=+d.n,q=T(i).ask[n];i.asked.push(n);i.log.push({t:nowT(),k:'me',txt:q[0]});adv(3);i.log.push({t:nowT(),k:'msg',who:i.user,txt:q[1]});save();closeSheet();render();break}
  case 'verify':verifySheet();break;
  case 'ver':doVerify(d.c);break;
  case 'toAD':S.active=i.no;UI.q=T(i).target?(U(T(i).target)?T(i).target:''):U(i.user).first;UI.ou='All';go('dir');break;
  case 'to365':S.active=i.no;UI.cq=U(T(i).target||i.user)?U(T(i).target||i.user).first:'';go('m365');break;
  case 'rtools':toolSheet();break;
  case 'tool':doTool(d.k);break;
  case 'approval':approvalSheet();break;
  case 'appr':doApproval(d.u);break;
  case 'note':noteSheet();break;
  case 'savenote':{const t=val('nt').trim();if(!t)break;i.log.push({t:nowT(),k:'note',txt:t});adv(1);save();closeSheet();render();break}
  case 'resolve':if(!i.triage)toast('Tip: categorise before closing — it counts.');resolveSheet();break;
  case 'tpl':fillTpl(d.k,+d.n,d.t);break;
  case 'doresolve':{if(/\[[^\]]*\]/.test(val('rep')+val('rnotes'))){toast('Fill in the [brackets] first');break}const r=val('rep').trim(),n=val('rnotes').trim(),code=val('rcode');if(r.length<5||n.length<3){toast('Fill in resolution notes and a comment to the caller');break}
    i.log.push({t:nowT(),k:'me',txt:r});i.log.push({t:nowT(),k:'note',txt:`Resolved – ${code}: ${n}`});closeSheet();closeTicket(i,{type:'resolve',code,reply:r,note:n});break}
  case 'escalate':escalateSheet();break;
  case 'doescalate':{if(/\[[^\]]*\]/.test(val('enote')+val('erep'))){toast('Fill in the [brackets] first');break}const t=val('team'),n=val('enote').trim(),r=val('erep').trim();if(!t||n.length<5){toast('Pick an assignment group and write work notes');break}
    if(r)i.log.push({t:nowT(),k:'me',txt:r});i.log.push({t:nowT(),k:'note',txt:'Reassigned to '+t+': '+n});closeSheet();closeTicket(i,{type:'escalate',team:t,note:n,reply:r});break}
  case 'debrief':showDebrief(S.tix[+d.no]);UI.view='ticket';render();break;
  // --- AD ---
  case 'ou':UI.ou=d.ou;render();break;
  case 'user':UI.sel=d.u;UI.tab='General';userSheet(d.u,'General');break;
  case 'utab':userSheet(UI.uSam,d.t);break;
  case 'ad':hideCtx();if(adOp(d.op,d.u)){if($('#sheet').hidden)renderDirList();else userSheet(d.u)}break;
  case 'usel':UI.sel=d.u;renderDirList();break;
  case 'uprops':hideCtx();UI.tab='General';userSheet(d.u,'General');break;
  case 'dlgapply':applyTab(d.u);break;
  case 'dlgok':{const r=applyTab(d.u,true);if(r!==false){closeSheet();render()}break}
  case 'adrefresh':renderDirList();toast('Refreshed');break;
  case 'adfind':{const q=$('#q');if(q){q.focus();q.select()}break}
  case 'm365refresh':renderCloudList();toast('Refreshed');break;
  case 'gadd':pickGroup(d.u);break;
  case 'gcheck':checkNames();break;
  case 'gchoose':$('#gname').value=d.g;checkNames();break;
  case 'gok':{const g=checkNames();if(g){if(U(d.u).groups.includes(g)){toast('Already a member of '+g);break}if(adOp('addg',d.u,g))userSheet(d.u,'Member Of')}break}
  case 'grem':{const s=document.querySelector('input[name=gsel]:checked');if(!s){toast('Select a group first');break}
    if(s.value==='Domain Users'){toast("Can't remove: Domain Users is the user's primary group");break}if(adOp('remg',d.u,s.value))userSheet(d.u,'Member Of');break}
  case 'mv':hideCtx();sheet(wdlg('Move',`<p>Move object into container:</p><div class="wlistbox tall">${OUS.map(o=>`<label class="wrow"><input type="radio" name="mvsel" value="${esc(o)}" ${U(d.u).ou===o?'checked':''}>${WIN.ou}<span>${esc(DOMAIN+'/'+o)}</span></label>`).join('')}</div>`,`${wbtn('OK','domove',`data-u="${d.u}"`,1)}${wbtn('Cancel','close')}`),'win-dlg');break;
  case 'domove':{const s=document.querySelector('input[name=mvsel]:checked');if(!s)break;if(s.value===U(d.u).ou){closeSheet();break}if(adOp('move',d.u,s.value)){closeSheet();renderDirList()}break}
  case 'pwd':hideCtx();if(needTicket())pwdSheet(d.u);break;
  case 'dopwd':doPwd(d.u);break;
  case 'newuser':if(UI.ou==='All'||CONTAINERS.includes(UI.ou)){toast('Select a department OU in the tree first. New User creates the user inside the selected OU.');break}if(needTicket()){UI.nu={};newUserSheet(1)}break;
  case 'nu2':{const f=val('nf').trim(),l=val('nl').trim(),s=val('nsam').trim();if(!f||!l||!s){toast('First name, last name and user logon name are required');break}
    if(/[^a-zA-Z0-9._-]/.test(s)){toast('The logon name contains characters that are not allowed');break}Object.assign(UI.nu,{f,l,i:val('ni'),s});newUserSheet(2);break}
  case 'nu1':newUserSheet(1);break;
  case 'nu2b':newUserSheet(2);break;
  case 'nu3':{const p1=val('nu1'),p2=val('nu2');if(p1!==p2){$('#perr').textContent='The passwords do not match.';break}
    if(!strong(p1)){$('#perr').textContent='The password does not meet the password policy requirements (8+ characters, 3 of: uppercase, lowercase, number, symbol).';break}
    Object.assign(UI.nu,{p:p1,mc:$('#nmc').checked,dis:$('#ndis').checked});newUserSheet(3);break}
  case 'docreate':doCreate();break;
  // --- M365 ---
  case 'cloud':UI.cloud=d.c;render();break;
  case 'entra':entraSheet(d.u);break;
  case 'exo':exoSheet(d.u);break;
  case 'cl':{if(d.op==='archive'&&!($('#arch')&&$('#arch').checked)){toast('Tick "Enable mailbox archive" first');break}
    if(adOp(d.op,d.u)){d.op==='archive'?exoSheet(d.u):entraSheet(d.u)}break}
  // --- KB / me ---
  case 'kb':kbSheet(d.id);break;
  case 'msgs':go('me');break;
  case 'msg':{const m=S.mgr.find(x=>x.id===d.id);m.read=true;save();sheet(`<div class="shh"><h3>${esc(m.from)}</h3>${X}</div><p class="k">${esc(m.date)}</p><div class="kbb">${esc(m.text).replace(/\n/g,'<br>')}</div>`);break}
  case 'newkb':sheet(`<div class="shh"><h3>New knowledge article</h3>${X}</div>
    <label>Title<input id="kt" placeholder="e.g. Fixing repeat lockouts"></label><label>Problem, cause and steps (your own words)<textarea id="kbd" rows="8"></textarea></label><button class="pri-btn" data-a="savekb">Submit for review</button>`);break;
  case 'savekb':{const t=val('kt').trim(),bd=val('kbd').trim();if(!t||bd.length<30){toast('Add a title and at least a few lines');break}
    const k={id:'k'+Date.now(),title:t,body:bd,created:new Date().toISOString().slice(0,10),approved:false,feedback:''};S.kb.push(k);S.outbox.push({k:'kb',id:k.id,data:k});save();closeSheet();render();toast('Sent to your manager');break}
  case 'mykb':{const k=S.kb.find(x=>x.id===d.id);sheet(`<div class="shh"><h3>${esc(k.title)}</h3>${X}</div><p class="k">${k.approved?'✅ Approved':'Waiting for review'}${k.feedback?' · Feedback: '+esc(k.feedback):''}</p><div class="kbb">${esc(k.body).replace(/\n/g,'<br>')}</div>`);break}
  case 'promo':S.promo=new Date().toISOString().slice(0,10);S.outbox.push({k:'promo',id:'req',data:{date:S.promo,criteria:promo()}});save();render();toast('Promotion review requested');break;
  case 'syncnow':if(!db)toast('Sync needs internet and the Claude page');else{pull();toast('Syncing…')}break;
  case 'export':{const code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));sheet(`<div class="shh"><h3>Backup code</h3>${X}</div><p class="k">Copy this and keep it somewhere safe (Notes app). Paste it into Restore on any device.</p><textarea id="bk" rows="6" readonly>${code}</textarea><button class="pri-btn" data-a="copybk">Copy</button>`);break}
  case 'copybk':{const t=$('#bk');t.select();t.setSelectionRange(0,1e9);try{navigator.clipboard.writeText(t.value).then(()=>toast('Copied'),()=>{document.execCommand('copy');toast('Copied')})}catch(_){document.execCommand('copy');toast('Copied')}break}
  case 'import':sheet(`<div class="shh"><h3>${window.PWA?'Code from Vannak':'Restore from backup'}</h3>${X}</div><p class="k">Paste a code from your manager (messages, feedback, updates) or a full backup code (replaces progress on this device).</p><textarea id="bk2" rows="6"></textarea><button class="pri-btn" data-a="doimport">Restore</button>`);break;
  case 'doimport':{try{const v=JSON.parse(decodeURIComponent(escape(atob(val('bk2').trim().replace(/\s+/g,'')))));
    if(v.type==='inbox'){let n=0;(v.mgr||[]).forEach(m=>{const id='m-'+m.id;if(!S.mgr.find(x=>x.id===id)){S.mgr.push({id,from:String(m.from||'Vannak Sok, IT Manager'),date:String(m.date||''),text:String(m.text||''),read:false});n++}});
      Object.entries(v.kb||{}).forEach(([id,r])=>{const k=S.kb.find(x=>x.id===id);if(k){k.approved=!!r.approved;k.feedback=String(r.feedback||'')}});
      if(v.promo)S.promoNote=String(v.promo);save();closeSheet();render();toast(n?`${n} new message${n>1?'s':''} from Vannak`:'Updated')}
    else{if(v.v!==1)throw 0;S=v;save();closeSheet();render();toast('Restored')}}catch(_){toast('That code didn\'t work')}break}
  case 'theme':{const r=document.documentElement;const t=r.dataset.theme==='dark'?'light':r.dataset.theme==='light'?'':'dark';if(t)r.dataset.theme=t;else delete r.dataset.theme;try{localStorage.setItem(SK+'-theme',t)}catch(_){}toast('Theme: '+(t||'auto'));break}
  }
});
function applyTab(sam,ok){const t=UI.tab,u=U(sam);
  if(t==='General'){const v=val('gdesc').trim();if(v===u.desc)return null;return adOp('desc',sam,v)?(ok||userSheet(sam,'General'),true):false}
  if(t==='Account'){if(!needTicket())return false;const un=$('#aunlock').checked,mc=$('#amust').checked,dis=$('#adis').checked;let n=0;
    if(un&&u.locked&&adOp('unlock',sam,null,1))n++;if(mc!==u.mustChange&&adOp('mustchange',sam,mc,1))n++;if(dis===u.enabled&&adOp(dis?'disable':'enable',sam,null,1))n++;
    if(n){toast(`Applied — logged to ${tk(S.active)}`);if(!ok)userSheet(sam,'Account')}return n?true:null}
  if(t==='Organization'){const tt=val('otitle').trim(),dp=val('odept').trim(),m=val('omgr');if(tt===u.title&&dp===u.dept&&m===u.mgr)return null;
    const j=needTicket();if(!j)return false;u.title=tt;u.dept=dp;u.mgr=m;act(j,'org',sam);sys(j,`🗂 ${sam}: Organization updated (title "${tt}", department "${dp}", manager ${m?nm(m):'none'})`);adv(2);save();toast(`Applied — logged to ${tk(j.no)}`);if(!ok)userSheet(sam,'Organization');return true}
  return null}
document.addEventListener('dblclick',e=>{const r=e.target.closest('.wrow[data-u]');if(r){UI.sel=r.dataset.u;UI.tab='General';userSheet(r.dataset.u,'General')}});
document.addEventListener('contextmenu',e=>{const r=e.target.closest('.wrow[data-u]');if(r){e.preventDefault();UI.sel=r.dataset.u;renderDirList();showCtx(r.dataset.u,e.clientX,e.clientY)}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#ctxmenu'))hideCtx()});
document.addEventListener('input',e=>{const id=e.target.id;
  if(id==='q'){UI.q=e.target.value;renderDirList()}
  if(id==='cq'){UI.cq=e.target.value;renderCloudList()}
  if(id==='nf'||id==='nl'){const f=$('#nfull');if(f)f.value=(val('nf')+' '+val('nl')).trim()}});
document.addEventListener('change',e=>{const id=e.target.id;
  if(id==='active'){S.active=e.target.value?+e.target.value:null;save()}
  if(id==='oupick'){UI.ou=e.target.value;render()}
  if(id==='fimp'||id==='furg'){const p=calcPri();$('#fpri').textContent=p?'P'+p+' - '+PNAME[p]:'—'}});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet'){closeSheet();render()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheet').hidden){closeSheet();render()}});
window.addEventListener('online',()=>{pull()});
if(window.MekongSync)MekongSync.onChange(()=>{setSync(syncState);const l=$('#synclbl');if(l)l.textContent=MekongSync.label()});
window.addEventListener('resize',()=>{clearTimeout(window._rz);window._rz=setTimeout(render,150)});

// ===== Boot =====
S=load();
try{const t=localStorage.getItem(SK+'-theme');if(t)document.documentElement.dataset.theme=t}catch(_){}
[['nv-q','inbox'],['nv-d','tree'],['nv-m','cloud'],['nv-k','book'],['nv-p','user']].forEach(([id,n])=>{const b=$('#'+id);if(b)b.insertAdjacentHTML('afterbegin',ic(n))});
render();
(async()=>{try{if(window.claude&&claude.use){db=await claude.use('db');if(db){setSync('pending');pull()}}}catch(_){db=null}})();
