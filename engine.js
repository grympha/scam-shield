import {CASES,CASE_BY_ID} from './cases.js?v=2';
import {SOURCES} from './expansion.js?v=2';
export const VERSION=2,START_BALANCE=1500,KEY='scam-shield-v2',LEGACY_KEY='scam-shield-v1';
export const choices=['trusted','approve','report','defer','unchecked'];
export const totalDays=30;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const incomeDays=[8,15,22,29], weeklyIncome=250;
export function orderForDay(day,random=Math.random){
 const pool=CASES.filter(c=>c.day===day);let arr=pool.map(c=>c.id);
 if(day>7){const risky=pool.filter(c=>c.risk),normal=pool.filter(c=>!c.risk);arr=[risky[Math.floor(random()*risky.length)].id,normal[Math.floor(random()*normal.length)].id]}
 for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr
}
export function newGame(lang='en',random=Math.random){return {v:VERSION,lang:lang==='ms'?'ms':'en',day:1,limit:30,order:Array.from({length:30},(_,i)=>orderForDay(i+1,random)),balance:START_BALANCE,security:75,score:0,protected:0,lost:0,checked:0,legitimate:0,reports:0,records:{},evidence:{},recovery:null,completed:false,days:[],guard:false,income:[]}}
export const currentCases=s=>s.order[s.day-1].map(id=>CASE_BY_ID[id]);
export const pendingCases=s=>currentCases(s).filter(c=>!s.records[c.id]);
export const totalCases=s=>s.order.slice(0,s.limit).reduce((n,a)=>n+a.length,0);
const isCurrent=(s,id)=>!s.completed&&s.order[s.day-1]?.includes(id)&&!s.records[id];
export function track(s,id,kind,source){const c=CASE_BY_ID[id];if(!c||!isCurrent(s,id)||!['inspect','verify'].includes(kind)||(kind==='verify'&&c.source&&source!==c.source))return false;const e=s.evidence[id]||{inspect:false,verify:false};if(e[kind])return false;e[kind]=true;s.evidence[id]=e;return true}
export function sourceOptions(c){if(!c?.source)return [];const options=Object.keys(SOURCES).filter(k=>k!==c.source);let hash=[...c.id].reduce((n,ch)=>n+ch.charCodeAt(0),0),a=[c.source,options[hash%options.length],options[(hash+3)%options.length]];return a.map((_,i)=>a[(i+hash)%3])}
export function chooseSource(s,id,source){if(!sourceOptions(CASE_BY_ID[id]).includes(source))return false;return track(s,id,'verify',source)}
const creditIncome=s=>{if(incomeDays.includes(s.day)&&!s.income.includes(s.day)){s.income.push(s.day);s.balance=clamp(s.balance+weeklyIncome,0,100000)}};
export function continueCampaign(s){if(!s.completed||s.day!==7||s.limit!==7||s.recovery)return false;s.limit=30;s.completed=false;s.day=8;creditIncome(s);return true}
export function decide(s,id,choice){
 const c=CASE_BY_ID[id];if(s.recovery||!c||!isCurrent(s,id)||!choices.includes(choice)||(s.day>7&&choice==='trusted')||(s.day<=7&&choice==='approve'))return null;
 const e=s.evidence[id]||{inspect:false,verify:false};let change=0,points=0,sec=0,protectedMoney=0,legitimate=0,report=0,status='';
 if(choice==='trusted'){points=e.verify?12:7;sec=e.verify?2:1;if(c.risk){protectedMoney=c.loss;status='protected'}else{change=-c.expense;legitimate=1;status='completed'}}
 else if(choice==='report'){if(c.risk){points=e.verify?12:8;sec=2;protectedMoney=c.loss;status='reported';report=1}else{points=0;sec=0;status='falseReport'}}
 else if(choice==='defer'){points=c.risk?5:1;sec=c.risk?1:0;protectedMoney=c.risk?c.loss:0;status=c.risk?'deferredSafe':'missed'}
 else if(choice==='approve'&&!c.risk){change=-c.expense;points=e.verify?12:3;sec=e.verify?2:-3;legitimate=1;status=e.verify?'completed':'uncheckedLegit'}
 else if(c.risk){const reduction=s.guard?0.5:1;change=-Math.min(s.balance,Math.ceil(c.loss*reduction));points=0;sec=-20;status='incident';s.guard=false}
 else{change=-c.expense;points=3;sec=-3;legitimate=1;status='uncheckedLegit'}
 if(!c.risk&&c.expense>s.balance&&legitimate){change=0;points=0;legitimate=0;status="insufficient";sec=0}
 const before=s.balance;s.balance=clamp(s.balance+change,0,100000);change=s.balance-before;
 s.security=clamp(s.security+sec,0,100);s.score+=points;s.protected+=protectedMoney;s.lost+=status==='incident'?-change:0;s.checked+=e.verify?1:0;s.legitimate+=legitimate;s.reports+=report;
 const r={choice,status,change,points,verified:!!e.verify,inspected:!!e.inspect};s.records[id]=r;
 if(status==='incident')s.recovery={id,step:0};
 return r
}
export const recoverySteps=[
 {en:'Secure the account or affected device',ms:'Lindungi akaun atau peranti terjejas',note:['Use the trusted security workspace. For a real compromised device, avoid banking on it and contact your bank from a trusted device.','Gunakan ruang kerja keselamatan dipercayai. Untuk peranti sebenar terjejas, elakkan perbankan padanya dan hubungi bank menggunakan peranti dipercayai.']},
 {en:'Preserve incident details',ms:'Simpan butiran insiden',note:['Keep relevant records instead of deleting evidence. This exercise stores only a fictional case reference.','Simpan rekod berkaitan, bukan memadam bukti. Latihan ini hanya menyimpan rujukan kes rekaan.']},
 {en:'Contact trusted reporting channels',ms:'Hubungi saluran laporan dipercayai',note:['For real financial fraud, immediately contact your bank or NSRC 997 and lodge a police report. For a computer security incident, Cyber999 can provide guidance.','Untuk penipuan kewangan sebenar, segera hubungi bank atau NSRC 997 dan buat laporan polis. Untuk insiden keselamatan komputer, Cyber999 boleh memberi panduan.']}
];
export function recover(s,step){if(!s.recovery||s.recovery.step!==step||step<0||step>=recoverySteps.length)return false;s.recovery.step++;s.security=clamp(s.security+4,0,100);if(s.recovery.step===recoverySteps.length){s.records[s.recovery.id].recovered=true;s.recovery=null;s.guard=true;s.score+=4}return true}
export function enableGuard(s){if(s.completed||s.guard)return false;s.guard=true;s.security=clamp(s.security+4,0,100);return true}
export function canAdvance(s){return !s.completed&&!s.recovery&&pendingCases(s).length===0}
export function advance(s){if(!canAdvance(s))return false;let entries=currentCases(s).map(c=>s.records[c.id]);s.days.push({day:s.day,completed:entries.length,points:entries.reduce((n,r)=>n+r.points,0),balance:s.balance});if(s.day===s.limit)s.completed=true;else {s.day++;creditIncome(s)}return true}
export function rank(s){return s.day>=22&&s.checked>=40&&s.score>=450?'master':s.day>=14&&s.checked>=25&&s.score>=290?'specialist':s.score>=180&&s.checked>=14?'guardian':s.score>=135?'investigator':s.score>=75?'defender':'rookie'}
export function loadGame(raw,random=Math.random){
 try{
 const s=JSON.parse(raw);if(!s||![1,VERSION].includes(s.v)||!['en','ms'].includes(s.lang)||!Number.isInteger(s.day)||s.day<1||!Array.isArray(s.order))return null;
 const old=s.v===1, len=old?7:30, limit=old?7:s.limit;if(![7,30].includes(limit)||s.day>limit||s.order.length!==len)return null;
 for(let i=0;i<len;i++){
  const a=s.order[i];if(!Array.isArray(a)||new Set(a).size!==a.length)return null;
  const pool=CASES.filter(c=>c.day===i+1);
  if(i<7){if(a.slice().sort().join(',')!==pool.map(c=>c.id).sort().join(','))return null}
  else if(a.length!==2||a.some(id=>!pool.some(c=>c.id===id))||a.filter(id=>CASE_BY_ID[id].risk).length!==1)return null;
 }
 if(!s.records||typeof s.records!=='object'||Array.isArray(s.records)||!s.evidence||typeof s.evidence!=='object'||Array.isArray(s.evidence)||!Array.isArray(s.days)||typeof s.guard!=='boolean'||typeof s.completed!=='boolean')return null;
 for(const k of ['balance','security','score','protected','lost','checked','legitimate','reports'])if(!Number.isFinite(s[k])||s[k]<0||s[k]>100000)return null;
 if(s.security>100||s.checked>CASES.length||s.legitimate>CASES.length||s.reports>CASES.length)return null;
 for(const [id,r] of Object.entries(s.records)){const c=CASE_BY_ID[id];if(!c||c.day>s.day||!s.order[c.day-1]?.includes(id)||!choices.includes(r?.choice)||!Number.isFinite(r.change)||!Number.isFinite(r.points))return null}
 for(const [id,e] of Object.entries(s.evidence)){const c=CASE_BY_ID[id];if(!c||c.day>s.day||!s.order[c.day-1]?.includes(id)||typeof e?.inspect!=='boolean'||typeof e?.verify!=='boolean')return null}
 if(s.recovery&&(!CASE_BY_ID[s.recovery.id]||s.records[s.recovery.id]?.status!=='incident'||!Number.isInteger(s.recovery.step)||s.recovery.step<0||s.recovery.step>=recoverySteps.length))return null;
 const prior=s.order.slice(0,s.day-1).flat();if(prior.some(id=>!s.records[id]))return null;
 if(s.completed&&(s.day!==limit||s.order.slice(0,limit).flat().some(id=>!s.records[id])||s.recovery))return null;
 if(old){s.v=2;s.limit=s.completed?7:30;s.order.push(...Array.from({length:23},(_,i)=>orderForDay(i+8,random)));s.income=[]}
 else if(!Array.isArray(s.income)||new Set(s.income).size!==s.income.length||s.income.some(d=>!incomeDays.includes(d)||d>s.day)||incomeDays.filter(d=>d<=s.day).some(d=>!s.income.includes(d)))return null;
 return s
 }catch{return null}
}
