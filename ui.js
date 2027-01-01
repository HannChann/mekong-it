// ===== UI =====
const tk=no=>'TKT'+String(no).padStart(7,'0');
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('on'),2600)}
function sheet(html,cls=''){const s=$('#sheet');s.innerHTML=`<div class="sh ${cls}" role="dialog" aria-modal="true">${html}</div>`;s.hidden=false;const f=s.querySelector('[autofocus]');if(f)f.focus()}
function closeSheet(){$('#sheet').hidden=true;$('#sheet').innerHTML=''}
const X='<button class="x" data-a="close" aria-label="Close">✕</button>';
const pill=p=>p?`<span class="pri p${p}">P${p}</span>`:`<span class="pri p0">New</span>`;
function stName(i){if(i.status==='closed')return i.outcome&&i.outcome.type==='escalate'?'Reassigned':'Resolved';return {new:'New',open:'In Progress',pending:'On Hold'}[i.status]}
const stChip=i=>`<span class="st st-${i.status}">${stName(i)}</span>`;
function slaTxt(i){if(i.status==='closed')return i.grade?`${i.grade.score}/100`:'';if(!i.triage)return '<span class="warn">Not categorised</span>';
  const left=i.arrive+SLA[i.triage.pri]-nowT();return left>=0?`SLA ${left}m left`:`<span class="bad">SLA breached</span>`}
function av(sam,big){return `<span class="av${big?' big':''}" aria-hidden="true">${esc(inits(sam))}</span>`}
function workingOn(){const open=S.shift?S.shift.tix.map(n=>S.tix[n]).filter(i=>i.status!=='closed'):[];
  return `<label class="working">Working on ticket<select id="active"><option value="">— none —</option>${open.map(i=>`<option value="${i.no}" ${S.active===i.no?'selected':''}>${tk(i.no)} ${esc(T(i).subj(U(i.user)))}</option>`).join('')}</select></label>`}

