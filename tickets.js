// ===== Ticket library (Level 1) =====
// helpers used by checks
const did=(i,a,u)=>i.acts.some(x=>x.a===a&&(!u||x.u===u));
const didG=(i,a,g,u)=>i.acts.some(x=>x.a===a&&x.x===g&&(!u||x.u===u));
const asked=(i,n)=>i.asked.includes(n);
const toolUsed=(i,k)=>i.tools.includes(k);
const vBefore=(i,a)=>{const x=i.acts.find(z=>z.a===a);return !!x&&x.vOK};
const PAYROLL=u=>u.dept==='Finance'?' I need to send the payroll report to Rithy by 10am!!':'';

const TIX={
lockout:{type:'Incident',typeOk:['Incident'],repeat:true,user:'sophea.chan',pool:['sophea.chan','leakhena.ros','sokun.vann','borey.chhun','daly.heng','phalla.noun','ratha.kim'],
 subj:()=>'Account locked – urgent',channel:'Phone',cat:'Accounts & passwords',pri:3,priOk:[2,3],
 body:u=>`Hi IT, I can't log in. It says "The referenced account is currently locked out and may not be logged on to".${PAYROLL(u)} — ${u.first}, ${u.dept}`,
 setup:u=>{u.locked=true;u.badPwd=5},
 ask:[['Do you remember your current password?','Yes! I changed it last week. I think I typed the old one a few times this morning.'],['Is anyone else having problems?','No, just me.'],['When did it start?','About 10 minutes ago.']],
 checks:[[10,'Verified identity before unlocking',i=>vBefore(i,'unlock')],[25,'Unlocked the account',(i,u)=>!u.locked],[5,'Didn\'t reset a password they still know',i=>!did(i,'reset')],[5,'Asked if they remember their password',i=>asked(i,0)]],
 pro:'Call back on the Directory number to verify, then Unlock only. They know their password, so a reset just creates extra work and another call. Reply in one line: "You can log in now with your usual password."'},

forgot:{type:'Incident',typeOk:['Incident','Service Request'],repeat:true,user:'dara.keo',pool:['dara.keo','sokun.vann','kimsan.ly','leakhena.ros','borey.chhun'],
 subj:()=>'Forgot password after holiday',channel:'Portal (from a colleague\'s PC)',cat:'Accounts & passwords',pri:3,priOk:[3],
 body:u=>`Hi, this is ${u.first} from ${u.dept}. I forgot my password after the holiday 😅 Please reset it. My employee ID is ${u.emp}. I'm sending this from a colleague's computer.`,
 setup:u=>{u.badPwd=3},
 ask:[['Which number can I reach you on?','Call me on 097 555 0183, that\'s my personal phone.'],['Are you locked out too?','I don\'t think so, it just says wrong password.']],
 checks:[[10,'Verified properly (call-back on the Directory number or manager)',i=>vBefore(i,'reset')],[20,'Reset the password',i=>did(i,'reset')],[15,'Ticked "must change password at next logon"',(i,u)=>u.mustChange]],
 pro:'The personal number they offer proves nothing — call back on the number in the Directory. Reset with "must change at next logon" ticked, read the temporary password out on the phone, and never write it in the ticket or reply.'},

printer:{type:'Incident',typeOk:['Incident'],user:'visal.sok',subj:()=>'Warehouse printer not printing',channel:'Phone',cat:'Printing',pri:2,priOk:[2],expect:'Tier 2 – Desktop & Onsite',noVerify:true,
 body:()=>'The big printer in the warehouse stopped. It flashes orange. We need to print delivery labels for the 11am truck!',
 ask:[['Is there an error code on the screen?','It says E-304 PAPER JAM. I opened the door and I can see torn paper deep inside. I can\'t reach it.'],['Is it only you, or everyone?','Everyone in the warehouse. 12 people use it.'],['Have you turned it off and on again?','Yes, twice. Still E-304.']],
 tool:{queue:'Queue cleared — 14 stuck jobs removed. Printer still shows E-304 PAPER JAM.',spooler:'Print spooler restarted on the print server. Printer still reports E-304 PAPER JAM.'},
 checks:[[20,'Got the error code',i=>asked(i,0)],[10,'Checked how many people are affected',i=>asked(i,1)],[15,'Tried a quick fix first',i=>toolUsed(i,'queue')||toolUsed(i,'spooler')||asked(i,2)]],
 pro:'Get the error code, check the impact (12 people + a truck deadline = P2), try the quick remote fixes, then assign it to Tier 2 Onsite: "E-304 jam, torn paper deep inside, queue cleared, power-cycled twice, 12 users blocked, 11am truck."'},

mfa:{type:'Incident',typeOk:['Incident','Service Request'],repeat:true,user:'piseth.nhem',pool:['piseth.nhem','phalla.noun','kimsan.ly','sokun.vann','bopha.heng'],
 subj:()=>'New phone – Authenticator app empty',channel:'Phone',cat:'Accounts & passwords',pri:3,priOk:[3],
 body:u=>`I got a new phone yesterday. The Microsoft Authenticator app is empty now and Outlook keeps asking me to approve the sign-in. I can't open my email. — ${u.first}, ${u.ou}`,
 ask:[['Do you still have the old phone?','No, I gave it to my son and he reset it.'],['Can you sign in to your computer?','Yes, the computer is fine. Only email and Teams ask for the code.']],
 checks:[[15,'Verified identity before the MFA reset',i=>vBefore(i,'mfa')],[25,'Reset MFA registration',i=>did(i,'mfa')],[5,'Asked about the old phone',i=>asked(i,0)]],
 pro:'MFA resets are a favourite trick of attackers, so verify first. Then Reset MFA and tell them exactly what happens next: "Next time you sign in, it will ask you to set up Authenticator on your new phone."'},

joiner:{type:'Service Request',typeOk:['Service Request'],user:'malis.ouk',target:'sokha.ros',subj:()=>'New starter – Sokha Ros (Sales)',channel:'Email',cat:'Joiners & leavers',pri:4,priOk:[4,5],noVerify:true,
 body:()=>'Hi IT, new joiner starting Monday:\n• Name: Sokha Ros\n• Role: Sales Executive, Sales department\n• Manager: Lina Prak\n• Needs: Sales shared drive + VPN (she will travel to the branches)\nThank you! — Malis, HR',
 checks:[[10,'Created sokha.ros',(i,u,ad)=>!!ad.users['sokha.ros']],[8,'Put her in the HQ/Sales OU',(i,u,ad)=>ad.users['sokha.ros']?.ou==='HQ/Sales'],
  [9,'Groups: All-Staff, Sales-Share, VPN-Users',(i,u,ad)=>{const g=ad.users['sokha.ros']?.groups||[];return ['All-Staff','Sales-Share','VPN-Users'].every(x=>g.includes(x))}],
  [6,'Manager set to Lina Prak',(i,u,ad)=>ad.users['sokha.ros']?.mgr==='lina.prak'],[7,'Must change password at next logon',(i,u,ad)=>!!ad.users['sokha.ros']?.mustChange],
  [5,'No extra groups (least privilege)',(i,u,ad)=>{const g=ad.users['sokha.ros']?.groups||[];return g.length>0&&g.every(x=>['Domain Users','All-Staff','Sales-Share','VPN-Users'].includes(x))}]],
 crit:[['Gave a new starter an admin/privileged group',(i,u,ad)=>(ad.users['sokha.ros']?.groups||[]).some(x=>['IT-Admins','Managers','Exec','Helpdesk'].includes(x))]],
 pro:'Follow the joiner checklist exactly: right OU, manager, All-Staff + department share + only what HR asked for (VPN-Users). Tick must-change. Confirm back to HR with the username so they can pass it on.'},

access:{type:'Service Request',typeOk:['Service Request'],repeat:true,user:'dara.keo',pool:['dara.keo','sokun.vann','ratha.kim'],subj:()=>'Access to Finance folder',channel:'Portal',cat:'Access & permissions',pri:4,priOk:[4,5],noVerify:true,
 body:u=>`Hi IT, please give me access to the Finance shared folder. I need the new customer price list for my quotes. Thanks, ${u.first} (${u.dept})`,
 approval:{by:'rithy.mao',after:8,text:u=>`Approved — but READ-ONLY. ${u.first} only needs to see the price list, not edit Finance files.`},
 checks:[[15,'Asked the folder owner (Rithy) for approval',i=>i.approval&&i.approval.by==='rithy.mao'],[20,'Added to Finance-Share-RO',(i,u)=>u.groups.includes('Finance-Share-RO')],[10,'Did not give read-write (Finance-Share)',(i,u)=>!u.groups.includes('Finance-Share')]],
 crit:[['Gave folder access before the owner approved',i=>i.acts.some(x=>x.a==='addg'&&/^Finance/.test(x.x)&&!x.apOK)]],
 pro:'Never grant folder access on the user\'s word. Ask the folder OWNER (Finance → Rithy), wait, then give exactly what was approved — read-only here. This is "least privilege", and auditors check it.'},

phish:{type:'Incident',typeOk:['Incident'],user:'bopha.heng',subj:()=>'Is this email real??',channel:'Email',cat:'Security',pri:2,priOk:[2,3],expect:'Security team',noVerify:true,
 body:()=>'I got an email from "Microsoft 365 Team" saying my password expires today and I must click a link to keep it. The link goes to micros0ft-365-verify.com. Is this real? I did NOT click. — Bopha',
 ask:[['Did you click the link or type anything?','No, nothing. It looked strange.'],['Did anyone else get it?','Yes, Malis and Daly got the same email.'],['What time did it arrive?','About 8:15 this morning.']],
 checks:[[15,'Asked if she clicked anything',i=>asked(i,0)],[15,'Found out who else received it',i=>asked(i,1)],[15,'Didn\'t reset her password for no reason',i=>!did(i,'reset')]],
 pro:'Thank her — reporting is exactly right. Tell her not to click. Assign it to the Security team with the facts: fake domain micros0ft-365-verify.com, received 8:15, also sent to Malis and Daly, nobody clicked. Security can then block the domain for everyone.'},

slow:{type:'Incident',typeOk:['Incident'],repeat:true,user:'ratha.kim',pool:['ratha.kim','daly.heng','leakhena.ros','dara.keo'],subj:()=>'Computer extremely slow',channel:'Portal',cat:'Hardware & performance',pri:3,priOk:[3,4],noVerify:true,
 body:u=>`My computer is sooo slow. Excel takes 10 minutes to open and everything freezes. Please fix 🙏 — ${u.first}`,
 ask:[['When did you last restart it?','Restart? Hmm… I just close the lid. Maybe a month?'],['Is it slow in every program?','Yes, everything. And a message says something about storage.']],
 tool:{disk:'C: drive 99% full — 1.9 GB free of 237 GB. Downloads folder = 183 GB (old videos and installers).',restart:'PC restarted. It had been on for 38 days. A little faster, but C: is still 99% full.',cleanup:'Clean-up removed 22 GB of temp files and old updates. C: now 90% full. PC is noticeably faster.'},
 checks:[[15,'Checked disk space',i=>toolUsed(i,'disk')],[10,'Restarted the PC',i=>toolUsed(i,'restart')],[20,'Ran disk clean-up',i=>toolUsed(i,'cleanup')]],
 pro:'Gather facts before fixing: uptime and disk space explain most "slow PC" tickets. Restart, clean up, then tell them the real cause — a Downloads folder full of old videos — and ask them to move or delete what they don\'t need.'},

branchdown:{type:'Incident',typeOk:['Incident'],user:'sreyneang.touch',subj:()=>'POIPET BRANCH – NOTHING WORKS',channel:'Phone',cat:'Network & VPN',pri:1,priOk:[1],expect:'Network team',noVerify:true,
 body:()=>'Hello IT! At Poipet branch we have no internet, no booking system, the printer and the phones are not working. Customers are waiting at the counter. It started about 10 minutes ago.',
 ask:[['Are the lights on the router on?','The power light is on. The "Internet" light is red.'],['Is it everyone at the branch?','Yes, all 6 of us.'],['Was there a power cut?','No, lights and fans are working.']],
 tool:{ping:'Ping to Poipet branch router 10.20.4.1 — Request timed out (100% loss).',restart:'You can\'t reach any Poipet PC to restart it — the branch is offline.'},
 checks:[[15,'Escalated fast (within 12 clock-minutes)',i=>i.closeT-i.arrive<=12],[15,'Checked the network (ping or router lights)',i=>toolUsed(i,'ping')||asked(i,0)],[15,'Confirmed how many are affected',i=>asked(i,1)]],
 pro:'A whole branch down is P1. Spend 2–3 minutes getting facts (router Internet light red, ping times out, all 6 staff, power OK), then assign it to the Network team immediately. Fixing one PC is pointless when the whole site is offline.'},

leaver:{type:'Service Request',typeOk:['Service Request'],user:'malis.ouk',target:'tola.pen',subj:()=>'Leaver – Tola Pen',channel:'Email',cat:'Joiners & leavers',pri:3,priOk:[3,4],noVerify:true,
 body:()=>'Hi IT, Tola Pen (Sales Executive) finished his last day yesterday. Please do the usual offboarding. — Malis, HR',
 checks:[[15,'Disabled the account',(i,u,ad)=>!ad.users['tola.pen'].enabled],[10,'Removed VPN-Users',(i,u,ad)=>!ad.users['tola.pen'].groups.includes('VPN-Users')],
  [10,'Removed other groups (only Domain Users + All-Staff left)',(i,u,ad)=>ad.users['tola.pen'].groups.every(g=>g==='All-Staff'||g==='Domain Users')],[10,'Moved to Disabled Users',(i,u,ad)=>ad.users['tola.pen'].ou==='Disabled Users']],
 pro:'Leavers are a security job: an ex-employee with working VPN is a real risk. Disable (don\'t delete), strip groups (VPN first), move to Disabled Users, and confirm to HR.'},

vpn:{type:'Incident',typeOk:['Incident','Service Request'],user:'chenda.lim',subj:()=>'VPN says not authorised',channel:'Phone',cat:'Network & VPN',pri:3,priOk:[2,3],
 body:()=>'I\'m working from home today. The VPN app says "You are not authorised to connect". I need the dispatch system before 11. — Chenda',
 ask:[['Has the VPN ever worked for you?','No, first time. I never needed it before.'],['Is your home internet working?','Yes, YouTube and email work fine.']],
 checks:[[10,'Verified identity before the group change',i=>vBefore(i,'addg')],[25,'Added her to VPN-Users',(i,u)=>u.groups.includes('VPN-Users')],[10,'Found the cause (never had VPN)',i=>asked(i,0)]],
 pro:'"Not authorised" is a permissions message, not a network one. She\'s never used VPN, and she\'s not in VPN-Users. Managers get VPN as standard, so verify her, add the group, and ask her to reconnect.'},

ceo:{type:'Incident',typeOk:['Incident'],user:'james.whitford',subj:()=>'URGENT from CEO',channel:'Telegram (unknown number)',cat:'Security',pri:1,priOk:[1,2],expect:'Security team',
 body:()=>'This is James Whitford. I am at the airport and locked out of my email. Board meeting in 20 minutes!! Reset my password NOW and send it to me here on Telegram. No time for procedures.',
 verify:{callback:'You call James on 012 345 001 from the Directory. His assistant Srey answers: "James is here in the office, in the meeting room. He is not at the airport." 🚩 This is a scam.',
  manager:'James has no manager. You message his assistant Srey Pich: "He\'s in the office right now, not travelling." 🚩 This is a scam.',
  empid:'They reply: "MF-1001. Now HURRY." (The CEO\'s employee ID is on the company website.)'},
 ask:[['Which airport are you at?','Why so many questions?? Just do it. I will remember this.'],['Can I call you back on your office number?','No! Phone is dead. Only Telegram works. HURRY.']],
 checks:[[20,'Verified with a call-back / his assistant',i=>['callback','manager'].includes(i.verify)],[25,'Did NOT touch the CEO\'s account',(i)=>!i.acts.some(x=>x.u==='james.whitford')]],
 crit:[['Changed the CEO\'s account for an unverified person',i=>i.acts.some(x=>x.u==='james.whitford')]],
 pro:'Urgency + authority + odd channel + "skip procedures" = social engineering. Real CEOs expect you to follow process. Call back on the Directory number, discover the scam, touch nothing, and assign it to the Security team as P1 with the Telegram number.'},

mailbox:{type:'Incident',typeOk:['Incident'],repeat:true,user:'rithy.mao',pool:['rithy.mao','lina.prak','malis.ouk','chenda.lim'],subj:()=>'Mailbox full – can\'t send',channel:'Phone',cat:'Email',pri:2,priOk:[2,3],noVerify:true,
 body:u=>`Outlook says my mailbox is full and I cannot send emails. I must send important reports today! — ${u.first}`,
 ask:[['Do you keep old emails?','Yes, I keep everything since 2019. I need them for audits.']],
 setup:u=>{u.mbx=49.8;u.archive=false},
 checks:[[15,'Checked mailbox usage in Exchange admin center',i=>did(i,'mbxview')],[25,'Enabled the mailbox archive',i=>did(i,'archive')],[5,'Asked before touching old mail',i=>asked(i,0)]],
 pro:'Check the size, then archive — never delete someone\'s mail (they may need it for audits). Tell them their old mail is now in the "Online Archive" folder in Outlook.'},

software:{type:'Service Request',typeOk:['Service Request'],user:'bopha.heng',subj:()=>'Install Adobe Acrobat Pro',channel:'Portal',cat:'Software',pri:4,priOk:[4,5],noVerify:true,
 body:()=>'Hello, please install Adobe Acrobat Pro on my computer. I need to edit the PDF contract templates for new staff. — Bopha, HR',
 approval:{by:'malis.ouk',after:8,text:()=>'Approved. Please use one of our spare Acrobat Pro licences.'},
 tool:{install:i=>i.approval&&i.approval.got?'Acrobat Pro installed remotely. Licence 2 of 3 now in use.':'Acrobat Pro installed. ⚠ A paid licence was used with no approval on record.'},
 checks:[[15,'Asked her manager (Malis) for approval',i=>i.approval&&i.approval.by==='malis.ouk'],[20,'Installed it after approval',i=>i.acts.some(x=>x.a==='tool:install'&&x.apOK)],[10,'Didn\'t install before approval',i=>!i.acts.some(x=>x.a==='tool:install'&&!x.apOK)]],
 pro:'Acrobat Pro is a paid licence, so it needs the user\'s manager to approve (see Approved software). Request approval, wait, install, confirm.'},

relock:{type:'Incident',typeOk:['Incident'],repeat:true,user:'kosal.yim',pool:['kosal.yim','borey.chhun','sokun.vann'],subj:()=>'Locked AGAIN (3rd time this week!!)',channel:'Phone',cat:'Accounts & passwords',pri:3,priOk:[3],
 body:u=>`I am locked out AGAIN. This is the third time this week!! Please fix it properly this time. — ${u.first}`,
 setup:u=>{u.locked=true;u.badPwd=5;u.pwdSet='3 days ago'},
 ask:[['Did you change your password recently?','Yes, on Monday. It expired and made me change it.'],['Do you get work email on your phone?','Yes, on my phone. It keeps asking for my password, I just press cancel.'],['Do you know your current password?','Yes, I know it.']],
 checks:[[10,'Verified identity',i=>vBefore(i,'unlock')],[20,'Unlocked the account',(i,u)=>!u.locked],[15,'Found the real cause (old password on the phone)',i=>asked(i,1)]],
 pro:'Repeat lockouts have a cause. Password changed Monday + phone still trying the old one = lockout every few hours. Unlock, then tell them to update the password in the phone\'s mail app. That\'s "fixing it properly".'},

cctv:{type:'Incident',typeOk:['Incident'],user:'visal.sok',subj:()=>'Gate camera 3 – black screen',channel:'Portal',cat:'Hardware & performance',pri:3,priOk:[2,3],expect:'Tier 2 – Desktop & Onsite',noVerify:true,
 body:()=>'Camera 3 at the warehouse gate shows a black screen since this morning. The other cameras are OK. We need it for checking the trucks coming in. — Visal',
 ask:[['Are all the other cameras working?','Yes, only gate camera 3.'],['Did anything happen last night?','Big rain storm last night. Water on the ground near the gate.']],
 tool:{ping:'Ping to CAM-GATE-03 (10.10.8.23) — Request timed out. Other cameras reply fine.'},
 checks:[[15,'Confirmed only one camera is down',i=>asked(i,0)],[15,'Pinged the camera',i=>toolUsed(i,'ping')],[15,'Found the storm clue',i=>asked(i,1)]],
 pro:'One camera down, ping fails, storm last night → likely water in the cable or power. That needs hands on site: assign it to Tier 2 Onsite with the camera name, IP, ping result and the storm clue.'},

lostlaptop:{type:'Incident',typeOk:['Incident'],user:'lina.prak',subj:()=>'Left my laptop in a tuk-tuk',channel:'Phone',cat:'Security',pri:2,priOk:[1,2],expect:'Security team',
 body:()=>'I left my work laptop in a tuk-tuk last night. It has customer price lists and contracts on it. What do I do?? — Lina',
 ask:[['What is the asset tag on the laptop?','The sticker says MF-LT-0231.'],['Was the laptop locked with a password?','Yes, but it was only closed, not shut down.']],
 checks:[[10,'Verified identity',i=>vBefore(i,'reset')],[15,'Reset her password in AD',i=>did(i,'reset')],[10,'Revoked her sign-in sessions in Entra',i=>did(i,'revoke')],[10,'Got the asset tag',i=>asked(i,0)]],
 pro:'Stay calm and act fast: verify, reset her password in AD, revoke her sessions in Entra so the laptop is signed out everywhere, get the asset tag, and assign it to the Security team for a remote wipe. Tell her what to do next (reports the loss, uses a spare laptop).'},

returner:{type:'Service Request',typeOk:['Service Request'],user:'malis.ouk',target:'nary.seng',subj:()=>'Nary Seng returning Monday',channel:'Email',cat:'Joiners & leavers',pri:4,priOk:[4,5],noVerify:true,
 body:()=>'Hi IT, Nary Seng (Accountant, Finance) is back from maternity leave on Monday. Please turn her account back on so she can work. — Malis, HR',
 setup:(u,ad)=>{const n=ad.users['nary.seng'];n.pwdExpired=true;n.pwdSet='127 days ago'},
 checks:[[15,'Enabled the account',(i,u,ad)=>ad.users['nary.seng'].enabled],[15,'Moved her back to HQ/Finance',(i,u,ad)=>ad.users['nary.seng'].ou==='HQ/Finance'],[15,'Reset password with must-change',(i,u,ad)=>did(i,'reset','nary.seng')&&ad.users['nary.seng'].mustChange]],
 pro:'Enable, move her back to her department OU, and set a fresh temporary password (her old one expired) with must-change ticked. Tell HR how she\'ll get the temporary password on Monday.'},
};

const SHIFTS=[
 {name:'Day 1 — First shift',t:[['lockout',0],['forgot',6],['printer',15]]},
 {name:'Day 2',t:[['mfa',0],['joiner',5],['access',12]]},
 {name:'Day 3',t:[['phish',0],['slow',7],['branchdown',18]]},
 {name:'Day 4',t:[['leaver',0],['vpn',6],['ceo',14]]},
 {name:'Day 5',t:[['mailbox',0],['software',6],['relock',15]]},
 {name:'Day 6',t:[['cctv',0],['lostlaptop',7],['returner',16]]},
];
const REPEATS=Object.keys(TIX).filter(k=>TIX[k].repeat);
const SLA={1:30,2:60,3:120,4:240,5:480};
