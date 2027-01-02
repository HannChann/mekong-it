// ===== UI =====
const tk=no=>'#'+no;
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('on'),2600)}
function sheet(html,cls=''){const s=$('#sheet');s.className=cls.includes('win-dlg')?'wmode':cls.includes('fl-panel')?'fmode':'';s.innerHTML=`<div class="sh ${cls}" role="dialog" aria-modal="true">${html}</div>`;s.hidden=false;const f=s.querySelector('[autofocus]');if(f)f.focus()}
function closeSheet(){$('#sheet').hidden=true;$('#sheet').innerHTML='';hideCtx()}
const X=`<button class="x" data-a="close" aria-label="Close">${ic('x')}</button>`;
const wdlg=(title,body,foot)=>`<div class="wtitle"><span>${title}</span><button class="wclose" data-a="close" aria-label="Close">${ic('x','sm')}</button></div><div class="wbody">${body}</div>${foot?`<div class="wfoot">${foot}</div>`:''}`;
const wbtn=(label,a,attrs='',def)=>`<button class="wb${def?' def':''}" data-a="${a}" ${attrs}>${label}</button>`;
const pill=p=>p?`<span class="pri p${p}">P${p}</span>`:`<span class="pri p0">New</span>`;
function stName(i){if(i.status==='closed')return i.outcome&&i.outcome.type==='escalate'?'Assigned':'Resolved';return {new:'Open',open:'In Progress',pending:'On Hold'}[i.status]}
const stChip=i=>`<span class="st st-${i.status}">${stName(i)}</span>`;
function slaTxt(i){if(i.status==='closed')return i.grade?`${i.grade.score}/100`:'';if(!i.triage)return '<span class="warn">Not categorised</span>';
  const left=i.arrive+SLA[i.triage.pri]-nowT();return left>=0?`${ic('clock','sm')} ${left}m left`:`<span class="bad">Overdue</span>`}
function av(sam,big){return `<span class="av${big?' big':''}" aria-hidden="true">${esc(inits(sam))}</span>`}
function workingOn(){const open=S.shift?S.shift.tix.map(n=>S.tix[n]).filter(i=>i.status!=='closed'):[];
  return `<label class="working">${ic('link','sm')}<span>Changes are logged to</span><select id="active"><option value="">— choose a request —</option>${open.map(i=>`<option value="${i.no}" ${S.active===i.no?'selected':''}>${tk(i.no)} · ${esc(T(i).subj(U(i.user)))}</option>`).join('')}</select></label>`}

