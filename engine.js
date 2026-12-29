import {CASES,CASE_BY_ID} from './cases.js';
export const VERSION=1,START_BALANCE=1500,KEY='scam-shield-v1';
export const choices=['trusted','report','defer','unchecked'];
export const totalDays=7;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function orderForDay(day,random=Math.random){const arr=CASES.filter(c=>c.day===day).map(c=>c.id);for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
export function newGame(lang='en',random=Math.random){return {v:VERSION,lang:lang==='ms'?'ms':'en',day:1,order:Array.from({length:7},(_,i)=>orderForDay(i+1,random)),balance:START_BALANCE,security:75,score:0,protected:0,lost:0,checked:0,legitimate:0,reports:0,records:{},evidence:{},recovery:null,completed:false,days:[],guard:false}}
export const currentCases=s=>s.order[s.day-1].map(id=>CASE_BY_ID[id]);
export const pendingCases=s=>currentCases(s).filter(c=>!s.records[c.id]);
export function track(s,id,kind){const c=CASE_BY_ID[id];if(!c||c.day!==s.day||s.completed||s.records[id]||!['inspect','verify'].includes(kind))return false;const e=s.evidence[id]||{inspect:false,verify:false};if(e[kind])return false;e[kind]=true;s.evidence[id]=e;return true}
export function decide(s,id,choice){
 const c=CASE_BY_ID[id];if(s.completed||s.recovery||!c||c.day!==s.day||s.records[id]||!choices.includes(choice))return null;
 const e=s.evidence[id]||{inspect:false,verify:false};let change=0,points=0,sec=0,protectedMoney=0,legitimate=0,report=0,status='';
 if(choice==='trusted'){points=e.verify?12:7;sec=e.verify?2:1;if(c.risk){protectedMoney=c.loss;status='protected'}else{change=-c.expense;legitimate=1;status='completed'}}
 else if(choice==='report'){if(c.risk){points=e.verify?12:8;sec=2;protectedMoney=c.loss;status='reported';report=1}else{points=0;sec=0;status='falseReport'}}
 else if(choice==='defer'){points=c.risk?5:1;sec=c.risk?1:0;protectedMoney=c.risk?c.loss:0;status=c.risk?'deferredSafe':'missed'}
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
export function advance(s){if(!canAdvance(s))return false;let entries=currentCases(s).map(c=>s.records[c.id]);s.days.push({day:s.day,completed:entries.length,points:entries.reduce((n,r)=>n+r.points,0),balance:s.balance});if(s.day===totalDays)s.completed=true;else s.day++;return true}
export function rank(s){return s.score>=180&&s.checked>=14?'guardian':s.score>=135?'investigator':s.score>=75?'defender':'rookie'}
export function loadGame(raw){
 try{const s=JSON.parse(raw);if(!s||s.v!==VERSION||!['en','ms'].includes(s.lang)||!Number.isInteger(s.day)||s.day<1||s.day>7||!Array.isArray(s.order)||s.order.length!==7)return null;
 for(let i=0;i<7;i++){const want=CASES.filter(c=>c.day===i+1).map(c=>c.id).sort();if(!Array.isArray(s.order[i])||s.order[i].slice().sort().join(',')!==want.join(','))return null}
 if(!s.records||Array.isArray(s.records)||!s.evidence||Array.isArray(s.evidence)||!Array.isArray(s.days)||typeof s.guard!=='boolean'||typeof s.completed!=='boolean')return null;
 for(const k of ['balance','security','score','protected','lost','checked','legitimate','reports'])if(!Number.isFinite(s[k])||s[k]<0||s[k]>100000)return null;
 if(s.security>100||s.checked>CASES.length||s.legitimate>CASES.length||s.reports>CASES.length)return null;
 for(const [id,r] of Object.entries(s.records))if(!CASE_BY_ID[id]||CASE_BY_ID[id].day>s.day||!choices.includes(r?.choice)||!Number.isFinite(r.change)||!Number.isFinite(r.points))return null;
 for(const [id,e] of Object.entries(s.evidence))if(!CASE_BY_ID[id]||typeof e?.inspect!=='boolean'||typeof e?.verify!=='boolean')return null;
 if(s.recovery&&(!CASE_BY_ID[s.recovery.id]||s.records[s.recovery.id]?.status!=='incident'||!Number.isInteger(s.recovery.step)||s.recovery.step<0||s.recovery.step>=recoverySteps.length))return null;
 if(s.completed&&(s.day!==7||Object.keys(s.records).length!==CASES.length||s.recovery))return null;
 return s}catch{return null}
}
