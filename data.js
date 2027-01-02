// ===== Mekong Freight Co. — world data =====
const DOMAIN='mekongfreight.local';
const OUS=['HQ/Executive','HQ/Finance','HQ/Sales','HQ/HR','HQ/Operations','HQ/IT','HQ/Admin','Warehouse','Branch-Poipet','Branch-Sihanoukville','Disabled Users'];
const GROUPS=['Domain Users','All-Staff','Finance-Share','Finance-Share-RO','Sales-Share','HR-Share','Warehouse-Share','VPN-Users','Managers','Exec','IT-Admins','Helpdesk','Branch-Poipet','Branch-Sihanoukville'];
const CATS=['Accounts & passwords','Access & permissions','Joiners & leavers','Hardware & performance','Printing','Software','Network & VPN','Email','Security'];
const EMAIL='mekongfreight.com.kh';
const PRIO={'1-1':1,'1-2':2,'1-3':3,'2-1':2,'2-2':3,'2-3':4,'3-1':3,'3-2':4,'3-3':5};
const PNAME={1:'Critical',2:'High',3:'Moderate',4:'Low',5:'Planning'};
const TEAMS=['Tier 2 – Desktop & Onsite','Network team','Systems team (servers)','Security team','Vendor'];
const DEPT_OU={Finance:'HQ/Finance',Sales:'HQ/Sales',HR:'HQ/HR',Operations:'HQ/Operations',Executive:'HQ/Executive',IT:'HQ/IT',Admin:'HQ/Admin'};
// [sam, first, last, title, dept, ou, phone, manager, empId, groups, extra]
const STAFF=[
['sophea.chan','Sophea','Chan','Accounts Officer','Finance','HQ/Finance','012 345 104','rithy.mao','MF-1042','All-Staff,Finance-Share'],
['rithy.mao','Rithy','Mao','Finance Manager','Finance','HQ/Finance','012 345 100','james.whitford','MF-1008','All-Staff,Finance-Share,Managers,VPN-Users'],
['kosal.yim','Kosal','Yim','Finance Clerk','Finance','HQ/Finance','012 345 117','rithy.mao','MF-1121','All-Staff,Finance-Share'],
['leakhena.ros','Leakhena','Ros','Accounts Payable Officer','Finance','HQ/Finance','012 345 109','rithy.mao','MF-1095','All-Staff,Finance-Share'],
['nary.seng','Nary','Seng','Accountant','Finance','Disabled Users','012 345 112','rithy.mao','MF-1066','All-Staff,Finance-Share',{enabled:false,desc:'Maternity leave – disabled by IT (#0944)'}],
['dara.keo','Dara','Keo','Sales Executive','Sales','HQ/Sales','012 345 207','lina.prak','MF-1107','All-Staff,Sales-Share'],
['sokun.vann','Sokun','Vann','Sales Executive','Sales','HQ/Sales','012 345 209','lina.prak','MF-1124','All-Staff,Sales-Share'],
['tola.pen','Tola','Pen','Sales Executive','Sales','HQ/Sales','012 345 212','lina.prak','MF-1139','All-Staff,Sales-Share,VPN-Users'],
['lina.prak','Lina','Prak','Sales Manager','Sales','HQ/Sales','012 345 200','james.whitford','MF-1011','All-Staff,Sales-Share,Managers,VPN-Users'],
['sreyneang.touch','Sreyneang','Touch','Customer Service Officer','Sales','Branch-Poipet','012 345 402','lina.prak','MF-1150','All-Staff,Branch-Poipet'],
['kimsan.ly','Kimsan','Ly','Dispatcher','Operations','Branch-Poipet','012 345 405','chenda.lim','MF-1152','All-Staff,Warehouse-Share,Branch-Poipet'],
['bopha.heng','Bopha','Heng','HR Officer','HR','HQ/HR','012 345 305','malis.ouk','MF-1090','All-Staff,HR-Share'],
['malis.ouk','Malis','Ouk','HR Manager','HR','HQ/HR','012 345 300','james.whitford','MF-1005','All-Staff,HR-Share,Managers,VPN-Users'],
['chenda.lim','Chenda','Lim','Operations Manager','Operations','HQ/Operations','012 345 500','james.whitford','MF-1009','All-Staff,Warehouse-Share,Managers'],
['visal.sok','Visal','Sok','Warehouse Supervisor','Operations','Warehouse','012 345 510','chenda.lim','MF-1072','All-Staff,Warehouse-Share'],
['borey.chhun','Borey','Chhun','Warehouse Clerk','Operations','Warehouse','012 345 514','visal.sok','MF-1143','All-Staff,Warehouse-Share'],
['ratha.kim','Ratha','Kim','Logistics Coordinator','Operations','HQ/Operations','012 345 521','chenda.lim','MF-1118','All-Staff,Warehouse-Share'],
['piseth.nhem','Piseth','Nhem','Dispatcher','Operations','Branch-Sihanoukville','012 345 601','chenda.lim','MF-1131','All-Staff,Warehouse-Share,Branch-Sihanoukville'],
['phalla.noun','Phalla','Noun','Customer Service Officer','Sales','Branch-Sihanoukville','012 345 603','lina.prak','MF-1148','All-Staff,Branch-Sihanoukville'],
['daly.heng','Daly','Heng','Receptionist','Admin','HQ/Admin','012 345 010','malis.ouk','MF-1101','All-Staff'],
['james.whitford','James','Whitford','Chief Executive Officer','Executive','HQ/Executive','012 345 001','','MF-1001','All-Staff,Managers,Exec,VPN-Users',{vip:true}],
['srey.pich','Srey','Pich','Executive Assistant','Executive','HQ/Executive','012 345 002','james.whitford','MF-1020','All-Staff,Exec'],
['vannak.sok','Vannak','Sok','IT Manager','IT','HQ/IT','012 345 900','james.whitford','MF-1003','All-Staff,IT-Admins,Managers,VPN-Users'],
['mony.chea','Mony','Chea','Systems Administrator','IT','HQ/IT','012 345 910','vannak.sok','MF-1030','All-Staff,IT-Admins,VPN-Users'],
['chan.chisala','Chan','Chisala','IT Help Desk Analyst','IT','HQ/IT','012 345 920','vannak.sok','MF-1200','All-Staff,Helpdesk'],
];
const FOLDER_OWNER={'Finance-Share':'rithy.mao','Finance-Share-RO':'rithy.mao','Sales-Share':'lina.prak','HR-Share':'malis.ouk','Warehouse-Share':'chenda.lim'};
const LOGONS=['Today 07:52','Today 07:58','Today 08:01','Yesterday 17:40','Today 07:46','Today 08:03'];
function freshAD(){
  const users={};
  STAFF.forEach((r,i)=>{const x=r[10]||{};users[r[0]]={sam:r[0],first:r[1],last:r[2],title:r[3],dept:r[4],ou:r[5],phone:r[6],mgr:r[7],emp:r[8],groups:['Domain Users',...r[9].split(',')],pc:'MF-PC-'+r[8].slice(3),mbx:+(3+((i*7.3)%14)).toFixed(1),archive:false,mfaDev:i%3?'iPhone':'Samsung Galaxy',revoked:false,
    enabled:x.enabled!==false,locked:false,badPwd:0,pwdSet:'14 days ago',pwdExpired:false,mustChange:false,mfa:'Registered',lastLogon:x.enabled===false?'112 days ago':LOGONS[i%LOGONS.length],desc:x.desc||'',vip:!!x.vip}});
  return {users};
}

