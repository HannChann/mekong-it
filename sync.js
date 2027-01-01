// ===== Mekong IT — cross-device sync =====
// Keeps one save file (save.json) in a private GitHub repo and mirrors the app's
// localStorage keys to it. Works offline: changes wait and push when there's signal.
(function(){
  const KEYS=['mekong-sim-v1','mekong-sim-v1-theme','busterm-stats','busterm-v2'];
  const CFG='mekong-sync-cfg',META='mekong-sync-meta',DEV='mekong-sync-device';
  const REPO_DEFAULT='HannChann/mekong-it-save',FILE='save.json';
  const rawSet=Storage.prototype.setItem,rawRemove=Storage.prototype.removeItem;
  let applying=false,booting=true,timer=null,busy=false,state='off',lastOk=null,listeners=[];
  const ls=window.localStorage;
  const j=(k,d)=>{try{return JSON.parse(ls.getItem(k))??d}catch(e){return d}};
  const cfg=()=>j(CFG,null);
  const meta=()=>j(META,{updatedAt:0,dirty:false,sha:null});
  const setMeta=m=>rawSet.call(ls,META,JSON.stringify(m));
  let device=ls.getItem(DEV);if(!device){device=(/iPhone|iPad|Android/i.test(navigator.userAgent)?'phone':'laptop')+'-'+Math.random().toString(36).slice(2,6);rawSet.call(ls,DEV,device)}

  function setState(s,why){state=s;if(s==='ok')lastOk=new Date();
    const el=document.getElementById('sync');if(el){el.dataset.s={ok:'ok',busy:'busy',pending:'pending',off:'offline',error:'pending'}[s]||'offline';el.title=label()}
    listeners.forEach(f=>{try{f(s,why)}catch(e){}})}
  function label(){return {off:'Sync not set up – saved on this device only',ok:'Synced'+(lastOk?' at '+lastOk.toTimeString().slice(0,5):''),busy:'Syncing…',pending:'Waiting for signal – will sync automatically',error:'Sync problem – will retry'}[state]}

  // Watch writes to the app's save keys
  function touched(k){if(applying||!KEYS.includes(k))return;const m=meta();m.dirty=true;if(!booting)m.updatedAt=Date.now();setMeta(m);schedule(4000)}
  Storage.prototype.setItem=function(k,v){rawSet.call(this,k,v);if(this===ls)touched(k)};
  Storage.prototype.removeItem=function(k){rawRemove.call(this,k);if(this===ls)touched(k)};

  const b64e=s=>btoa(unescape(encodeURIComponent(s))),b64d=s=>decodeURIComponent(escape(atob(s.replace(/\s/g,''))));
  function api(path,opt={}){const c=cfg();return fetch(`https://api.github.com/repos/${c.repo}/${path}`,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(opt.headers||{})}})}
  async function getRemote(){const r=await api('contents/'+FILE);if(r.status===404)return null;if(!r.ok)throw new Error('get '+r.status);
    const d=await r.json();return {sha:d.sha,data:JSON.parse(b64d(d.content))}}
  function snapshot(){const keys={};KEYS.forEach(k=>{const v=ls.getItem(k);if(v!==null)keys[k]=v});return keys}
  function apply(rem){applying=true;try{KEYS.forEach(k=>{const v=rem.data.keys[k];if(v==null)rawRemove.call(ls,k);else rawSet.call(ls,k,v)})}finally{applying=false}
    setMeta({updatedAt:rem.data.updatedAt,dirty:false,sha:rem.sha});setState('ok');location.reload()}

  async function push(){
    const c=cfg();if(!c){setState('off');return}
    if(!navigator.onLine){setState('pending');return}
    const m=meta();if(!m.dirty){setState('ok');return}
    if(busy){schedule(3000);return}busy=true;setState('busy');
    try{
      for(let attempt=0;attempt<2;attempt++){
        const rem=await getRemote();
        if(rem&&rem.data.updatedAt>m.updatedAt){apply(rem);return}          // the other device is newer: take its save
        const body={message:`save from ${device}`,content:b64e(JSON.stringify({updatedAt:m.updatedAt||Date.now(),device,keys:snapshot()})),...(rem?{sha:rem.sha}:{})};
        const r=await api('contents/'+FILE,{method:'PUT',body:JSON.stringify(body)});
        if(r.ok){const d=await r.json();const now=meta();setMeta({updatedAt:m.updatedAt,dirty:now.updatedAt!==m.updatedAt,sha:d.content.sha});setState('ok');if(now.updatedAt!==m.updatedAt)schedule(1500);return}
        if(r.status===401||r.status===403){setState('error','The sync key was refused. Set it up again in Me → Sync.');return}
        if(r.status!==409&&r.status!==422)throw new Error('put '+r.status);
      }
      setState('error');schedule(15000);
    }catch(e){setState(navigator.onLine?'error':'pending');schedule(20000)}
    finally{busy=false}
  }
  async function pull(){
    const c=cfg();if(!c){setState('off');booting=false;return}
    if(!navigator.onLine){setState('pending');booting=false;return}
    try{setState('busy');const rem=await getRemote();const m=meta();
      if(rem&&rem.data.updatedAt>(m.updatedAt||0)&&!(m.dirty&&m.updatedAt>rem.data.updatedAt)){booting=false;apply(rem);return}
      booting=false;if(m.dirty||!rem){const mm=meta();mm.dirty=true;if(!mm.updatedAt)mm.updatedAt=Date.now();setMeta(mm);await push()}else setState('ok');
    }catch(e){booting=false;setState(navigator.onLine?'error':'pending')}
  }
  function schedule(ms){clearTimeout(timer);timer=setTimeout(push,ms)}

  async function connect(token,repo){
    token=(token||'').trim();repo=(repo||REPO_DEFAULT).trim();
    if(!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(token))return 'That doesn\'t look like a GitHub token (it starts with github_pat_).';
    const r=await fetch(`https://api.github.com/repos/${repo}`,{cache:'no-store',headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json'}}).catch(()=>null);
    if(!r)return 'No internet connection. Try again when you have signal.';
    if(r.status===401)return 'GitHub refused this token. Check you copied all of it.';
    if(r.status===404)return `This token can't see ${repo}. Give it access to that repository.`;
    if(!r.ok)return 'GitHub error '+r.status+'. Try again.';
    rawSet.call(ls,CFG,JSON.stringify({token,repo}));booting=false;await pull();return null}
  function disconnect(){rawRemove.call(ls,CFG);setState('off')}

  window.MekongSync={on:()=>!!cfg(),get state(){return state},label,device:()=>device,connect,disconnect,
    syncNow:async()=>{const m=meta();if(m.dirty)await push();else await pull()},onChange:f=>listeners.push(f)};

  // Pull when the app opens or comes back to the front; push before it goes to the background
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pull();else if(meta().dirty)push()});
  window.addEventListener('online',()=>pull());
  window.addEventListener('pagehide',()=>{if(meta().dirty)push()});
  setTimeout(()=>{booting=false},6000);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>pull());else pull();
})();