function render(){
  const v=UI.view==='ticket'?'queue':UI.view;
  document.querySelectorAll('.nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===v?'page':'false'));
  $('#clk').textContent=S.shift?clockStr(S.shift.clock):'Off shift';
  $('#medot').hidden=!S.mgr.some(m=>!m.read);
  const wide=matchMedia('(min-width:900px)').matches;document.body.classList.toggle('wide',wide);
  if(wide&&(UI.view==='queue'||UI.view==='ticket')){const i=UI.no&&S.tix[UI.no];
    $('#main').innerHTML=`<div class="split"><div class="lpane">${vQueue()}</div><div class="rpane">${UI.view==='ticket'&&i?vTicket():'<div class="card empty pick"><p>Select a ticket from the queue.</p></div>'}</div></div>`}
  else $('#main').innerHTML=({queue:vQueue,ticket:vTicket,dir:vDir,m365:vM365,kb:vKb,me:vMe}[UI.view]||vQueue)();
  if(UI.view==='dir')renderDirList();if(UI.view==='m365')renderCloudList();
  setSync(syncState);
}
function go(v,no){UI.view=v;if(no!==undefined)UI.no=no;render();$('#main').scrollTop=0}

// ---------- Queue ----------
function vQueue(){
  let h='';const unread=S.mgr.filter(m=>!m.read);
  if(unread.length)h+=`<button class="banner" data-a="msgs">✉️ ${unread.length} message${unread.length>1?'s':''} from your manager</button>`;
  if(!S.shift){const next=SHIFTS[S.shiftsDone];
    h+=`<div class="card train ${S.trained?'':'hl'}"><h3>🎓 Training shift with Mony</h3><p>Mony (senior admin) shows you exactly what to press, step by step. ${S.trained?'Redo it any time.':'<b>Do this first.</b>'} Doesn't count toward your score.</p><button class="${S.trained?'sec-btn wide':'pri-btn'}" data-a="train">Start training</button></div>`;
    h+=`<div class="card hero"><div class="k">Next shift</div><h2>${esc(next?next.name:'Day '+(S.shiftsDone+1))}</h2><p>${next?next.t.length:4} tickets · about 30–45 minutes</p><button class="pri-btn" data-a="clockin">Clock in</button></div>`;
    if(S.shiftsDone===0)h+=`<div class="card"><h3>Before your first shift</h3><p>Read these in <b>KB</b>:</p>
    <button class="link" data-a="kb" data-id="priority">① Impact, urgency & priority</button><button class="link" data-a="kb" data-id="verify">② Identity verification</button><button class="link" data-a="kb" data-id="replies">③ Writing to users</button></div>`;
    if(S.lastSummary)h+=summaryCard(S.lastSummary);return h+howCard()}
  const tix=S.shift.tix.map(n=>S.tix[n]);const open=tix.filter(i=>i.status!=='closed').sort((a,b)=>(a.triage?a.triage.pri:0)-(b.triage?b.triage.pri:0)||a.no-b.no);const done=tix.filter(i=>i.status==='closed');
  h+=`<div class="shifthead"><div><b>${esc(S.shift.name)}</b><span class="k"> · ${done.length}/${S.shift.arr.length} done</span></div><div class="k">Assignment group: Service Desk</div></div>`;
  if(!open.length&&!shiftComplete())h+=`<div class="card empty"><p>No open tickets assigned to you.</p></div>`;
  h+=open.map(rowT).join('');const ne=nextEvent();
  if(!actionable()&&ne!==null)h+=`<button class="sec-btn wide" data-a="skip">⏩ Skip ahead to ${clockStr(ne)}</button>`;
  if(shiftComplete())h+=`<div class="card hero"><h2>All tickets done 🎉</h2><button class="pri-btn" data-a="endshift">Clock out</button></div>`;
  if(done.length)h+=`<div class="sub">Closed this shift</div>`+done.map(rowT).join('');return h}
function rowT(i){const u=U(i.user);return `<button class="trow${UI.view==='ticket'&&UI.no===i.no?' sel':''}" data-a="open" data-no="${i.no}">
 <div class="tl">${pill(i.triage&&i.triage.pri)}<span class="num">${tk(i.no)}</span>${stChip(i)}<span class="sla">${slaTxt(i)}</span></div>
 <div class="tt">${esc(T(i).subj(u))}</div><div class="tf">${esc(u.first+' '+u.last)} · ${esc(u.dept)} · ${esc(T(i).channel)}${i.triage?' · '+esc(i.triage.type):''}</div></button>`}
function summaryCard(s){return `<div class="card"><div class="k">Last shift · ${esc(s.name)}</div><div class="stats"><div><b>${s.n}</b><span>tickets</span></div><div><b>${s.avg}</b><span>avg score</span></div><div><b>${s.sla}/${s.n}</b><span>in SLA</span></div><div><b class="${s.sec?'bad':''}">${s.sec}</b><span>security</span></div></div></div>`}
function howCard(){return `<details class="card"><summary><b>How shifts work</b></summary><p>① Open a ticket → fill in <b>Type, Category, Impact, Urgency</b>. Priority is calculated.</p><p>② Investigate: message the caller, verify identity, use AD, Microsoft 365 or a remote session.</p><p>③ <b>Resolve</b> (resolution code + notes + reply) or <b>Reassign</b> to another group.</p><p>Every action moves the shift clock. Watch the SLA.</p><p>Saves on this phone; syncs to your manager when you have signal.</p></details>`}

// ---------- Ticket ----------
function vTicket(){
  const i=S.tix[UI.no];if(!i)return vQueue();const def=T(i),u=U(i.user);const closed=i.status==='closed';
  let h=`<div class="thead"><button class="back" data-a="back" aria-label="Back to queue">‹</button><span class="num">${tk(i.no)}</span>${pill(i.triage&&i.triage.pri)}${stChip(i)}<span class="sla">${slaTxt(i)}</span></div>
  <h2 class="subj">${esc(def.subj(u))}</h2>
  <button class="who" data-a="contact" data-u="${i.user}">${av(i.user,1)}<div><b>Caller: ${esc(u.first+' '+u.last)}</b><span>${esc(u.title)} · ${esc(u.dept)}</span><span class="k">Channel: ${esc(def.channel)} · Opened ${clockStr(i.arrive)}</span></div></button>`;
  if(!closed)h+=coachCard(i);
  if(!closed&&(!i.triage||UI.edit)){const tr=i.triage||{};
    h+=`<div class="card form"><h3>① Categorise</h3>
   <div class="two"><label>Type<select id="ftype"><option value="">—</option>${['Incident','Service Request'].map(x=>`<option ${tr.type===x?'selected':''}>${x}</option>`).join('')}</select></label>
   <label>Category<select id="fcat"><option value="">—</option>${CATS.map(c=>`<option ${tr.cat===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label></div>
   <div class="two"><label>Impact<select id="fimp"><option value="">—</option>${[['1','1 - High'],['2','2 - Medium'],['3','3 - Low']].map(([v,l])=>`<option value="${v}" ${tr.imp==v?'selected':''}>${l}</option>`).join('')}</select></label>
   <label>Urgency<select id="furg"><option value="">—</option>${[['1','1 - High'],['2','2 - Medium'],['3','3 - Low']].map(([v,l])=>`<option value="${v}" ${tr.urg==v?'selected':''}>${l}</option>`).join('')}</select></label></div>
   <div class="kv"><span>Priority (calculated)</span><b id="fpri">${tr.pri?'P'+tr.pri+' - '+PNAME[tr.pri]:'—'}</b></div>
   <div class="kv"><span>Assignment group</span><b>Service Desk</b></div><div class="kv"><span>Assigned to</span><b>Chan Chisala</b></div>
   <button class="link" data-a="kb" data-id="priority">Impact, urgency & priority ›</button><button class="pri-btn" data-a="triage">Save</button></div>`}
  else if(i.triage)h+=`<div class="tri-done"><span>${esc(i.triage.type)} · ${esc(i.triage.cat)} · Impact ${i.triage.imp} · Urgency ${i.triage.urg} → <b>P${i.triage.pri} ${PNAME[i.triage.pri]}</b></span>${closed?'':'<button class="link sm" data-a="retriage">Edit</button>'}</div>`;
  h+=`<div class="sub">Activity</div><div class="tline">${i.log.map(logItem).join('')}</div>`;
  if(closed)return h+`<button class="sec-btn wide" data-a="debrief" data-no="${i.no}">See feedback (${i.grade.score}/100)</button>`;
  h+=`<div class="sub">② Investigate</div><div class="tools">
   <button data-a="ask">💬 Message caller</button><button data-a="verify">🪪 Verify identity</button>
   <button data-a="toAD">🗂 Active Directory</button><button data-a="to365">☁️ Microsoft 365</button>
   <button data-a="rtools">🖥 Remote session</button><button data-a="approval">✅ Request approval</button>
   <button data-a="note">📝 Work note</button>${i.training?'':'<button data-a="hint">🧑‍💼 Ask Mony (−3)</button>'}</div>
   <div class="sub">③ Close out</div><div class="finish"><button class="sec-btn" data-a="escalate">⬆ Reassign</button><button class="pri-btn" data-a="resolve">✔ Resolve</button></div>
   <p class="k center">${i.status==='pending'?'⏸ On Hold – Awaiting approval. You can skip ahead from the queue.':S.active===i.no?'Changes in AD and Microsoft 365 are logged to this ticket.':''}</p>`;
  return h}
function coachCard(i){const st=guideSteps(i);const curIx=st.findIndex(s=>!s.tip&&!s.done);
  const head=`<div class="ch"><span class="av">MC</span><div><b>Mony Chea</b><span class="k">Senior Systems Admin</span></div></div>`;
  if(i.training)return `<div class="coach">${head}<p class="k">Follow the steps in order. Each one ticks itself off when you've done it.</p><ol>${st.map((s,n)=>`<li class="${s.tip?'tip':s.done?'done':n===curIx?'cur':''}">${s.tip?'':s.done?'✅ ':n===curIx?'👉 ':'⬜ '}${esc(s.t)}</li>`).join('')}</ol></div>`;
  if(i.hintIx!=null&&st[i.hintIx]&&!st[i.hintIx].done){const tips=st.filter(s=>s.tip);return `<div class="coach">${head}<p><b>Next:</b> ${esc(st[i.hintIx].t)}</p>${tips.map(s=>`<p class="tipline">${esc(s.t)}</p>`).join('')}</div>`}
  return ''}
function logItem(l){
  if(l.k==='msg')return `<div class="msg them">${av(l.who)}<div class="bub"><div class="k">${esc(nm(l.who))} · ${clockStr(l.t)}</div>${esc(l.txt).replace(/\n/g,'<br>')}</div></div>`;
  if(l.k==='me')return `<div class="msg me"><div class="bub"><div class="k">Additional comments (customer visible) · ${clockStr(l.t)}</div>${esc(l.txt)}</div></div>`;
  if(l.k==='note')return `<div class="note"><div class="k">Work notes · ${clockStr(l.t)}</div>${esc(l.txt)}</div>`;
  return `<div class="sys"><span class="k">${clockStr(l.t)}</span> ${esc(l.txt)}</div>`}

// ---------- Active Directory Users and Computers ----------
function vDir(){
  return `<div class="win"><div class="wt">Active Directory Users and Computers</div>
  <div class="tree"><span class="k">📁</span> <button class="crumb" data-a="ou" data-ou="All">${DOMAIN}</button>${UI.ou!=='All'?` ▸ <b>${esc(UI.ou)}</b>`:''}</div></div>
  ${workingOn()}
  <div class="srch"><input id="q" type="search" placeholder="Find Users, Contacts, and Groups…" value="${esc(UI.q)}" autocomplete="off"><button class="sec-btn" data-a="newuser" title="New → User">New ▸ User</button></div>
  <div class="ous">${['All',...OUS].map(o=>`<button data-a="ou" data-ou="${esc(o)}" aria-pressed="${UI.ou===o}">${o==='All'?'All (find)':'📁 '+esc(o)}</button>`).join('')}</div>
  <div class="cols"><span>Name</span><span>Type</span><span>Description</span></div><div id="dirlist"></div>`}
function renderDirList(){
  const q=UI.q.toLowerCase();const list=Object.values(S.ad.users).filter(u=>(UI.ou==='All'||u.ou===UI.ou)&&(!q||(u.first+' '+u.last+' '+u.sam).toLowerCase().includes(q))).sort((a,b)=>a.first.localeCompare(b.first));
  const el=$('#dirlist');if(!el)return;
  el.innerHTML=list.map(u=>`<button class="urow ad" data-a="user" data-u="${u.sam}"><span class="ico">${u.enabled?'👤':'👤<i>⬇</i>'}</span><div><b>${esc(u.first+' '+u.last)}</b><span>User · ${esc(u.desc||u.ou)}</span></div></button>`).join('')||'<p class="k center">No objects found.</p>'}
function userSheet(sam,tab){
  const u=U(sam);if(!u)return;UI.tab=tab||UI.tab||'General';const t=UI.tab;UI.uSam=sam;
  const tabs=['General','Account','Organization','Member Of','Attribute Editor'];
  let body='';
  if(t==='General')body=`<div class="two"><label>First name<input value="${esc(u.first)}" disabled></label><label>Last name<input value="${esc(u.last)}" disabled></label></div>
   <label>Display name<input value="${esc(u.first+' '+u.last)}" disabled></label><label>Description<input id="gdesc" value="${esc(u.desc)}"></label>
   <label>Office<input value="${esc(u.ou)}" disabled></label><label>Telephone number<input value="${esc(u.phone)}" disabled></label><label>E-mail<input value="${esc(u.sam)}@${EMAIL}" disabled></label>
   <button class="pri-btn" data-a="applyGen" data-u="${sam}">Apply</button>`;
  if(t==='Account')body=`<label>User logon name<input value="${esc(u.sam)}@${DOMAIN}" disabled></label><label>User logon name (pre-Windows 2000)<input value="MEKONG\\${esc(u.sam)}" disabled></label>
   <label class="chk ${u.locked?'':'dim'}"><input type="checkbox" id="aunlock" ${u.locked?'':'disabled'}> ${u.locked?'Unlock account. This account is currently locked out on this Active Directory Domain Controller.':'Unlock account'}</label>
   <div class="sectitle">Account options</div>
   <label class="chk"><input type="checkbox" id="amust" ${u.mustChange?'checked':''}> User must change password at next logon</label>
   <label class="chk dim"><input type="checkbox" disabled> User cannot change password</label>
   <label class="chk dim"><input type="checkbox" disabled> Password never expires</label>
   <label class="chk"><input type="checkbox" id="adis" ${u.enabled?'':'checked'}> Account is disabled</label>
   <div class="kv"><span>Account expires</span><b>Never</b></div><button class="pri-btn" data-a="applyAcc" data-u="${sam}">Apply</button>`;
  if(t==='Organization')body=`<label>Job Title<input id="otitle" value="${esc(u.title)}"></label><label>Department<input id="odept" value="${esc(u.dept)}"></label>
   <label>Company<input value="Mekong Freight Co." disabled></label>
   <label>Manager<select id="omgr"><option value="">(none)</option>${Object.values(S.ad.users).filter(x=>x.sam!==sam).sort((a,b)=>a.first.localeCompare(b.first)).map(x=>`<option value="${x.sam}" ${u.mgr===x.sam?'selected':''}>${esc(x.first+' '+x.last)}</option>`).join('')}</select></label>
   <button class="pri-btn" data-a="applyOrg" data-u="${sam}">Apply</button>`;
  if(t==='Member Of')body=`<div class="cols two-c"><span>Name</span><span>Active Directory Domain Services Folder</span></div>
   ${u.groups.map(g=>`<label class="grow"><input type="radio" name="gsel" value="${esc(g)}"><b>${esc(g)}</b><span>${DOMAIN}/Groups</span></label>`).join('')}
   <div class="btns"><button data-a="gadd" data-u="${sam}">Add…</button><button data-a="grem" data-u="${sam}">Remove</button></div>
   <div id="gpick"></div>`;
  if(t==='Attribute Editor'){const uac=u.enabled?512:514;body=[['badPwdCount',u.badPwd],['description',u.desc||'<not set>'],['lastLogonTimestamp',u.lastLogon],['lockoutTime',u.locked?'(locked – today)':'0'],['pwdLastSet',u.mustChange?'0 (must change)':u.pwdSet],['userAccountControl',uac+(uac===514?' (ACCOUNTDISABLE | NORMAL_ACCOUNT)':' (NORMAL_ACCOUNT)')],['whenCreated',u.created?'Today':'2023-03-14']].map(([k,v])=>`<div class="kv mono"><span>${k}</span><b>${esc(v)}</b></div>`).join('')+'<p class="k">Read-only view. (Shown when View → Advanced Features is on.)</p>'}
  sheet(`<div class="shh"><div><h3>${esc(u.first+' '+u.last)} Properties</h3></div>${X}</div>
   <div class="menu"><span class="k">Actions:</span><button data-a="pwd" data-u="${sam}">Reset Password…</button><button data-a="mv" data-u="${sam}">Move…</button><button data-a="ad" data-op="${u.enabled?'disable':'enable'}" data-u="${sam}">${u.enabled?'Disable Account':'Enable Account'}</button></div>
   <div class="tabs">${tabs.map(x=>`<button data-a="utab" data-t="${x}" aria-pressed="${x===t}">${x}</button>`).join('')}</div><div class="tabbody">${body}</div>`)}
function needTicket(){
  if(!S.shift){toast('Clock in first — changes need a ticket');return null}
  const i=S.tix[S.active];if(!i||i.status==='closed'){toast('Choose "Working on ticket" first');return null}return i}
function adOp(op,sam,x,quiet){
  const i=needTicket();if(!i)return false;const u=U(sam);
  const m={unlock:()=>{u.locked=false;u.badPwd=0;return `Unlocked ${sam}`},disable:()=>{u.enabled=false;return `Disabled ${sam}`},enable:()=>{u.enabled=true;return `Enabled ${sam}`},
   mustchange:()=>{u.mustChange=!!x;return `${sam}: "User must change password at next logon" ${x?'ticked':'cleared'}`},
   remg:()=>{u.groups=u.groups.filter(g=>g!==x);return `Removed ${sam} from ${x}`},addg:()=>{if(!u.groups.includes(x))u.groups.push(x);return `Added ${sam} to ${x}`},
   move:()=>{u.ou=x;return `Moved ${sam} to ${x}`},desc:()=>{u.desc=x;return `${sam}: description set to "${x}"`},
   mfa:()=>{u.mfa='Not registered';u.mfaDev='';return `Entra: required MFA re-registration for ${sam}`},revoke:()=>{u.revoked=true;return `Entra: revoked all sign-in sessions for ${sam}`},
   archive:()=>{u.archive=true;if(u.mbx>40)u.mbx=17.3;return `Exchange: enabled mailbox archive for ${sam}`}};
  const txt=m[op]();sys(i,(['mfa','revoke','archive'].includes(op)?'☁️ ':'🗂 ')+txt);act(i,op,sam,x);adv(2);save();if(!quiet)toast(`Done — logged to ${tk(i.no)}`);return true}
function pickGroup(sam){$('#gpick').innerHTML=`<div class="dlg"><b>Select Groups</b><label>Enter the object names to select<input id="gname" placeholder="e.g. VPN-Users" autocomplete="off"></label><div id="gres" class="k"></div><div class="btns"><button data-a="gcheck">Check Names</button><button data-a="gok" data-u="${sam}">OK</button></div></div>`;$('#gname').focus()}
function checkNames(){const v=$('#gname').value.trim().toLowerCase();const r=$('#gres');if(!v){r.textContent='Type a group name.';return null}
  const ex=GROUPS.find(g=>g.toLowerCase()===v);const m=ex?[ex]:GROUPS.filter(g=>g.toLowerCase().startsWith(v));
  if(m.length===1){$('#gname').value=m[0];r.innerHTML=`✔ <u>${esc(m[0])}</u>`;return m[0]}
  if(!m.length){r.innerHTML=`<span class="bad">Name Not Found: An object (Group) with the following name cannot be found: "${esc(v)}".</span>`;return null}
  r.innerHTML='Multiple Names Found: '+m.map(g=>`<button class="link sm" data-a="gchoose" data-g="${esc(g)}">${esc(g)}</button>`).join(' ');return null}

// ---------- Microsoft 365 ----------
function vM365(){const c=UI.cloud||'entra';
  return `<div class="seg2"><button data-a="cloud" data-c="entra" aria-pressed="${c==='entra'}">Entra admin center</button><button data-a="cloud" data-c="exo" aria-pressed="${c==='exo'}">Exchange admin center</button></div>
  <div class="win"><div class="wt">${c==='entra'?'Home › Entra ID › Users › All users':'Exchange admin center › Recipients › Mailboxes'}</div></div>${workingOn()}
  <input id="cq" type="search" placeholder="Search" value="${esc(UI.cq||'')}" autocomplete="off"><div id="cloudlist"></div>`}
function renderCloudList(){const el=$('#cloudlist');if(!el)return;const q=(UI.cq||'').toLowerCase();const c=UI.cloud||'entra';
  const list=Object.values(S.ad.users).filter(u=>!q||(u.first+' '+u.last+' '+u.sam).toLowerCase().includes(q)).sort((a,b)=>a.first.localeCompare(b.first));
  el.innerHTML=list.map(u=>c==='entra'?`<button class="urow" data-a="entra" data-u="${u.sam}">${av(u.sam)}<div><b>${esc(u.first+' '+u.last)}</b><span>${esc(u.sam)}@${EMAIL} · ${u.enabled?'Enabled':'Disabled'} · On-premises sync: Yes</span></div></button>`
   :`<button class="urow" data-a="exo" data-u="${u.sam}">${av(u.sam)}<div><b>${esc(u.first+' '+u.last)}</b><span>${esc(u.sam)}@${EMAIL} · UserMailbox</span></div></button>`).join('')}
function entraSheet(sam){const u=U(sam);
  sheet(`<div class="shh">${av(sam,1)}<div><h3>${esc(u.first+' '+u.last)}</h3><span class="k">${esc(u.sam)}@${EMAIL}</span></div>${X}</div>
  <div class="sec"><div class="sectitle">Overview</div><div class="kv"><span>Account enabled</span><b>${u.enabled?'Yes':'No'} (synced from on-premises AD)</b></div><div class="kv"><span>Last sign-in</span><b>${u.revoked?'Sessions revoked':esc(u.lastLogon)}</b></div><div class="kv"><span>Job title</span><b>${esc(u.title)}</b></div></div>
  <div class="sec"><div class="sectitle">Authentication methods</div>${u.mfaDev?`<div class="kv"><span>Microsoft Authenticator</span><b>${esc(u.mfaDev)}</b></div><div class="kv"><span>Phone number</span><b>+855 ${esc(u.phone.slice(1))}</b></div>`:'<p class="k">No usable methods. User will be asked to register at next sign-in.</p>'}
   <div class="btns"><button data-a="cl" data-op="mfa" data-u="${sam}">Require re-register multifactor authentication</button><button data-a="cl" data-op="revoke" data-u="${sam}">Revoke sessions</button></div>
   <p class="k">Passwords for synced users are reset in Active Directory, not here.</p></div>`)}
function exoSheet(sam){const u=U(sam);const i=S.tix[S.active];
  if(S.shift&&i&&i.status!=='closed'&&i.user===sam&&!i.acts.some(x=>x.a==='mbxview')){act(i,'mbxview',sam);sys(i,`☁️ Exchange: viewed ${sam}'s mailbox usage`);adv(1);save()}
  const pct=Math.min(100,u.mbx/50*100);
  sheet(`<div class="shh">${av(sam,1)}<div><h3>${esc(u.first+' '+u.last)}</h3><span class="k">${esc(u.sam)}@${EMAIL}</span></div>${X}</div>
  <div class="sec"><div class="sectitle">Mailbox usage</div><div class="bar"><i style="width:${pct}%" class="${pct>95?'full':''}"></i></div><p><b>${u.mbx} GB</b> used of 50 GB ${pct>95?'<span class="bad">· Mailbox is full: sending is blocked</span>':''}</p></div>
  <div class="sec"><div class="sectitle">Others › Mailbox archive</div><div class="kv"><span>Mailbox archive</span><b>${u.archive?'Enabled':'None'}</b></div>
   ${u.archive?'':`<label class="chk"><input type="checkbox" id="arch"> Enable mailbox archive</label><button class="pri-btn" data-a="cl" data-op="archive" data-u="${sam}">Save</button>`}</div>`)}

// ---------- Knowledge ----------
function vKb(){return `<div class="win"><div class="wt">Knowledge base · Mekong Freight IT</div></div><button class="urow" data-a="playbooks"><div><b>📗 Playbooks: step by step for each ticket type</b></div><span>›</span></button>`+KB.map(k=>`<button class="urow" data-a="kb" data-id="${k.id}"><div><b>${esc(k.t)}</b></div><span>›</span></button>`).join('')}
function playbooks(){sheet(`<div class="shh"><h3>Playbooks</h3>${X}</div><p class="k">Every ticket: ① read ② categorise ③ check (verify, ask) ④ fix ⑤ close (resolve or reassign).</p>`+Object.keys(GUIDE).map(k=>{const d=TIX[k],g=GUIDE[k];
  return `<details class="pb"><summary><b>${esc(d.subj(U(d.user)||{first:'',dept:''}))}</b> <span class="k">${esc(d.type)}</span></summary><ol><li>Categorise: ${esc(d.type)} · ${esc(d.cat)} · Impact ${g.iu[0]} · Urgency ${g.iu[1]}</li>${g.s.map(([t,f])=>`<li class="${f?'':'tip'}">${esc(t)}</li>`).join('')}<li>${d.expect?'Reassign → '+esc(d.expect):'Resolve → Solved (Permanently) + reply to the caller'}</li></ol></details>`}).join(''))}
function kbSheet(id){const k=KB.find(x=>x.id===id);sheet(`<div class="shh"><h3>${esc(k.t)}</h3>${X}</div><div class="kbb">${k.b}</div>`)}

// ---------- Me ----------
function vMe(){
  const me=U('chan.chisala');const P=promo();const all=P.every(p=>p.ok);const R=S.results;const avg=R.length?Math.round(R.reduce((a,r)=>a+r.score,0)/R.length):0;
  return `<div class="card prof">${av('chan.chisala',1)}<div><h2>Chan Chisala</h2><span>IT Service Desk Analyst · Level 1</span><span class="k">${esc(me.emp)} · reports to Vannak Sok</span></div></div>
  <div class="card"><h3>Promotion to Level 2 (IT Support, Tier 2)</h3>${P.map(p=>`<div class="kv"><span>${p.ok?'✅':'⬜'} ${esc(p.t)}</span><b>${esc(p.show)}</b></div>`).join('')}
   ${S.promo?`<p class="k">Review requested ${esc(S.promo)} — your manager will set up your review interview.</p>`:`<button class="pri-btn" data-a="promo" ${all?'':'disabled'}>Request promotion review</button>`}</div>
  <div class="card"><h3>My record</h3><div class="stats"><div><b>${S.shiftsDone}</b><span>shifts</span></div><div><b>${R.length}</b><span>tickets</span></div><div><b>${avg}</b><span>avg score</span></div><div><b class="${R.some(r=>r.sec)?'bad':''}">${R.filter(r=>r.sec).length}</b><span>security</span></div></div>
   ${R.length?`<details><summary>Ticket history</summary>${R.slice().reverse().map(r=>`<div class="kv"><span>${tk(r.no)} ${esc(TIX[r.def].subj(U(r.user)||{}))}</span><b class="${r.sec?'bad':r.score>=80?'good':''}">${r.score}</b></div>`).join('')}</details>`:''}</div>
  <div class="card"><h3>Messages</h3>${S.mgr.slice().reverse().map(m=>`<button class="urow" data-a="msg" data-id="${esc(m.id)}"><div><b>${m.read?'':'● '}${esc(m.from)}</b><span>${esc(m.text.slice(0,70))}…</span></div></button>`).join('')}</div>
  <div class="card"><h3>My knowledge articles</h3><p class="k">Write up a fix you learned, in your own words. Your manager approves them.</p>
   ${S.kb.map(k=>`<button class="urow" data-a="mykb" data-id="${esc(k.id)}"><div><b>${k.approved?'✅ ':''}${esc(k.title)}</b><span>${k.approved?'Approved':k.feedback?'Feedback: '+esc(k.feedback):'Waiting for review'}</span></div></button>`).join('')}
   <button class="sec-btn wide" data-a="newkb">＋ Write an article</button></div>
  ${window.PWA&&window.MekongSync?`<div class="card"><h3>Sync across devices</h3>${MekongSync.on()?`<p>✅ Connected · <span id="synclbl">${esc(MekongSync.label())}</span></p><p class="k">This device: ${esc(MekongSync.device())}. Your phone and laptop share one save. Open the app on either one and carry on where you left off.</p><div class="btns"><button data-a="syncnow2">Sync now</button><button data-a="syncoff">Disconnect</button></div>`:`<p>Share one save between your phone and laptop: start a ticket on one, finish it on the other.</p><button class="pri-btn" data-a="syncsetup">Set up sync</button>`}</div>`:''}
  <div class="card"><h3>${window.PWA?'Weekly report':'Sync & backup'}</h3>${window.PWA?'<p class="k">For your manager: tap <b>Copy weekly report</b> and paste it to Claude. Paste codes from Vannak into <b>Code from Vannak</b>.</p>':`<p class="k">${{offline:'Offline — everything is saved on this device.',pending:'Changes will sync when you have signal.',ok:'Synced with your manager.',busy:'Syncing…'}[syncState]}</p>`}
   <div class="btns">${window.PWA?'<button data-a="export">Copy weekly report</button><button data-a="import">Code from Vannak</button>':'<button data-a="syncnow">Sync now</button><button data-a="export">Backup code</button><button data-a="import">Restore</button>'}<button data-a="theme">Theme</button></div></div></div>`}

// ---------- ticket action sheets ----------
function cur(){return S.tix[UI.no]}
function askSheet(){const i=cur(),def=T(i);sheet(`<div class="shh"><h3>Message ${esc(U(i.user).first)}</h3>${X}</div><p class="k">Each question takes 3 minutes.</p>
 ${(def.ask||[]).map((q,n)=>`<button class="opt" data-a="askq" data-n="${n}" ${i.asked.includes(n)?'disabled':''}>${esc(q[0])}${i.asked.includes(n)?' ✓':''}</button>`).join('')||'<p>Nothing useful to ask here — the message says it all.</p>'}`)}
function verifySheet(){const i=cur();const u=U(i.user);sheet(`<div class="shh"><h3>Verify identity</h3>${X}</div><p class="k">Takes 4 minutes.</p>
 <button class="opt" data-a="ver" data-c="callback">📞 Call back on the Directory number (${esc(u.phone)})</button>
 <button class="opt" data-a="ver" data-c="manager">👔 Ask their manager to confirm${u.mgr?' ('+esc(nm(u.mgr))+')':''}</button>
 <button class="opt" data-a="ver" data-c="empid">🔢 Ask for their employee ID</button>
 <button class="opt" data-a="ver" data-c="skip">⏭ Skip — it's obviously them</button>${i.verify?`<p class="k">Current: ${esc(i.verify)}</p>`:''}`)}
function doVerify(c){const i=cur(),def=T(i),u=U(i.user);
  const txt=(def.verify&&def.verify[c])||{callback:`You call ${u.first} back on ${u.phone} from the Directory. It's really them. ✔ Identity confirmed.`,
   manager:`You message ${u.mgr?nm(u.mgr):'their manager'}, who confirms the request is genuine. ✔ Identity confirmed.`,
   empid:`They give employee ID ${u.emp}. (Employee IDs are printed on staff badges — anyone nearby could know it.)`,skip:'You skip verification.'}[c];
  if(!vOK(i)||c==='callback'||c==='manager')i.verify=c;sys(i,'🪪 '+txt);adv(c==='skip'?0:4);save();closeSheet();render()}
const TOOLDEF={ping:u=>`Pinging ${u.pc} [10.10.1.${u.emp.slice(-2)}]: Reply time<1ms TTL=128. Sent 4, Received 4, Lost 0 (0% loss).`,disk:()=>'Local Disk (C:) — 96.4 GB free of 237 GB.',cleanup:()=>'Disk Cleanup freed 1.2 GB.',
 restart:()=>'Computer restarted and is back online.',queue:()=>'Print queue is empty.',spooler:()=>'Print Spooler service restarted. Status: Running.',events:()=>'No critical or error events in the last 24 hours.',av:()=>'No current threats.',install:()=>'No software request is linked to this ticket.'};
function toolSheet(){const i=cur(),u=U(i.user);sheet(`<div class="shh"><h3>Quick Assist</h3>${X}</div><p class="k">Remote session with ${esc(u.first)}'s PC <b>${esc(u.pc)}</b>. Each action takes 4 minutes.</p>
 ${Object.entries(TOOLS).map(([k,t])=>`<button class="opt" data-a="tool" data-k="${k}">${esc(t)}${i.tools.includes(k)?' ✓':''}</button>`).join('')}`)}
function doTool(k){const i=cur(),def=T(i);let r=def.tool&&def.tool[k];if(typeof r==='function')r=r(i);if(!r)r=TOOLDEF[k](U(i.user));
  if(!i.tools.includes(k))i.tools.push(k);act(i,'tool:'+k,null,k);sys(i,`🖥 ${TOOLS[k]}: ${r}`);adv(4);save();closeSheet();render()}
function approvalSheet(){const i=cur();const mgrs=Object.values(S.ad.users).filter(u=>u.groups.includes('Managers')&&u.enabled);
 sheet(`<div class="shh"><h3>Request approval</h3>${X}</div><p class="k">Who should approve this? The ticket goes On Hold until they reply.</p>
 ${mgrs.map(u=>`<button class="opt" data-a="appr" data-u="${u.sam}">${esc(u.first+' '+u.last)} · ${esc(u.title)}</button>`).join('')}`)}
function doApproval(by){const i=cur(),def=T(i);if(i.approval&&!i.approval.answered){toast('Already waiting for a reply');return}
  const ok=!!(def.approval&&def.approval.by===by);i.approval={by,ok,got:false,answered:false,due:nowT()+2+(ok?def.approval.after:5)};
  i.status='pending';sys(i,`✅ Approval requested from ${nm(by)} · State: On Hold – Awaiting approval`);adv(2);save();closeSheet();render()}
function noteSheet(){sheet(`<div class="shh"><h3>Work notes</h3>${X}</div><p class="k">Internal — only IT sees this.</p><textarea id="nt" rows="4" autofocus></textarea><button class="pri-btn" data-a="savenote">Post work note</button>`)}
function resolveSheet(){const i=cur();sheet(`<div class="shh"><h3>Resolve ${tk(i.no)}</h3>${X}</div>
 <label>Resolution code<select id="rcode">${['Solved (Permanently)','Solved (Workaround)','Not Solved (Not Reproducible)','Not Solved (Too Costly)'].map(x=>`<option>${x}</option>`).join('')}</select></label>
 <label>Resolution notes (internal)<textarea id="rnotes" rows="3" placeholder="What was wrong and what fixed it"></textarea></label>
 <label>Additional comments to ${esc(U(i.user).first)} (customer visible)<textarea id="rep" rows="5" placeholder="Hi ${esc(U(i.user).first)}, …"></textarea></label>
 <button class="link" data-a="kb" data-id="replies">Writing to users ›</button><button class="pri-btn" data-a="doresolve">Resolve</button>`)}
function escalateSheet(){const i=cur();sheet(`<div class="shh"><h3>Reassign ${tk(i.no)}</h3>${X}</div>
 <label>Assignment group<select id="team"><option value="">—</option>${TEAMS.map(t=>`<option>${esc(t)}</option>`).join('')}</select></label>
 <label>Work notes (for the next group)<textarea id="enote" rows="5" placeholder="Who, what, since when, how many affected, what I tried…"></textarea></label>
 <label>Additional comments to ${esc(U(i.user).first)} (customer visible)<textarea id="erep" rows="3" placeholder="Hi ${esc(U(i.user).first)}, …"></textarea></label>
 <button class="link" data-a="kb" data-id="escalation">Escalation matrix ›</button><button class="pri-btn" data-a="doescalate">Reassign</button>`)}
const strong=p=>p.length>=8&&[/[A-Z]/,/[a-z]/,/\d/,/[^A-Za-z0-9]/].filter(r=>r.test(p)).length>=3;
function pwdSheet(sam){const u=U(sam);sheet(`<div class="shh"><h3>Reset Password</h3>${X}</div>
 <label>New password<input id="np1" type="password" autocomplete="new-password"></label><label>Confirm password<input id="np2" type="password" autocomplete="new-password"></label>
 <label class="chk"><input type="checkbox" id="mc"> User must change password at next logon</label>
 <p class="k">The user must log off and then log on again for the change to take effect.</p>
 <div class="kv"><span>Account Lockout Status on this Domain Controller</span><b>${u.locked?'Locked':'Unlocked'}</b></div>
 <label class="chk ${u.locked?'':'dim'}"><input type="checkbox" id="ul" ${u.locked?'':'disabled'}> Unlock the user's account</label>
 <p id="perr" class="bad"></p><button class="pri-btn" data-a="dopwd" data-u="${sam}">OK</button>`)}
function doPwd(sam){const i=needTicket();if(!i)return;const u=U(sam);const p1=$('#np1').value,p2=$('#np2').value;
  if(p1!==p2){$('#perr').textContent='The passwords do not match. Type the new password in both text boxes.';return}
  if(!strong(p1)){$('#perr').textContent='The password does not meet the password policy requirements. Check the minimum password length (8), password complexity (3 of: uppercase, lowercase, number, symbol) and password history requirements.';return}
  const mc=$('#mc').checked,ul=$('#ul').checked;i.temps.push(p1);
  u.mustChange=mc;u.pwdExpired=false;u.pwdSet='Just now';if(ul){u.locked=false;u.badPwd=0}
  act(i,'reset',sam);if(ul)act(i,'unlock',sam);
  sys(i,`🗂 Reset password for ${sam}.${mc?' User must change password at next logon.':''}${ul?' Account unlocked.':''}`);adv(2);save();
  sheet(`<div class="shh"><h3>Active Directory Domain Services</h3>${X}</div><p>ℹ️ The password for ${esc(u.first+' '+u.last)} has been changed.</p><p class="k">Give the temporary password to the user by phone. Never in the ticket, email or chat.</p><button class="pri-btn" data-a="close">OK</button>`)}
function newUserSheet(step){const d=UI.nu||(UI.nu={});const where=`${DOMAIN}/${UI.ou}`;
  if(!step||step===1)sheet(`<div class="shh"><h3>New Object – User</h3>${X}</div><p class="k">Create in: ${esc(where)}</p>
   <div class="two"><label>First name<input id="nf" value="${esc(d.f||'')}"></label><label>Initials<input id="ni" value="${esc(d.i||'')}"></label></div>
   <label>Last name<input id="nl" value="${esc(d.l||'')}"></label><label>Full name<input id="nfull" value="${esc(((d.f||'')+' '+(d.l||'')).trim())}" disabled></label>
   <label>User logon name<div class="inl"><input id="nsam" value="${esc(d.s||'')}" autocapitalize="off" autocomplete="off"><span class="k nowrap">@${DOMAIN}</span></div></label>
   <button class="pri-btn" data-a="nu2">Next ›</button>`);
  if(step===2)sheet(`<div class="shh"><h3>New Object – User</h3>${X}</div><p class="k">Create in: ${esc(where)}</p>
   <label>Password<input id="nu1" type="password" autocomplete="new-password"></label><label>Confirm password<input id="nu2" type="password" autocomplete="new-password"></label>
   <label class="chk"><input type="checkbox" id="nmc" checked> User must change password at next logon</label><label class="chk"><input type="checkbox" id="ncc"> User cannot change password</label>
   <label class="chk"><input type="checkbox" id="nne"> Password never expires</label><label class="chk"><input type="checkbox" id="ndis"> Account is disabled</label>
   <p id="perr" class="bad"></p><div class="btns"><button data-a="nu1">‹ Back</button><button data-a="nu3">Next ›</button></div>`);
  if(step===3)sheet(`<div class="shh"><h3>New Object – User</h3>${X}</div><p>When you click Finish, the following object will be created:</p>
   <div class="sec"><p>Full name: <b>${esc(d.f+' '+d.l)}</b></p><p>User logon name: <b>${esc(d.s)}@${DOMAIN}</b></p><p>${d.mc?'The user must change the password at next logon.':'The user does not have to change the password.'}</p>${d.dis?'<p>The account is disabled.</p>':''}<p class="k">In: ${esc(where)}</p></div>
   <div class="btns"><button data-a="nu2b">‹ Back</button><button data-a="docreate">Finish</button></div>`)}
function doCreate(){const i=needTicket();if(!i)return;const d=UI.nu;const sam=d.s.toLowerCase();
  if(U(sam)){toast('The object already exists: '+sam);return}
  S.ad.users[sam]={sam,first:d.f,last:d.l,title:'',dept:'',ou:UI.ou,phone:'',mgr:'',emp:'MF-'+(1200+Object.keys(S.ad.users).length),groups:['Domain Users'],pc:'',mbx:0.1,archive:false,mfaDev:'',revoked:false,
   enabled:!d.dis,locked:false,badPwd:0,pwdSet:'Just now',pwdExpired:false,mustChange:d.mc,mfa:'Not registered',lastLogon:'Never',desc:'',created:true};
  i.temps.push(d.p);act(i,'create',sam);sys(i,`🗂 Created user ${sam} in ${UI.ou}.`);adv(3);UI.nu=null;save();closeSheet();toast(`Created ${sam} — now set Organization and Member Of`);renderDirList();UI.tab='Organization';userSheet(sam,'Organization')}

function showDebrief(i){const g=i.grade,def=T(i);const v=g.sec.length?['Security incident','bad']:g.score>=85?['Great work','good']:g.score>=70?['Solid — a few gaps','ok']:['Needs work','bad'];
  sheet(`<div class="shh"><h3>${tk(i.no)} feedback</h3>${X}</div>
  ${i.training?'<p class="k center">🎓 Training ticket: not counted toward promotion.</p>':''}<div class="score ${v[1]}"><b>${g.score}</b><span>/100 · ${v[0]}</span></div>
  ${g.sec.length?`<div class="alert">🚨 ${g.sec.map(esc).join('<br>🚨 ')}<br><span class="k">Score capped at 40.</span></div>`:''}
  <div class="sec">${g.lines.map(l=>`<div class="kv"><span>${l.ok?'✅':'❌'} ${esc(l.txt)}</span><b>${l.max?l.pts+'/'+l.max:l.pts}</b></div>`).join('')}</div>
  ${g.tips.length?`<div class="sec"><div class="sectitle">Writing tips</div>${g.tips.map(t=>`<p>• ${esc(t)}</p>`).join('')}</div>`:''}
  <div class="sec pro"><div class="sectitle">How a pro handles it</div><p>${esc(def.pro)}</p></div>
  <p class="k">Time taken: ${g.took} min (SLA ${g.target} min for P${def.pri}).</p><button class="pri-btn" data-a="close">Back to queue</button>`);
  UI.view='queue';render()}
function showSummary(){const s=S.lastSummary;sheet(`<div class="shh"><h3>Shift complete</h3>${X}</div>${summaryCard(s)}
  <p>${s.sec?'There was a security incident this shift. Re-read Identity verification before your next one.':s.avg>=85?'Excellent shift. Keep it up.':s.avg>=70?'Good shift. Check the feedback on your lowest ticket.':'Tough shift. Read the "How a pro handles it" notes and try again tomorrow.'}</p>
  <button class="pri-btn" data-a="close">Done</button>`);render()}