// ===== Tools (remote / desk actions) =====
const TOOLS={ping:'Command Prompt → ping',disk:'File Explorer → This PC (disk space)',cleanup:'Disk Cleanup (cleanmgr)',restart:'Restart (shutdown /r /t 0)',queue:'Print Management → clear queue',spooler:'services.msc → restart Print Spooler',events:'Event Viewer → System log',av:'Windows Security → Quick scan',install:'Company Portal → install app'};

// ===== Knowledge base (company SOPs) =====
const KB=[
{id:'priority',t:'Impact, urgency & priority',b:`<p>You set <b>Impact</b> and <b>Urgency</b>. ServiceDesk Plus works out <b>Priority</b> from the priority matrix.</p>
<p><b>Impact</b> = how much of the business is hit.<br>1 High: whole company, a whole site/branch, or company data at risk<br>2 Medium: a team or department, or several people<br>3 Low: one person</p>
<p><b>Urgency</b> = how fast it must be fixed.<br>1 High: work has stopped, a hard deadline, or an active attack<br>2 Medium: slowed down, or there's a workaround<br>3 Low: can wait, or it's planned (a future start date)</p>
<table><tr><th></th><th>Urg 1</th><th>Urg 2</th><th>Urg 3</th></tr><tr><th>Imp 1</th><td>P1 Critical</td><td>P2 High</td><td>P3 Moderate</td></tr><tr><th>Imp 2</th><td>P2 High</td><td>P3 Moderate</td><td>P4 Low</td></tr><tr><th>Imp 3</th><td>P3 Moderate</td><td>P4 Low</td><td>P5 Planning</td></tr></table>
<p><b>Resolve within:</b> P1 30 min · P2 60 min · P3 2 h · P4 4 h · P5 8 h (shift-clock minutes).</p>
<p><b>Type:</b> <b>Incident</b> = something is broken or a security event. <b>Service Request</b> = someone wants something (access, new starter, software).</p>`},
{id:'verify',t:'Identity verification',b:`<p><b>Verify identity before ANY account change</b>: unlock, password reset, MFA reset, group change.</p>
<p>✔ Accepted: <b>call them back</b> on the number in the Directory (not a number they give you), or get their <b>manager</b> to confirm.</p>
<p>✘ Not enough: employee ID (it's printed on badges), knowing their email, or "I'm in a hurry".</p>
<p>If verification fails or feels wrong → stop, and assign the request to the <b>Security team</b>.</p>`},
{id:'password',t:'Password reset & account unlock',b:`<p><b>Locked out but knows password?</b> Unlock only. Don't reset.</p>
<p><b>Forgot password?</b> Verify → Reset → tick <b>"User must change password at next logon"</b>.</p>
<p><b>Never send a password by email or chat.</b> Tell them the temporary password by phone.</p>
<p><b>Keeps getting locked?</b> Find the cause. Usually an old password saved on a phone, laptop or mapped drive.</p>`},
{id:'mfa',t:'MFA reset (new or lost phone)',b:`<p>1. Verify identity (call back or manager).</p><p>2. <b>Microsoft 365 → Entra admin center</b> → Users → user → Authentication methods → <b>Require re-register multifactor authentication</b>.</p><p>3. Tell the user: next sign-in will ask them to set up the Authenticator app again on the new phone.</p>`},
{id:'access',t:'Access requests (shared folders)',b:`<p><b>No access without the folder owner's approval.</b> Use <b>Request approval</b> and pick the <b>owner</b>, not the user's own manager.</p>
<table><tr><th>Folder group</th><th>Owner</th></tr><tr><td>Finance-Share / Finance-Share-RO</td><td>Rithy Mao</td></tr><tr><td>Sales-Share</td><td>Lina Prak</td></tr><tr><td>HR-Share</td><td>Malis Ouk</td></tr><tr><td>Warehouse-Share</td><td>Chenda Lim</td></tr></table>
<p><b>Least privilege:</b> give only what was approved. "-RO" = read-only.</p><p><b>VPN-Users:</b> standard for all managers (no approval needed, but verify identity). Anyone else needs their manager's approval.</p>`},
{id:'joiners',t:'New starters (joiners)',b:`<p>1. In AD, click the department's OU, then <b>New → User</b>. Logon name = first.last</p><p>2. Set a temporary password, keep <b>must change at next logon</b> ticked.</p><p>3. Properties → <b>Organization</b>: job title, department, manager.</p><p>4. Properties → <b>Member Of → Add…</b>: <b>All-Staff</b> + their department share + only extras HR asked for (e.g. VPN-Users).</p>
<table><tr><th>Dept</th><th>OU</th><th>Share group</th></tr><tr><td>Finance</td><td>HQ/Finance</td><td>Finance-Share</td></tr><tr><td>Sales</td><td>HQ/Sales</td><td>Sales-Share</td></tr><tr><td>HR</td><td>HQ/HR</td><td>HR-Share</td></tr><tr><td>Operations</td><td>HQ/Operations</td><td>Warehouse-Share</td></tr></table>`},
{id:'leavers',t:'Leavers',b:`<p>Only act on a request from <b>HR</b>.</p><p>1. <b>Disable</b> the account (never delete – we keep it 90 days).</p><p>2. Member Of: remove all groups except Domain Users and All-Staff (especially <b>VPN-Users</b>).</p><p>3. Move to the <b>Disabled Users</b> OU.</p><p>4. Confirm to HR.</p>`},
{id:'escalation',t:'Escalation matrix',b:`<table><tr><th>Team</th><th>Handles</th></tr>
<tr><td>Tier 2 – Desktop & Onsite</td><td>Hardware faults, printers needing hands-on, CCTV cameras, anything needing someone on site</td></tr>
<tr><td>Network team</td><td>Internet, Wi-Fi, branch connections, firewalls</td></tr>
<tr><td>Systems team</td><td>Servers, shared drives down for everyone, email server</td></tr>
<tr><td>Security team</td><td>Phishing, scams, lost/stolen devices, anything suspicious</td></tr>
<tr><td>Vendor</td><td>Only via Tier 2</td></tr></table>
<p><b>A good escalation note</b> says: who, what, since when, how many affected, what you already tried.</p>`},
{id:'replies',t:'Writing to users',b:`<p>Keep it short and human:</p><p>1. <b>Greet</b> them by first name.</p><p>2. Say <b>what you did</b> (or who is now working on it).</p><p>3. Say <b>what they need to do</b>.</p><p>4. Ask them to <b>let you know</b> if it's still not working.</p>
<p class="k">Example: "Hi Sophea, I've unlocked your account – you can log in now with your usual password. Let me know if you have any more trouble. – Chan, IT"</p><p><b>Resolution (technicians only):</b> Cause · Fix · Checked.</p><p><b>Notes when you assign:</b> Who · What · Since · Impact · Tried.</p><p>Use the <b>Templates</b> buttons in the Resolve and Assign windows, then fill in the [brackets].</p>`},
{id:'software',t:'Approved software',b:`<p><b>Install freely:</b> Chrome, Adobe Acrobat Reader, 7-Zip, Zoom, Telegram Desktop.</p><p><b>Needs manager approval (paid licence):</b> Adobe Acrobat Pro, Microsoft Project, Visio.</p><p>Approver = the user's <b>own manager</b>.</p>`},
{id:'security',t:'Phishing & scams',b:`<p>User reports a suspicious email → thank them, tell them <b>not to click</b>, escalate to <b>Security team</b> with who received it and whether anyone clicked.</p>
<p><b>Urgent request + pressure + unusual channel</b> (Telegram, unknown number, "send the password here") = classic social engineering. Don't act. Verify with a call-back, then escalate to Security.</p>`},
{id:'lost',t:'Lost or stolen devices',b:`<p>1. Verify it's the real owner.</p><p>2. <b>Reset their password</b> in AD (must change at next logon), then in Entra <b>Revoke sessions</b> so the laptop is signed out of email/files.</p><p>3. Escalate to <b>Security team</b> for a remote wipe. Include the <b>asset tag</b> and what data was on it.</p>`},
{id:'email',t:'Email: mailbox full',b:`<p>Mailbox limit is 50 GB. Check it in <b>Exchange admin center → Recipients → Mailboxes</b>. Fix: <b>Mailbox archive → Enabled</b> (moves mail older than 1 year). Tell the user where their old mail now lives ("Online Archive" folder in Outlook).</p>`},
{id:'printcctv',t:'Printers & CCTV',b:`<p>Try the easy things: clear the print queue, check the error code, ask if others are affected.</p><p>Paper jam deep inside, hardware errors, broken cameras/cables → <b>Tier 2 – Desktop & Onsite</b>.</p>`},
];
