(function(){
'use strict';
const by=id=>document.getElementById(id),form=by('calculator'),result=by('result');
const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const number=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(n);
const keys=['convenience','recovery','agree','unclaimed','hours'];
const labels=['Convenience spending','Recovery spending','Agreeableness tax','Unclaimed money opportunity'];
const practices=[['Make tomorrow less expensive','Choose one recurring convenience expense you would like to reduce. Prepare one thing tonight that makes tomorrow easier. Explore Soft60’s daily routines.'],['Give yourself a recovery ritual','Choose one small, enjoyable way to decompress that does not require extra spending. Explore Restore in Soft60.'],['Practice a different answer','Before your next optional commitment, try: “Let me check and get back to you.” Explore Soft60’s daily practices.'],['Claim what is already yours','Pick one outstanding reimbursement, refund or payment. Check the terms and take one reasonable next step. Explore Money Practice in Soft60.']];
let latest=null,started=false;
function track(event){if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;try{if(window.posthog&&window.posthog.capture)window.posthog.capture(event,{})}catch(_){}}
form.addEventListener('input',()=>{if(!started){started=true;track('chaos_calculator_started')}if(latest){latest=null;result.hidden=true}});
form.addEventListener('submit',e=>{
e.preventDefault();if(!form.reportValidity())return;
const v=keys.map(k=>by(k).valueAsNumber);if(v.some(n=>!Number.isFinite(n)||n<0)||v[4]>168)return;
const parts=[v[0]*52,v[1]*12,v[2]*12,v[3]*12],total=parts.reduce((a,b)=>a+b,0),hours=v[4]*52;
latest={total,hours};by('annual').textContent=money(total);by('summary').textContent=money(total/12)+' per month on average · '+number(hours)+' hours a year of emotional overtime.';
by('breakdown').replaceChildren(...parts.map((n,i)=>{const li=document.createElement('li'),a=document.createElement('span'),b=document.createElement('strong');a.textContent=labels[i];b.textContent=money(n);li.append(a,b);return li}));
let p=total>0?practices[parts.indexOf(Math.max(...parts))]:['Protect what is working','Notice the routines and boundaries that already serve you. Soft60 can help you keep making space for them.'];
if(hours>0&&total===0)p=['Reclaim a little time','Choose one avoidable obligation to renegotiate this week. Explore Soft60’s daily path and reflection practices.'];
by('practice-title').textContent=p[0];by('practice').textContent=p[1];by('notice').textContent='';result.hidden=false;result.focus();track('chaos_calculator_completed');
});
form.addEventListener('reset',()=>{latest=null;started=false;result.hidden=true;by('notice').textContent=''});
const shareText=()=> 'My estimated Cost of Chaos: '+money(latest.total)+' and '+number(latest.hours)+' hours a year. What is yours?';
by('share').addEventListener('click',async()=>{if(!latest)return;const url='https://soft60.app/cost-of-chaos/';try{if(navigator.share){await navigator.share({title:'The Cost of Chaos',text:shareText(),url});}else if(navigator.clipboard){await navigator.clipboard.writeText(shareText()+' '+url);by('notice').textContent='Result copied.';}else{by('notice').textContent=shareText()+' '+url;return;}track('chaos_calculator_shared')}catch(e){if(e.name!=='AbortError')by('notice').textContent='Sharing is unavailable. You can save your result card instead.'}});
by('download').addEventListener('click',()=>{if(!latest)return;const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');if(!x)return;x.fillStyle='#f0e7dc';x.fillRect(0,0,1080,1920);x.fillStyle='#5a293e';x.textAlign='center';function line(t,y,size,font='Georgia'){x.font=size+'px '+font;x.fillText(t,540,y,940)}line('S O F T 6 0',190,36,'Arial');line('THE COST OF CHAOS',400,48,'Arial');line('My estimated annual cost',620,48);line(money(latest.total),820,132);line('and '+number(latest.hours)+' hours a year.',980,52);line('Perhaps the luxury I need',1300,54);line('is less chaos.',1370,66);line('soft60.app/cost-of-chaos/',1650,36,'Arial');line('Self-reported estimate, not guaranteed savings.',1740,25,'Arial');c.toBlob(blob=>{if(!blob)return;const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='soft60-cost-of-chaos.png';a.click();setTimeout(()=>URL.revokeObjectURL(u),10000);track('chaos_calculator_card_saved')},'image/png')});
by('app-links').addEventListener('click',e=>{if(e.target.closest('a'))track('chaos_calculator_app_clicked')});
})();