function render(){
  const v=UI.view==='ticket'?'queue':UI.view;
  document.querySelectorAll('.nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
  $('#clk').textContent=S.shift?clockStr(S.shift.clock):'Off shift';
  $('#medot').hidden=!S.mgr.some(m=>!m.read);
  const wide=matchMedia('(min-width:900px)').matches;document.body.classList.toggle('wide',wide);document.body.dataset.view=v;
  if(wide&&(UI.view==='queue'||UI.view==='ticket')){const i=UI.no&&S.tix[UI.no];
    $('#main').innerHTML=`<div class="split"><div class="lpane">${vQueue()}</div><div class="rpane">${UI.view==='ticket'&&i?vTicket():`<div class="pick">${ic('inbox','xl')}<p>Select a request from the list.</p></div>`}</div></div>`}
  else $('#main').innerHTML=({queue:vQueue,ticket:vTicket,dir:vDir,m365:vM365,kb:vKb,me:vMe}[UI.view]||vQueue)();
  if(UI.view==='dir')renderDirList();if(UI.view==='m365')renderCloudList();
  setSync(syncState);
}
function go(v,no){UI.view=v;if(no!==undefined)UI.no=no;hideCtx();render();$('#main').scrollTop=0}

// ---------- Requests list (ManageEngine ServiceDesk Plus style) ----------
function vQueue(){
  let h='';const unread=S.mgr.filter(m=>!m.read);
  if(unread.length)h+=`<button class="banner" data-a="msgs">${ic('mail','sm')} ${unread.length} message${unread.length>1?'s':''} from your manager</button>`;
  if(!S.shift){const next=SHIFTS[S.shiftsDone];
    h+=`<div class="card train ${S.trained?'':'hl'}"><div class="ct">${ic('cap','lg')}<div><h3>Training shift with Mony</h3><p>Mony (senior admin) shows you what to press, step by step. ${S.trained?'Redo it any time.':'<b>Do this first.</b>'} It doesn't count toward your score.</p></div></div><button class="${S.trained?'sec-btn wide':'pri-btn'}" data-a="train">Start training</button></div>`;
    h+=`<div class="card hero"><div class="k">Next shift</div><h2>${esc(next?next.name:'Day '+(S.shiftsDone+1))}</h2><p>${next?next.t.length:4} requests · about 30–45 minutes</p><button class="pri-btn" data-a="clockin">${ic('play','sm')} Clock in</button></div>`;
    if(S.shiftsDone===0)h+=`<div class="card"><h3>Before your first shift</h3><p>Read these in the Knowledge Base:</p>
    <button class="link" data-a="kb" data-id="priority">${ic('note','sm')} Impact, urgency & priority</button><button class="link" data-a="kb" data-id="verify">${ic('note','sm')} Identity verification</button><button class="link" data-a="kb" data-id="replies">${ic('note','sm')} Writing to users</button></div>`;
    if(S.lastSummary)h+=summaryCard(S.lastSummary);return h+howCard()}
  const tix=S.shift.tix.map(n=>S.tix[n]);const open=tix.filter(i=>i.status!=='closed').sort((a,b)=>(a.triage?a.triage.pri:9)-(b.triage?b.triage.pri:9)||a.no-b.no);const done=tix.filter(i=>i.status==='closed');
  h+=`<div class="listhead"><div><b>My Open Requests</b><span class="k"> · ${esc(S.shift.name)}</span></div><span class="k">${done.length}/${S.shift.arr.length} done</span></div>`;
  h+=`<div class="list">`+(open.length?open.map(rowT).join(''):shiftComplete()?'':`<div class="empty">No open requests assigned to you.</div>`)+`</div>`;
  const ne=nextEvent();
  if(!actionable()&&ne!==null)h+=`<button class="sec-btn wide" data-a="skip">${ic('skip','sm')} Skip ahead to ${clockStr(ne)}</button>`;
  if(shiftComplete())h+=`<div class="card hero"><h2>All requests done</h2><button class="pri-btn" data-a="endshift">Clock out</button></div>`;
  if(done.length)h+=`<div class="sub">Closed this shift</div><div class="list">${done.map(rowT).join('')}</div>`;return h}
function rowT(i){const u=U(i.user);return `<button class="trow${UI.view==='ticket'&&UI.no===i.no?' sel':''}" data-a="open" data-no="${i.no}">
 <div class="tl">${pill(i.triage&&i.triage.pri)}<span class="num">${tk(i.no)}</span>${stChip(i)}<span class="sla">${slaTxt(i)}</span></div>
 <div class="tt">${esc(T(i).subj(u))}</div><div class="tf">${esc(u.first+' '+u.last)} · ${esc(u.dept)} · ${esc(T(i).channel)}${i.triage?' · '+esc(i.triage.type):''}</div></button>`}
function summaryCard(s){return `<div class="card"><div class="k">Last shift · ${esc(s.name)}</div><div class="stats"><div><b>${s.n}</b><span>requests</span></div><div><b>${s.avg}</b><span>avg score</span></div><div><b>${s.sla}/${s.n}</b><span>on time</span></div><div><b class="${s.sec?'bad':''}">${s.sec}</b><span>security</span></div></div></div>`}
function howCard(){return `<details class="card"><summary><b>How shifts work</b></summary><p>1. Open a request and fill in <b>Request Type, Category, Impact, Urgency</b>. Priority is calculated.</p><p>2. Investigate: message the requester, verify identity, use Active Directory, Microsoft 365 or a remote session.</p><p>3. <b>Resolve</b> (closure code, resolution, reply) or <b>Assign</b> to another group.</p><p>Every action moves the shift clock. Watch the due time.</p></details>`}

// ---------- Request details ----------
function fr(label,val,full){return `<div class="fr${full?' full':''}"><span class="fl">${label}</span><div class="fv">${val}</div></div>`}
function vTicket(){
  const i=S.tix[UI.no];if(!i)return vQueue();const def=T(i),u=U(i.user);const closed=i.status==='closed';const tr=i.triage||{};const edit=!closed&&(!i.triage||UI.edit);
  const sel=(id,opts,cur)=>`<select id="${id}"><option value="">-- Select --</option>${opts.map(([v,l])=>`<option value="${esc(v)}" ${String(cur)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
  const lvl=[['1','High'],['2','Medium'],['3','Low']];const lv=n=>n?lvl[n-1][1]:'—';
  let h=`<div class="sdhead"><button class="back" data-a="back" aria-label="Back to requests">${ic('chevL')}</button>
   <div class="sdt"><div><span class="sdid">${tk(i.no)}</span>${pill(tr.pri)}${stChip(i)}</div><h2>${esc(def.subj(u))}</h2>
   <span class="k">by <button class="lnk" data-a="contact" data-u="${i.user}">${esc(u.first+' '+u.last)}</button> · ${esc(def.channel)} · ${clockStr(i.arrive)}</span></div></div>`;
  if(!closed)h+=`<div class="sdact"><button data-a="ask">${ic('message','sm')} Reply</button><button data-a="note">${ic('note','sm')} Add Notes</button><button data-a="escalate">${ic('arrowUp','sm')} Assign</button><button class="go" data-a="resolve">${ic('check','sm')} Resolve</button></div>`;
  if(!closed)h+=coachCard(i);
  h+=`<div class="sdprops"><div class="sdph">Properties${!edit&&!closed?`<button class="lnk" data-a="retriage">Edit</button>`:''}</div><div class="fgrid">
   ${fr('Status',stName(i))}${fr('Due by',slaTxt(i))}
   ${fr('Request Type',edit?sel('ftype',[['Incident','Incident'],['Service Request','Service Request']],tr.type):esc(tr.type))}${fr('Category',edit?sel('fcat',CATS.map(c=>[c,c]),tr.cat):esc(tr.cat))}
   ${fr('Impact',edit?sel('fimp',lvl,tr.imp):lv(tr.imp))}${fr('Urgency',edit?sel('furg',lvl,tr.urg):lv(tr.urg))}
   ${fr('Priority',`<b id="fpri">${tr.pri?'P'+tr.pri+' – '+PNAME[tr.pri]:'—'}</b>`)}${fr('Mode',esc(def.channel))}
   ${fr('Group','Service Desk')}${fr('Technician','Chan Chisala')}</div>
   ${edit?`<div class="fact"><button class="lnk" data-a="kb" data-id="priority">${ic('help','sm')} How to set impact and urgency</button><button class="pri-btn" data-a="triage">Save</button></div>`:''}</div>`;
  h+=`<div class="sdtabs"><span class="on">Conversations</span></div><div class="tline">${i.log.map(logItem).join('')}</div>`;
  if(closed)return h+`<button class="sec-btn wide" data-a="debrief" data-no="${i.no}">See feedback (${i.grade.score}/100)</button>`;
  h+=`<div class="sub">Investigate</div><div class="tools">
   <button data-a="verify">${ic('idcard')}<span>Verify identity</span></button><button data-a="toAD">${ic('tree')}<span>Active Directory</span></button>
   <button data-a="to365">${ic('cloud')}<span>Microsoft 365</span></button><button data-a="rtools">${ic('monitor')}<span>Remote session</span></button>
   <button data-a="approval">${ic('checkCircle')}<span>Request approval</span></button>${i.training?'':`<button data-a="hint">${ic('help')}<span>Ask Mony (−3)</span></button>`}</div>
   <p class="k center">${i.status==='pending'?'On Hold – waiting for approval. You can skip ahead from the list.':S.active===i.no?'Changes in Active Directory and Microsoft 365 are logged to this request.':''}</p>`;
  return h}
function coachCard(i){const st=guideSteps(i);const curIx=st.findIndex(s=>!s.tip&&!s.done);
  const head=`<div class="ch">${av('mony.chea')}<div><b>Mony Chea</b><span class="k">Senior Systems Admin</span></div></div>`;
  const clean=t=>esc(t.replace(/^[⚠\s]+/,'').replace(/📞|📁|⏩/g,'').replace(/\s+/g,' '));
  if(i.training)return `<div class="coach">${head}<p class="k">Follow the steps in order. Each one ticks itself off when you've done it.</p><ol>${st.map((s,n)=>`<li class="${s.tip?'tip':s.done?'done':n===curIx?'cur':''}">${s.tip?ic('alert','sm'):s.done?ic('checkCircle','sm'):n===curIx?ic('chevR','sm'):'<span class="dot"></span>'}<span>${clean(s.t)}</span></li>`).join('')}</ol></div>`;
  if(i.hintIx!=null&&st[i.hintIx]&&!st[i.hintIx].done){const tips=st.filter(s=>s.tip);return `<div class="coach">${head}<p><b>Next:</b> ${clean(st[i.hintIx].t)}</p>${tips.map(s=>`<p class="tipline">${ic('alert','sm')} ${clean(s.t)}</p>`).join('')}</div>`}
  return ''}
const LOGIC=[['🗂','tree'],['☁️','cloud'],['🪪','idcard'],['🖥','monitor'],['✅','checkCircle'],['🧑‍💼','help'],['🔑','key']];
function logItem(l){
  if(l.k==='msg')return `<div class="msg them">${av(l.who)}<div class="bub"><div class="k">${esc(nm(l.who))} · ${clockStr(l.t)}</div>${esc(l.txt).replace(/\n/g,'<br>')}</div></div>`;
  if(l.k==='me')return `<div class="msg me"><div class="bub"><div class="k">You replied · ${clockStr(l.t)}</div>${esc(l.txt)}</div></div>`;
  if(l.k==='note')return `<div class="note"><div class="k">${ic('note','sm')} Note (technicians only) · ${clockStr(l.t)}</div>${esc(l.txt)}</div>`;
  let t=l.txt,icn='info';for(const [e,n] of LOGIC)if(t.startsWith(e)){t=t.slice(e.length).trim();icn=n;break}
  t=t.replace(/[🚩✔]/g,'').replace(/\s+/g,' ');
  return `<div class="sys">${ic(icn,'sm')}<span><span class="k">${clockStr(l.t)}</span> ${esc(t)}</span></div>`}

// ---------- Active Directory Users and Computers ----------
const CONTAINERS=['Builtin','Computers','Domain Controllers','Users'];
function vDir(){
  const cur=UI.ou;const node=(o,lvl)=>`<button class="tn l${lvl} ${cur===o?'on':''}" data-a="ou" data-ou="${esc(o)}">${CONTAINERS.includes(o)?WIN.folder:WIN.ou}<span>${esc(o.split('/').pop())}</span></button>`;
  const hq=OUS.filter(o=>o.startsWith('HQ/'));const rest=OUS.filter(o=>!o.startsWith('HQ/'));
  return `${workingOn()}<div class="mmc">
  <div class="wtbar">${WIN.aduc}<span>Active Directory Users and Computers</span><i class="wctl" aria-hidden="true">–&nbsp;&nbsp;▢&nbsp;&nbsp;✕</i></div>
  <div class="wmenu"><span>File</span><span>Action</span><span>View</span><span>Help</span></div>
  <div class="wtools"><button data-a="ou" data-ou="All" title="Up one level">${ic('arrowUp','sm')}</button><button data-a="adrefresh" title="Refresh">${ic('refresh','sm')}</button><span class="sep"></span>
   <button data-a="newuser" title="Create a new user in the current container">${ic('userPlus','sm')}</button><button data-a="adfind" title="Find objects in Active Directory Domain Services">${ic('search','sm')}</button>
   <input id="q" type="search" placeholder="Find users…" value="${esc(UI.q)}" autocomplete="off"></div>
  <div class="mmcbody">
   <div class="wtree"><div class="tn l0">${WIN.aduc}<span>Active Directory Users and Computers [DC01.${DOMAIN}]</span></div>
    <button class="tn l1 ${cur==='All'?'on':''}" data-a="ou" data-ou="All">${WIN.domain}<span>${DOMAIN}</span></button>
    ${CONTAINERS.map(o=>node(o,2)).join('')}<div class="tn l2">${WIN.ou}<span>HQ</span></div>${hq.map(o=>node(o,3)).join('')}${rest.map(o=>node(o,2)).join('')}</div>
   <div class="wlist"><div class="wpath"><label for="oupick">Container</label><select id="oupick"><option value="All">${DOMAIN} (all users)</option>${[...CONTAINERS,...OUS].map(o=>`<option ${o===cur?'selected':''} value="${esc(o)}">${esc(DOMAIN+'/'+o)}</option>`).join('')}</select></div>
    <div class="whead"><span>Name</span><span>Type</span><span>Description</span></div><div id="dirlist"></div></div>
  </div><div class="wstatus" id="wstatus"></div></div>
  <div class="ctxbar" id="ctxbar"></div>`}
function renderDirList(){
  const q=UI.q.toLowerCase();const el=$('#dirlist');if(!el)return;
  if(CONTAINERS.includes(UI.ou)){el.innerHTML=UI.ou==='Users'?GROUPS.map(g=>`<div class="wrow">${WIN.group}<span>${esc(g)}</span><span>Security Group - Global</span><span></span></div>`).join(''):'<p class="wempty">There are no items to show in this view.</p>';$('#wstatus').textContent=UI.ou==='Users'?GROUPS.length+' objects':'0 objects';renderCtx();return}
  const list=Object.values(S.ad.users).filter(u=>(UI.ou==='All'||u.ou===UI.ou)&&(!q||(u.first+' '+u.last+' '+u.sam).toLowerCase().includes(q))).sort((a,b)=>a.first.localeCompare(b.first));
  el.innerHTML=list.map(u=>`<button class="wrow ${UI.sel===u.sam?'on':''}" data-a="usel" data-u="${u.sam}">${u.enabled?WIN.user:WIN.userOff}<span>${esc(u.first+' '+u.last)}</span><span>User</span><span>${esc(u.desc||'')}</span></button>`).join('')||'<p class="wempty">There are no items to show in this view.</p>';
  $('#wstatus').textContent=`${list.length} object${list.length===1?'':'s'}${UI.sel&&U(UI.sel)?' · Selected: '+nm(UI.sel):''}`;renderCtx()}
const ctxItems=u=>[['Properties','uprops'],['Reset Password...','pwd'],['Move...','mv'],[u.enabled?'Disable Account':'Enable Account','ad',`data-op="${u.enabled?'disable':'enable'}"`]];
function renderCtx(){const b=$('#ctxbar');if(!b)return;const u=UI.sel&&U(UI.sel);if(!u){b.innerHTML='';b.classList.remove('on');return}
  b.classList.add('on');b.innerHTML=`<span class="cname">${WIN.user}${esc(u.first+' '+u.last)}</span>${ctxItems(u).map(([l,a,x])=>`<button data-a="${a}" data-u="${u.sam}" ${x||''}>${l}</button>`).join('')}`}
function showCtx(sam,x,y){const u=U(sam);const m=$('#ctxmenu');m.innerHTML=ctxItems(u).map(([l,a,xa],n)=>`<button data-a="${a}" data-u="${sam}" ${xa||''} ${n===0?'class="bold"':''}>${l}</button>`).join('')+'<hr><button disabled>All Tasks ›</button><button disabled>Cut</button><button disabled>Delete</button><button disabled>Rename</button>';
  m.style.left=Math.min(x,innerWidth-210)+'px';m.style.top=Math.min(y,innerHeight-260)+'px';m.hidden=false}
function hideCtx(){const m=$('#ctxmenu');if(m)m.hidden=true}
function userSheet(sam,tab){
  const u=U(sam);if(!u)return;UI.tab=tab||UI.tab||'General';const t=UI.tab;UI.uSam=sam;
  const tabs=['General','Account','Organization','Member Of','Attribute Editor'];const ro=(l,v)=>`<div class="wf"><label>${l}</label><input value="${esc(v)}" disabled></div>`;
  let body='';
  if(t==='General')body=`<div class="whdr">${WIN.user}<b>${esc(u.first+' '+u.last)}</b></div>${ro('First name:',u.first)}${ro('Last name:',u.last)}${ro('Display name:',u.first+' '+u.last)}
   <div class="wf"><label for="gdesc">Description:</label><input id="gdesc" value="${esc(u.desc)}"></div>${ro('Office:',u.ou)}${ro('Telephone number:',u.phone)}${ro('E-mail:',u.sam+'@'+EMAIL)}`;
  if(t==='Account')body=`${ro('User logon name:',u.sam+'@'+DOMAIN)}${ro('User logon name (pre-Windows 2000):','MEKONG\\'+u.sam)}
   <div class="wbtnrow"><button class="wb" disabled>Logon Hours...</button><button class="wb" disabled>Log On To...</button></div>
   <label class="wchk ${u.locked?'':'dim'}"><input type="checkbox" id="aunlock" ${u.locked?'':'disabled'}> ${u.locked?'Unlock account. This account is currently locked out on this Active Directory Domain Controller.':'Unlock account'}</label>
   <fieldset class="wgroup"><legend>Account options:</legend>
   <label class="wchk"><input type="checkbox" id="amust" ${u.mustChange?'checked':''}> User must change password at next logon</label>
   <label class="wchk dim"><input type="checkbox" disabled> User cannot change password</label>
   <label class="wchk dim"><input type="checkbox" disabled> Password never expires</label>
   <label class="wchk"><input type="checkbox" id="adis" ${u.enabled?'':'checked'}> Account is disabled</label></fieldset>
   <fieldset class="wgroup"><legend>Account expires</legend><label class="wchk dim"><input type="radio" checked disabled> Never</label></fieldset>`;
  if(t==='Organization')body=`<div class="wf"><label for="otitle">Job Title:</label><input id="otitle" value="${esc(u.title)}"></div><div class="wf"><label for="odept">Department:</label><input id="odept" value="${esc(u.dept)}"></div>
   ${ro('Company:','Mekong Freight Co.')}<fieldset class="wgroup"><legend>Manager</legend><div class="wf"><label for="omgr">Name:</label><select id="omgr"><option value="">(none)</option>${Object.values(S.ad.users).filter(x=>x.sam!==sam).sort((a,b)=>a.first.localeCompare(b.first)).map(x=>`<option value="${x.sam}" ${u.mgr===x.sam?'selected':''}>${esc(x.first+' '+x.last)}</option>`).join('')}</select></div></fieldset>`;
  if(t==='Member Of')body=`<p class="wlbl">Member of:</p><div class="wlistbox"><div class="whead two"><span>Name</span><span>Active Directory Domain Services Folder</span></div>
   ${u.groups.map(g=>`<label class="wrow two"><input type="radio" name="gsel" value="${esc(g)}">${WIN.group}<span>${esc(g)}</span><span>${DOMAIN}/Users</span></label>`).join('')}</div>
   <div class="wbtnrow">${wbtn('Add...','gadd',`data-u="${sam}"`)}${wbtn('Remove','grem',`data-u="${sam}"`)}</div><div class="wkv"><span>Primary group:</span><b>Domain Users</b></div><div id="gpick"></div>`;
  if(t==='Attribute Editor'){const uac=u.enabled?512:514;body=`<p class="wlbl">Attributes:</p><div class="wlistbox"><div class="whead two"><span>Attribute</span><span>Value</span></div>`+[['badPwdCount',u.badPwd],['description',u.desc||'<not set>'],['lastLogonTimestamp',u.lastLogon],['lockoutTime',u.locked?'(locked – today)':'0'],['pwdLastSet',u.mustChange?'0 (must change)':u.pwdSet],['sAMAccountName',u.sam],['userAccountControl',uac+(uac===514?' = ( ACCOUNTDISABLE | NORMAL_ACCOUNT )':' = ( NORMAL_ACCOUNT )')],['whenCreated',u.created?'Today':'14/03/2023']].map(([k,v])=>`<div class="wrow two mono"><span>${k}</span><span>${esc(v)}</span></div>`).join('')+'</div>'}
  const editable=['General','Account','Organization'].includes(t);
  sheet(wdlg(`${esc(u.first+' '+u.last)} Properties`,`<div class="wtabs">${tabs.map(x=>`<button data-a="utab" data-t="${x}" aria-pressed="${x===t}">${x}</button>`).join('')}</div><div class="wpage">${body}</div>`,
   `${wbtn('OK','dlgok',`data-u="${sam}"`,1)}${wbtn('Cancel','close')}${wbtn('Apply','dlgapply',`data-u="${sam}" ${editable?'':'disabled'}`)}`),'win-dlg')}
function needTicket(){
  if(!S.shift){toast('Clock in first — changes need a request');return null}
  const i=S.tix[S.active];if(!i||i.status==='closed'){toast('Choose the request you are working on first (top of the screen)');return null}return i}
function adOp(op,sam,x,quiet){
  const i=needTicket();if(!i)return false;const u=U(sam);
  const m={unlock:()=>{u.locked=false;u.badPwd=0;return `Unlocked ${sam}`},disable:()=>{u.enabled=false;return `Disabled ${sam}`},enable:()=>{u.enabled=true;return `Enabled ${sam}`},
   mustchange:()=>{u.mustChange=!!x;return `${sam}: "User must change password at next logon" ${x?'ticked':'cleared'}`},
   remg:()=>{u.groups=u.groups.filter(g=>g!==x);return `Removed ${sam} from ${x}`},addg:()=>{if(!u.groups.includes(x))u.groups.push(x);return `Added ${sam} to ${x}`},
   move:()=>{u.ou=x;return `Moved ${sam} to ${x}`},desc:()=>{u.desc=x;return `${sam}: description set to "${x}"`},
   mfa:()=>{u.mfa='Not registered';u.mfaDev='';return `Entra: required MFA re-registration for ${sam}`},revoke:()=>{u.revoked=true;return `Entra: revoked all sign-in sessions for ${sam}`},
   archive:()=>{u.archive=true;if(u.mbx>40)u.mbx=17.3;return `Exchange: enabled mailbox archive for ${sam}`}};
  const txt=m[op]();sys(i,(['mfa','revoke','archive'].includes(op)?'☁️ ':'🗂 ')+txt);act(i,op,sam,x);adv(2);save();if(!quiet)toast(`Done — logged to ${tk(i.no)}`);return true}
function pickGroup(sam){$('#gpick').innerHTML=`<div class="wsub"><div class="wsubt">Select Groups</div><div class="wkv"><span>From this location:</span><b>${DOMAIN}</b></div><div class="wf col"><label for="gname">Enter the object names to select (<u>examples</u>):</label><input id="gname" placeholder="e.g. VPN-Users" autocomplete="off"></div><div id="gres" class="wres"></div><div class="wbtnrow">${wbtn('Check Names','gcheck')}${wbtn('OK','gok',`data-u="${sam}"`,1)}</div></div>`;$('#gname').focus()}
function checkNames(){const v=$('#gname').value.trim().toLowerCase();const r=$('#gres');if(!v){r.textContent='Type a group name.';return null}
  const ex=GROUPS.find(g=>g.toLowerCase()===v);const m=ex?[ex]:GROUPS.filter(g=>g.toLowerCase().startsWith(v));
  if(m.length===1){$('#gname').value=m[0];r.innerHTML=`<u>${esc(m[0])}</u>`;return m[0]}
  if(!m.length){r.innerHTML=`<span class="bad">Name Not Found — An object (Group) with the following name cannot be found: "${esc(v)}".</span>`;return null}
  r.innerHTML='Multiple Names Found: '+m.map(g=>`<button class="lnk" data-a="gchoose" data-g="${esc(g)}">${esc(g)}</button>`).join(' ');return null}

// ---------- Microsoft 365 ----------
function vM365(){const c=UI.cloud||'entra';
  return `${workingOn()}<div class="fluent"><div class="fbar">${ic('waffle','sm')}<b>${c==='entra'?'Microsoft Entra admin center':'Exchange admin center'}</b><div class="fswitch"><button data-a="cloud" data-c="entra" aria-pressed="${c==='entra'}">Entra</button><button data-a="cloud" data-c="exo" aria-pressed="${c==='exo'}">Exchange</button></div></div>
  <div class="fcrumb">${c==='entra'?'Home › Users':'Home › Recipients › Mailboxes'}</div>
  <div class="fpage"><h2>${c==='entra'?'Users':'Mailboxes'}</h2>
  <div class="fcmd">${c==='entra'?`<button disabled>+ New user</button>`:`<button disabled>+ Add a shared mailbox</button>`}<button data-a="m365refresh">${ic('refresh','sm')} Refresh</button></div>
  <div class="fsearch">${ic('search','sm')}<input id="cq" type="search" placeholder="Search" value="${esc(UI.cq||'')}" autocomplete="off"></div>
  <div class="fhead">${c==='entra'?'<span>Display name</span><span>User principal name</span><span>Account enabled</span>':'<span>Display name</span><span>Email address</span><span>Recipient type</span>'}</div><div id="cloudlist"></div></div></div>`}
function renderCloudList(){const el=$('#cloudlist');if(!el)return;const q=(UI.cq||'').toLowerCase();const c=UI.cloud||'entra';
  const list=Object.values(S.ad.users).filter(u=>!q||(u.first+' '+u.last+' '+u.sam).toLowerCase().includes(q)).sort((a,b)=>a.first.localeCompare(b.first));
  el.innerHTML=list.map(u=>`<button class="frow" data-a="${c==='entra'?'entra':'exo'}" data-u="${u.sam}">${av(u.sam)}<span class="fn">${esc(u.first+' '+u.last)}</span><span>${esc(u.sam)}@${EMAIL}</span><span>${c==='entra'?(u.enabled?'Yes':'No'):'UserMailbox'}</span></button>`).join('')}
function entraSheet(sam){const u=U(sam);
  sheet(`<div class="fph">${av(sam,1)}<div><h3>${esc(u.first+' '+u.last)}</h3><span class="k">User · ${esc(u.sam)}@${EMAIL}</span></div>${X}</div>
  <div class="ftabs"><span class="on">Overview</span><span>Authentication methods</span></div>
  <div class="fsec"><div class="fkv"><span>Account enabled</span><b>${u.enabled?'Yes':'No'}</b></div><div class="fkv"><span>On-premises sync enabled</span><b>Yes</b></div><div class="fkv"><span>Last sign-in</span><b>${u.revoked?'Sessions revoked':esc(u.lastLogon)}</b></div><div class="fkv"><span>Job title</span><b>${esc(u.title)}</b></div></div>
  <div class="fsec"><h4>Authentication methods</h4><div class="fcmd"><button data-a="cl" data-op="mfa" data-u="${sam}">Require re-register multifactor authentication</button><button data-a="cl" data-op="revoke" data-u="${sam}">Revoke sessions</button></div>
   ${u.mfaDev?`<div class="fhead two"><span>Authentication method</span><span>Detail</span></div><div class="frow2"><span>Microsoft Authenticator</span><span>${esc(u.mfaDev)}</span></div><div class="frow2"><span>Phone number</span><span>+855 ${esc((u.phone||'').slice(1))}</span></div>`:'<p class="k">No usable methods. The user will be asked to register at next sign-in.</p>'}
   <p class="k">Passwords for synced users are reset in Active Directory, not here.</p></div>`,'fl-panel')}
function exoSheet(sam){const u=U(sam);const i=S.tix[S.active];
  if(S.shift&&i&&i.status!=='closed'&&i.user===sam&&!i.acts.some(x=>x.a==='mbxview')){act(i,'mbxview',sam);sys(i,`☁️ Exchange: viewed ${sam}'s mailbox usage`);adv(1);save()}
  const pct=Math.min(100,u.mbx/50*100);
  sheet(`<div class="fph">${av(sam,1)}<div><h3>${esc(u.first+' '+u.last)}</h3><span class="k">${esc(u.sam)}@${EMAIL}</span></div>${X}</div>
  <div class="ftabs"><span class="on">General</span><span>Others</span></div>
  <div class="fsec"><h4>Mailbox usage</h4><div class="bar"><i style="width:${pct}%" class="${pct>95?'full':''}"></i></div><p><b>${u.mbx} GB</b> used of 50 GB ${pct>95?'<span class="bad">· Mailbox is full: sending is blocked</span>':''}</p></div>
  <div class="fsec"><h4>Mailbox archive</h4><div class="fkv"><span>Status</span><b>${u.archive?'Enabled':'None'}</b></div>
   ${u.archive?'':`<label class="chk"><input type="checkbox" id="arch"> Enable mailbox archive</label><button class="fbtn" data-a="cl" data-op="archive" data-u="${sam}">Save</button>`}</div>`,'fl-panel')}

// ---------- Knowledge Base ----------
function vKb(){return `<div class="kbhead">${ic('book','lg')}<div><h2>Knowledge Base</h2><span class="k">Mekong Freight IT · procedures and how-tos</span></div></div>
  <div class="list"><button class="kbrow feat" data-a="playbooks">${ic('star')}<div><b>Playbooks</b><span>Step by step for each request type</span></div>${ic('chevR','sm')}</button>`+KB.map((k,n)=>`<button class="kbrow" data-a="kb" data-id="${k.id}">${ic('note')}<div><b>${esc(k.t)}</b><span>Solution ${1001+n} · IT Procedures</span></div>${ic('chevR','sm')}</button>`).join('')+'</div>'}
function kbSheet(id){const n=KB.findIndex(x=>x.id===id),k=KB[n];sheet(`<div class="shh"><div><span class="k">Solution ${1001+n}</span><h3>${esc(k.t)}</h3></div>${X}</div><div class="kbb">${k.b}</div>`)}
function playbooks(){sheet(`<div class="shh"><h3>Playbooks</h3>${X}</div><p class="k">Every request: read → categorise → check (verify, ask) → fix → close (resolve or assign).</p>`+Object.keys(GUIDE).map(k=>{const d=TIX[k],g=GUIDE[k];
  return `<details class="pb"><summary><b>${esc(d.subj(U(d.user)||{first:'',dept:''}))}</b> <span class="k">${esc(d.type)}</span></summary><ol><li>Categorise: ${esc(d.type)} · ${esc(d.cat)} · Impact ${g.iu[0]} · Urgency ${g.iu[1]}</li>${g.s.map(([t,f])=>`<li class="${f?'':'tip'}">${esc(t.replace(/^[⚠\s]+/,'').replace(/📞|📁|⏩/g,''))}</li>`).join('')}<li>${d.expect?'Assign → '+esc(d.expect):'Resolve → Success + reply to the requester'}</li></ol></details>`}).join(''))}

// ---------- My Profile ----------
function vMe(){
  const me=U('chan.chisala');const P=promo();const all=P.every(p=>p.ok);const R=S.results;const avg=R.length?Math.round(R.reduce((a,r)=>a+r.score,0)/R.length):0;
  return `<div class="card prof">${av('chan.chisala',1)}<div><h2>Chan Chisala</h2><span>IT Service Desk Technician · Level 1</span><span class="k">${esc(me.emp)} · reports to Vannak Sok</span></div></div>
  <div class="card"><h3>Promotion to Level 2 (IT Support, Tier 2)</h3>${P.map(p=>`<div class="kv"><span>${p.ok?ic('checkCircle','sm ok'):'<span class="dot"></span>'} ${esc(p.t)}</span><b>${esc(p.show)}</b></div>`).join('')}
   ${S.promo?`<p class="k">Review requested ${esc(S.promo)}. Your manager will set up your review interview.</p>`:`<button class="pri-btn" data-a="promo" ${all?'':'disabled'}>Request promotion review</button>`}</div>
  <div class="card"><h3>My record</h3><div class="stats"><div><b>${S.shiftsDone}</b><span>shifts</span></div><div><b>${R.length}</b><span>requests</span></div><div><b>${avg}</b><span>avg score</span></div><div><b class="${R.some(r=>r.sec)?'bad':''}">${R.filter(r=>r.sec).length}</b><span>security</span></div></div>
   ${R.length?`<details><summary>Request history</summary>${R.slice().reverse().map(r=>`<div class="kv"><span>${tk(r.no)} ${esc(TIX[r.def].subj(U(r.user)||{}))}</span><b class="${r.sec?'bad':r.score>=80?'good':''}">${r.score}</b></div>`).join('')}</details>`:''}</div>
  <div class="card"><h3>Messages</h3><div class="list">${S.mgr.slice().reverse().map(m=>`<button class="kbrow" data-a="msg" data-id="${esc(m.id)}">${ic('mail')}<div><b>${m.read?'':'● '}${esc(m.from)}</b><span>${esc(m.text.slice(0,70))}…</span></div></button>`).join('')}</div></div>
  <div class="card"><h3>My knowledge articles</h3><p class="k">Write up a fix you learned, in your own words. Your manager approves them.</p>
   <div class="list">${S.kb.map(k=>`<button class="kbrow" data-a="mykb" data-id="${esc(k.id)}">${ic(k.approved?'checkCircle':'note')}<div><b>${esc(k.title)}</b><span>${k.approved?'Approved':k.feedback?'Feedback: '+esc(k.feedback):'Waiting for review'}</span></div></button>`).join('')}</div>
   <button class="sec-btn wide" data-a="newkb">+ Write an article</button></div>
  ${window.PWA&&window.MekongSync?`<div class="card"><h3>Sync across devices</h3>${MekongSync.on()?`<p>${ic('checkCircle','sm ok')} Connected · <span id="synclbl">${esc(MekongSync.label())}</span></p><p class="k">This device: ${esc(MekongSync.device())}. Your phone and laptop share one save.</p><div class="btns"><button data-a="syncnow2">${ic('sync','sm')} Sync now</button><button data-a="syncoff">Disconnect</button></div>`:`<p>Share one save between your phone and laptop: start a request on one, finish it on the other.</p><button class="pri-btn" data-a="syncsetup">Set up sync</button>`}</div>`:''}
  <div class="card"><h3>${window.PWA?'Weekly report':'Sync & backup'}</h3>${window.PWA?'<p class="k">For your manager: tap <b>Copy weekly report</b> and paste it to Claude. Paste codes from Vannak into <b>Code from Vannak</b>.</p>':`<p class="k">${{offline:'Offline — everything is saved on this device.',pending:'Changes will sync when you have signal.',ok:'Synced with your manager.',busy:'Syncing…'}[syncState]}</p>`}
   <div class="btns">${window.PWA?`<button data-a="export">${ic('copy','sm')} Copy weekly report</button><button data-a="import">${ic('upload','sm')} Code from Vannak</button>`:'<button data-a="syncnow">Sync now</button><button data-a="export">Backup code</button><button data-a="import">Restore</button>'}<button data-a="theme">${ic('sun','sm')} Theme</button></div></div>`}


// ---------- reply / resolution templates (like ServiceDesk Plus templates) ----------
const TPL={
 reply:[['Account unlocked','Hi {first},\n\nI\'ve unlocked your account. You can log in now with your usual password.\n\nLet me know if you have any more trouble.\n\nChan, IT'],
  ['Password reset','Hi {first},\n\nI\'ve reset your password and given you a temporary one by phone. When you log in, you\'ll be asked to choose a new password.\n\nLet me know if it doesn\'t work.\n\nChan, IT'],
  ['MFA reset (new phone)','Hi {first},\n\nI\'ve reset your sign-in verification (MFA). Next time you sign in, it will ask you to set up Microsoft Authenticator on your new phone. Just follow the steps on screen.\n\nLet me know if you get stuck.\n\nChan, IT'],
  ['Access / group added','Hi {first},\n\nI\'ve added you to [group / folder] as approved by [manager]. Please sign out and back in, then try again.\n\nLet me know if you still can\'t open it.\n\nChan, IT'],
  ['Software installed','Hi {first},\n\nI\'ve installed [software] on your computer. You\'ll find it in the Start menu.\n\nLet me know if you have any problems with it.\n\nChan, IT'],
  ['Fixed (general)','Hi {first},\n\nI\'ve [what you did]. The cause was [simple reason]. [What they should do now].\n\nLet me know if it happens again.\n\nChan, IT'],
  ['Request done for someone else','Hi {first},\n\nI\'ve [done the request] for [person]. [Any next step, e.g. how they get their password].\n\nLet me know if anything else is needed.\n\nChan, IT']],
 res:[['Cause / Fix / Checked','Cause: [what was wrong]\nFix: [what you did, and where]\nChecked: [how you know it works]']],
 note:[['Who / What / Since / Impact / Tried','Who: {name}, {dept}\nWhat: [the problem, with any error code]\nSince: [time]\nImpact: [how many people, any deadline]\nTried: [what you already did]']],
 upd:[['Passed to another team','Hi {first},\n\nI\'ve passed this to our [team], who will contact you shortly. [Anything they should do meanwhile].\n\nChan, IT'],
  ['Security report','Hi {first},\n\nThank you for reporting this. Please don\'t click any links in that email. I\'ve passed it to our Security team, who will check it.\n\nChan, IT']]};
function tplMenu(kind,target){return `<div class="tplrow"><span class="k">${ic('note','sm')} Templates:</span>${TPL[kind].map(([l],n)=>`<button class="tplb" data-a="tpl" data-k="${kind}" data-n="${n}" data-t="${target}">${esc(l)}</button>`).join('')}</div>`}
function fillTpl(kind,n,target){const i=cur(),u=U(i.user);const t=TPL[kind][n][1].replace(/\{first\}/g,u.first).replace(/\{name\}/g,u.first+' '+u.last).replace(/\{dept\}/g,u.dept);
  const el=$('#'+target);el.value=t;el.focus();const k=t.indexOf('[');if(k>=0){const e=t.indexOf(']',k);el.setSelectionRange(k,e+1)}}

// ---------- request action sheets ----------
function cur(){return S.tix[UI.no]}
function askSheet(){const i=cur(),def=T(i);sheet(`<div class="shh"><h3>Reply to ${esc(U(i.user).first)}</h3>${X}</div><p class="k">Ask a question. Each one takes 3 minutes.</p>
 ${(def.ask||[]).map((q,n)=>`<button class="opt" data-a="askq" data-n="${n}" ${i.asked.includes(n)?'disabled':''}>${esc(q[0])}${i.asked.includes(n)?' ✓':''}</button>`).join('')||'<p>Nothing useful to ask here. The message says it all.</p>'}`)}
function verifySheet(){const i=cur();const u=U(i.user);sheet(`<div class="shh"><h3>Verify identity</h3>${X}</div><p class="k">Takes 4 minutes.</p>
 <button class="opt" data-a="ver" data-c="callback">${ic('phone','sm')} Call back on the Directory number (${esc(u.phone)})</button>
 <button class="opt" data-a="ver" data-c="manager">${ic('user','sm')} Ask their manager to confirm${u.mgr?' ('+esc(nm(u.mgr))+')':''}</button>
 <button class="opt" data-a="ver" data-c="empid">${ic('idcard','sm')} Ask for their employee ID</button>
 <button class="opt" data-a="ver" data-c="skip">${ic('skip','sm')} Skip — it's obviously them</button>${i.verify?`<p class="k">Current: ${esc(i.verify)}</p>`:''}`)}
function doVerify(c){const i=cur(),def=T(i),u=U(i.user);
  const txt=(def.verify&&def.verify[c])||{callback:`You call ${u.first} back on ${u.phone} from the Directory. It's really them. Identity confirmed.`,
   manager:`You message ${u.mgr?nm(u.mgr):'their manager'}, who confirms the request is genuine. Identity confirmed.`,
   empid:`They give employee ID ${u.emp}. (Employee IDs are printed on staff badges — anyone nearby could know it.)`,skip:'You skip verification.'}[c];
  if(!vOK(i)||c==='callback'||c==='manager')i.verify=c;sys(i,'🪪 '+txt);adv(c==='skip'?0:4);save();closeSheet();render()}
const TOOLDEF={ping:u=>`Pinging ${u.pc} [10.10.1.${u.emp.slice(-2)}]: Reply time<1ms TTL=128. Sent 4, Received 4, Lost 0 (0% loss).`,disk:()=>'Local Disk (C:) — 96.4 GB free of 237 GB.',cleanup:()=>'Disk Cleanup freed 1.2 GB.',
 restart:()=>'Computer restarted and is back online.',queue:()=>'Print queue is empty.',spooler:()=>'Print Spooler service restarted. Status: Running.',events:()=>'No critical or error events in the last 24 hours.',av:()=>'No current threats.',install:()=>'No software request is linked to this ticket.'};
function toolSheet(){const i=cur(),u=U(i.user);sheet(`<div class="shh"><h3>Quick Assist</h3>${X}</div><p class="k">Remote session with ${esc(u.first)}'s PC <b>${esc(u.pc)}</b>. Each action takes 4 minutes.</p>
 ${Object.entries(TOOLS).map(([k,t])=>`<button class="opt" data-a="tool" data-k="${k}">${esc(t)}${i.tools.includes(k)?' ✓':''}</button>`).join('')}`)}
function doTool(k){const i=cur(),def=T(i);let r=def.tool&&def.tool[k];if(typeof r==='function')r=r(i);if(!r)r=TOOLDEF[k](U(i.user));
  if(!i.tools.includes(k))i.tools.push(k);act(i,'tool:'+k,null,k);sys(i,`🖥 ${TOOLS[k]}: ${r}`);adv(4);save();closeSheet();render()}
function approvalSheet(){const i=cur();const mgrs=Object.values(S.ad.users).filter(u=>u.groups.includes('Managers')&&u.enabled);
 sheet(`<div class="shh"><h3>Request approval</h3>${X}</div><p class="k">Who should approve this? The request goes On Hold until they reply.</p>
 ${mgrs.map(u=>`<button class="opt" data-a="appr" data-u="${u.sam}">${esc(u.first+' '+u.last)} · ${esc(u.title)}</button>`).join('')}`)}
function doApproval(by){const i=cur(),def=T(i);if(i.approval&&!i.approval.answered){toast('Already waiting for a reply');return}
  const ok=!!(def.approval&&def.approval.by===by);i.approval={by,ok,got:false,answered:false,due:nowT()+2+(ok?def.approval.after:5)};
  i.status='pending';sys(i,`✅ Approval requested from ${nm(by)} · Status: On Hold`);adv(2);save();closeSheet();render()}
function noteSheet(){sheet(`<div class="shh"><h3>Add Notes</h3>${X}</div><p class="k">Notes are only visible to technicians.</p><textarea id="nt" rows="4" autofocus></textarea><button class="pri-btn" data-a="savenote">Save note</button>`)}
const CODES=[['Solved (Permanently)','Success – permanently fixed'],['Solved (Workaround)','Success – workaround in place'],['Not Solved (Not Reproducible)','Unable to reproduce'],['Not Solved (Too Costly)','Cancelled']];
function resolveSheet(){const i=cur();sheet(`<div class="shh"><h3>Resolve ${tk(i.no)}</h3>${X}</div>
 <label>Closure code<select id="rcode">${CODES.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
 <label for="rnotes">Resolution (technicians only)</label>${tplMenu('res','rnotes')}<textarea id="rnotes" rows="3" placeholder="Cause: … Fix: … Checked: …"></textarea>
 <label for="rep">Reply to ${esc(U(i.user).first)}</label>${tplMenu('reply','rep')}<textarea id="rep" rows="7" placeholder="Hi ${esc(U(i.user).first)}, …"></textarea>
 <button class="link sm" data-a="kb" data-id="replies">${ic('help','sm')} Writing to users</button><button class="pri-btn" data-a="doresolve">Resolve request</button>`)}
function escalateSheet(){const i=cur();sheet(`<div class="shh"><h3>Assign ${tk(i.no)}</h3>${X}</div>
 <label>Group<select id="team"><option value="">-- Select --</option>${TEAMS.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>
 <label for="enote">Notes for the group</label>${tplMenu('note','enote')}<textarea id="enote" rows="6" placeholder="Who, what, since when, how many affected, what I tried…"></textarea>
 <label for="erep">Reply to ${esc(U(i.user).first)}</label>${tplMenu('upd','erep')}<textarea id="erep" rows="5" placeholder="Hi ${esc(U(i.user).first)}, …"></textarea>
 <button class="link sm" data-a="kb" data-id="escalation">${ic('help','sm')} Escalation matrix</button><button class="pri-btn" data-a="doescalate">Assign</button>`)}
const strong=p=>p.length>=8&&[/[A-Z]/,/[a-z]/,/\d/,/[^A-Za-z0-9]/].filter(r=>r.test(p)).length>=3;
function pwdSheet(sam){const u=U(sam);sheet(wdlg('Reset Password',`
 <div class="wf"><label for="np1">New password:</label><input id="np1" type="password" autocomplete="new-password"></div><div class="wf"><label for="np2">Confirm password:</label><input id="np2" type="password" autocomplete="new-password"></div>
 <label class="wchk"><input type="checkbox" id="mc"> User must change password at next logon</label>
 <p class="wnote">The user must logoff and then logon again for the change to take effect.</p>
 <div class="wkv"><span>Account Lockout Status on this Domain Controller:</span><b>${u.locked?'Locked':'Unlocked'}</b></div>
 <label class="wchk ${u.locked?'':'dim'}"><input type="checkbox" id="ul" ${u.locked?'':'disabled'}> Unlock the user's account</label><p id="perr" class="bad"></p>`,
 `${wbtn('OK','dopwd',`data-u="${sam}"`,1)}${wbtn('Cancel','close')}`),'win-dlg')}
function doPwd(sam){const i=needTicket();if(!i)return;const u=U(sam);const p1=$('#np1').value,p2=$('#np2').value;
  if(p1!==p2){$('#perr').textContent='The passwords do not match. Type the new password in both text boxes.';return}
  if(!strong(p1)){$('#perr').textContent='The password does not meet the password policy requirements. Check the minimum password length (8), password complexity (3 of: uppercase, lowercase, number, symbol) and password history requirements.';return}
  const mc=$('#mc').checked,ul=$('#ul').checked;i.temps.push(p1);
  u.mustChange=mc;u.pwdExpired=false;u.pwdSet='Just now';if(ul){u.locked=false;u.badPwd=0}
  act(i,'reset',sam);if(ul)act(i,'unlock',sam);
  sys(i,`🗂 Reset password for ${sam}.${mc?' User must change password at next logon.':''}${ul?' Account unlocked.':''}`);adv(2);save();
  sheet(wdlg('Active Directory Domain Services',`<div class="wmsg">${ic('info','lg')}<p>The password for ${esc(u.first+' '+u.last)} has been changed.</p></div><p class="wnote">Give the temporary password to the user by phone. Never in the request, email or chat.</p>`,wbtn('OK','close','',1)),'win-dlg')}
function newUserSheet(step){const d=UI.nu||(UI.nu={});const where=`${DOMAIN}/${UI.ou}`;const hdr=`<div class="whdr">${WIN.user}<span>Create in: ${esc(where)}</span></div>`;
  if(!step||step===1)sheet(wdlg('New Object - User',`${hdr}
   <div class="two"><div class="wf col"><label for="nf">First name:</label><input id="nf" value="${esc(d.f||'')}"></div><div class="wf col"><label for="ni">Initials:</label><input id="ni" value="${esc(d.i||'')}"></div></div>
   <div class="wf"><label for="nl">Last name:</label><input id="nl" value="${esc(d.l||'')}"></div><div class="wf"><label>Full name:</label><input id="nfull" value="${esc(((d.f||'')+' '+(d.l||'')).trim())}" disabled></div>
   <div class="wf col"><label for="nsam">User logon name:</label><div class="inl"><input id="nsam" value="${esc(d.s||'')}" autocapitalize="off" autocomplete="off"><span class="wsuffix">@${DOMAIN}</span></div></div>`,
   `${wbtn('&lt; Back','',`disabled`)}${wbtn('Next &gt;','nu2','',1)}${wbtn('Cancel','close')}`),'win-dlg');
  if(step===2)sheet(wdlg('New Object - User',`${hdr}
   <div class="wf"><label for="nu1">Password:</label><input id="nu1" type="password" autocomplete="new-password"></div><div class="wf"><label for="nu2">Confirm password:</label><input id="nu2" type="password" autocomplete="new-password"></div>
   <label class="wchk"><input type="checkbox" id="nmc" checked> User must change password at next logon</label><label class="wchk"><input type="checkbox" id="ncc"> User cannot change password</label>
   <label class="wchk"><input type="checkbox" id="nne"> Password never expires</label><label class="wchk"><input type="checkbox" id="ndis"> Account is disabled</label><p id="perr" class="bad"></p>`,
   `${wbtn('&lt; Back','nu1')}${wbtn('Next &gt;','nu3','',1)}${wbtn('Cancel','close')}`),'win-dlg');
  if(step===3)sheet(wdlg('New Object - User',`${hdr}<p>When you click Finish, the following object will be created:</p>
   <div class="wsummary">Full name: ${esc(d.f+' '+d.l)}<br>User logon name: ${esc(d.s)}@${DOMAIN}<br>${d.mc?'The user must change the password at next logon.':''}${d.dis?'<br>The account is disabled.':''}</div>`,
   `${wbtn('&lt; Back','nu2b')}${wbtn('Finish','docreate','',1)}${wbtn('Cancel','close')}`),'win-dlg')}
function doCreate(){const i=needTicket();if(!i)return;const d=UI.nu;const sam=d.s.toLowerCase();
  if(U(sam)){toast('The object already exists: '+sam);return}
  S.ad.users[sam]={sam,first:d.f,last:d.l,title:'',dept:'',ou:UI.ou,phone:'',mgr:'',emp:'MF-'+(1200+Object.keys(S.ad.users).length),groups:['Domain Users'],pc:'',mbx:0.1,archive:false,mfaDev:'',revoked:false,
   enabled:!d.dis,locked:false,badPwd:0,pwdSet:'Just now',pwdExpired:false,mustChange:d.mc,mfa:'Not registered',lastLogon:'Never',desc:'',created:true};
  i.temps.push(d.p);act(i,'create',sam);sys(i,`🗂 Created user ${sam} in ${UI.ou}.`);adv(3);UI.nu=null;UI.sel=sam;save();closeSheet();toast(`Created ${sam}. Now set Organization and Member Of.`);renderDirList();userSheet(sam,'Organization')}

function showDebrief(i){const g=i.grade,def=T(i);const v=g.sec.length?['Security incident','bad']:g.score>=85?['Great work','good']:g.score>=70?['Solid — a few gaps','ok']:['Needs work','bad'];
  sheet(`<div class="shh"><h3>${tk(i.no)} feedback</h3>${X}</div>
  ${i.training?'<p class="k center">Training request: not counted toward promotion.</p>':''}<div class="score ${v[1]}"><b>${g.score}</b><span>/100 · ${v[0]}</span></div>
  ${g.sec.length?`<div class="alert">${ic('alert','sm')} ${g.sec.map(esc).join('<br>')}<br><span class="k">Score capped at 40.</span></div>`:''}
  <div class="sec">${g.lines.map(l=>`<div class="kv"><span>${l.ok?ic('checkCircle','sm ok'):ic('x','sm no')} ${esc(l.txt)}</span><b>${l.max?l.pts+'/'+l.max:l.pts}</b></div>`).join('')}</div>
  ${g.tips.length?`<div class="sec"><div class="sectitle">Writing tips</div>${g.tips.map(t=>`<p>• ${esc(t)}</p>`).join('')}</div>`:''}
  <div class="sec pro"><div class="sectitle">How a pro handles it</div><p>${esc(def.pro)}</p></div>
  <p class="k">Time taken: ${g.took} min (due within ${g.target} min for P${def.pri}).</p><button class="pri-btn" data-a="close">Back to requests</button>`);
  UI.view='queue';render()}
function showSummary(){const s=S.lastSummary;sheet(`<div class="shh"><h3>Shift complete</h3>${X}</div>${summaryCard(s)}
  <p>${s.sec?'There was a security incident this shift. Re-read Identity verification before your next one.':s.avg>=85?'Excellent shift. Keep it up.':s.avg>=70?'Good shift. Check the feedback on your lowest request.':'Tough shift. Read the "How a pro handles it" notes and try again tomorrow.'}</p>
  <button class="pri-btn" data-a="close">Done</button>`);render()}
