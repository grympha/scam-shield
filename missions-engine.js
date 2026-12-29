import {CASES,CASE_BY_ID} from './cases.js?v=2';
import {SOURCES} from './expansion.js?v=2';
export const MISSION_KEY='scam-shield-missions-v1',CAMPAIGN_BADGE_KEY='scam-shield-campaign-badges-v1';
const B=(en,ms)=>[en,ms];
const oldSources={'d1-parcel':'orders','d1-delivery':'orders','d1-bill':'booking','d2-authority':'records','d2-appointment':'booking','d2-bank':'bank','d3-market':'orders','d3-shopping':'records','d4-job':'employer','d4-interview':'employer','d4-fee':'employer','d5-invest':'regulator','d5-savings':'bank','d6-family':'contact','d6-friend':'contact','d6-app':'device','d7-bank':'bank','d7-review':'bank'};
export const sourceFor=c=>c.source||oldSources[c.id];
export const PACKS=[
 {id:'market',icon:'▧',name:B('Market Detective','Detektif Pasaran'),desc:B('Purchases, rentals, booking changes and payment recipients.','Pembelian, sewaan, perubahan tempahan dan penerima bayaran.'),filter:c=>c.channel==='market'||['d3-market','d3-shopping','d9-qr','d9-fare'].includes(c.id)},
 {id:'career',icon:'▤',name:B('Career Watch','Pantau Kerjaya'),desc:B('Job offers, hiring fees, payroll and freelance arrangements.','Tawaran kerja, yuran pengambilan, gaji dan kerja bebas.'),filter:c=>c.channel==='jobs'||c.day===4},
 {id:'money',icon:'◇',name:B('Money Guardian','Penjaga Wang'),desc:B('Banking, investments, refunds and verified bills.','Perbankan, pelaburan, bayaran balik dan bil disahkan.'),filter:c=>['invest','wallet'].includes(c.channel)||['d2-bank','d5-invest'].includes(c.id)},
 {id:'social',icon:'☻',name:B('Trusted Circle','Lingkaran Dipercayai'),desc:B('Family requests, online relationships and community trust.','Permintaan keluarga, hubungan dalam talian dan kepercayaan komuniti.'),filter:c=>c.channel==='social'||['d6-family','d6-friend','d30-urgent'].includes(c.id)},
 {id:'device',icon:'⬡',name:B('Device Defender','Pembela Peranti'),desc:B('Account access, privacy, identity and software updates.','Akses akaun, privasi, identiti dan kemas kini perisian.'),filter:c=>sourceFor(c)==='device'||['d21-signin','d22-identity','d22-renewal','d2-bank','d7-bank','d7-review'].includes(c.id)}
];
export const CASE_COUNT=6;
const packById=Object.assign(Object.create(null),Object.fromEntries(PACKS.map(p=>[p.id,p])));
const hash=str=>[...str].reduce((n,ch)=>Math.imul(n^ch.charCodeAt(0),16777619)>>>0,2166136261);
export function seededRandom(seed){let x=hash(seed);return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/2**32}}
const shuffle=(arr,random)=>{let a=arr.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
export function weekKey(now=new Date()){let d=new Date(now.getTime()+8*3600000);d.setUTCHours(0,0,0,0);d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)}
export function weekEnd(key){let d=new Date(key+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+6);return d.toISOString().slice(0,10)}
export function packCases(id,week=weekKey(),random=Math.random){const p=packById[id];if(!p&&id!=='weekly')return [];const rng=id==='weekly'?seededRandom('scam-shield-week-v1:'+week):random;let pool=p?CASES.filter(p.filter):CASES;const select=(risk)=>{let all=shuffle(pool.filter(c=>c.risk===risk),rng);if(id!=='weekly')return all.slice(0,3);const out=[],channels=new Set();for(const c of all)if(!channels.has(c.channel)){out.push(c);channels.add(c.channel);if(out.length===3)return out}return [...out,...all.filter(c=>!out.includes(c))].slice(0,3)};return shuffle([...select(true),...select(false)],rng).map(c=>c.id)}
export function sourceChoices(c){let right=sourceFor(c),others=Object.keys(SOURCES).filter(k=>k!==right);return shuffle([right,others[hash(c.id)%others.length],others[(hash(c.id)+3)%others.length]],seededRandom('source:'+c.id))}
export const newProgress=()=>({v:1,active:null,bests:{},weeks:{},completed:0,weeklyGold:false});
export function startMission(p,id,week=weekKey(),random=Math.random){let order=packCases(id,week,random);if(order.length!==CASE_COUNT)return false;p.active={id,week:id==='weekly'?week:null,order,index:0,checks:{},results:[],finished:false};return true}
export const activeCase=p=>p.active&&!p.active.finished?CASE_BY_ID[p.active.order[p.active.index]]:null;
export function inspectCase(p){const c=activeCase(p);if(!c||p.active.results.length>p.active.index)return false;const e=p.active.checks[c.id]??{inspect:false,verify:false};if(e.inspect)return false;e.inspect=true;p.active.checks[c.id]=e;return true}
export function verifyCase(p,source){const c=activeCase(p);if(!c||p.active.results.length>p.active.index||source!==sourceFor(c)||!sourceChoices(c).includes(source))return false;const e=p.active.checks[c.id]??{inspect:false,verify:false};if(e.verify)return false;e.verify=true;p.active.checks[c.id]=e;return true}
export function decideCase(p,choice){const c=activeCase(p);if(!c||p.active.results.length!==p.active.index||!['approve','report','defer'].includes(choice))return null;const e=p.active.checks[c.id]??{};let correct=c.risk?choice==='report':choice==='approve';const r={id:c.id,choice,correct,verified:!!e.verify,inspected:!!e.inspect,points:(correct?2:0)+(e.verify?1:0),incident:c.risk&&choice==='approve'};p.active.results.push(r);return r}
export function missionSummary(run){let correct=run.results.filter(r=>r.correct).length,verified=run.results.filter(r=>r.verified).length,inspected=run.results.filter(r=>r.inspected).length,incidents=run.results.filter(r=>r.incident).length,points=run.results.reduce((n,r)=>n+r.points,0);let medal=correct===6&&verified===6?'gold':correct>=5&&verified>=4?'silver':correct>=4&&verified>=3?'bronze':'practice';return {correct,verified,inspected,incidents,points,medal}}
const tier={practice:0,bronze:1,silver:2,gold:3};
const better=(a,b)=>!b||tier[a.medal]>tier[b.medal]||tier[a.medal]===tier[b.medal]&&(a.points>b.points||a.points===b.points&&a.correct>b.correct||a.points===b.points&&a.correct===b.correct&&a.verified>b.verified);
export function nextCase(p){const a=p.active;if(!a||a.finished||a.results.length!==a.index+1)return false;if(a.index+1<CASE_COUNT){a.index++;return true}a.finished=true;p.completed++;const sum=missionSummary(a),target=a.id==='weekly'?p.weeks:p.bests,key=a.id==='weekly'?a.week:a.id;if(better(sum,target[key]))target[key]=sum;if(a.id==='weekly'){if(sum.medal==='gold')p.weeklyGold=true;const sorted=Object.keys(target).sort();for(const k of sorted.slice(0,Math.max(0,sorted.length-52)))delete target[k]}return true}
const validWeek=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&!Number.isNaN(Date.parse(k+'T00:00Z'))&&weekKey(new Date(k+'T00:00Z'))===k;
const validSummary=s=>s&&['correct','verified','inspected','incidents'].every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<=6)&&s.points===2*s.correct+s.verified&&['gold','silver','bronze','practice'].includes(s.medal)&&s.medal===(s.correct===6&&s.verified===6?'gold':s.correct>=5&&s.verified>=4?'silver':s.correct>=4&&s.verified>=3?'bronze':'practice');
export function loadProgress(raw){try{
 const p=JSON.parse(raw);if(!p||p.v!==1||typeof p.weeklyGold!=='boolean'||!Number.isSafeInteger(p.completed)||p.completed<0||!p.bests||typeof p.bests!=='object'||Array.isArray(p.bests)||!p.weeks||typeof p.weeks!=='object'||Array.isArray(p.weeks))return null;
 if(Object.entries(p.bests).some(([k,v])=>!packById[k]||!validSummary(v))||Object.entries(p.weeks).some(([k,v])=>!validWeek(k)||!validSummary(v)))return null;
 const a=p.active;if(a===null)return p;if(!a||(!packById[a.id]&&a.id!=='weekly')||a.id==='weekly'&&!validWeek(a.week)||!Array.isArray(a.order)||a.order.length!==6||new Set(a.order).size!==6||a.order.some(id=>!CASE_BY_ID[id])||a.order.filter(id=>CASE_BY_ID[id].risk).length!==3||!Number.isInteger(a.index)||a.index<0||a.index>=6||typeof a.finished!=='boolean'||!Array.isArray(a.results)||!a.checks||typeof a.checks!=='object')return null;
 if(a.id==='weekly'&&a.order.join(',')!==packCases('weekly',a.week).join(','))return null;
 if(a.id!=='weekly'&&a.order.some(id=>!packById[a.id].filter(CASE_BY_ID[id])))return null;
 if(a.finished?(a.index!==5||a.results.length!==6):![a.index,a.index+1].includes(a.results.length))return null;
 for(const [id,e] of Object.entries(a.checks))if(!a.order.slice(0,a.index+1).includes(id)||typeof e?.inspect!=='boolean'||typeof e?.verify!=='boolean')return null;
 for(let i=0;i<a.results.length;i++){let r=a.results[i],c=CASE_BY_ID[a.order[i]],e=a.checks[c.id]??{};if(r?.id!==c.id||!['approve','report','defer'].includes(r.choice)||r.correct!==(c.risk?r.choice==='report':r.choice==='approve')||r.incident!==(c.risk&&r.choice==='approve')||r.verified!==!!e.verify||r.inspected!==!!e.inspect||r.points!==(r.correct?2:0)+(r.verified?1:0))return null}
 return p
}catch{return null}}
const campaignIds=['first','week','recovery','month'];
export function earnedCampaignBadges(campaign,prior=[]){const now=[(campaign?.checked??0)>0,(campaign?.days?.length??0)>=7,Object.values(campaign?.records??{}).some(r=>r.recovered),(campaign?.days?.length??0)>=30];return campaignIds.filter((id,i)=>now[i]||(Array.isArray(prior)&&prior.includes(id)))}
export function syncCampaignBadges(campaign,storage){let prior=[];try{prior=JSON.parse(storage.getItem(CAMPAIGN_BADGE_KEY)??'[]')}catch{}const earned=earnedCampaignBadges(campaign,prior);try{storage.setItem(CAMPAIGN_BADGE_KEY,JSON.stringify(earned))}catch{}return earned}
export function badges(p,campaign,prior=[]){const earned=earnedCampaignBadges(campaign,prior);const defs=[
 {id:'first',icon:'✓',name:B('First verification','Semakan pertama'),desc:B('Verify a campaign activity independently.','Semak aktiviti kempen secara bebas.'),earned:earned.includes('first')},
 {id:'week',icon:'Ⅰ',name:B('Foundation graduate','Graduan asas'),desc:B('Complete the first seven campaign days.','Lengkapkan tujuh hari pertama kempen.'),earned:earned.includes('week')},
 {id:'recovery',icon:'↻',name:B('Recovery ready','Sedia pulih'),desc:B('Complete a simulated recovery mission.','Lengkapkan misi pemulihan simulasi.'),earned:earned.includes('recovery')},
 {id:'month',icon:'Ⅲ',name:B('Digital life survivor','Penjelajah digital'),desc:B('Complete all 30 campaign days.','Lengkapkan semua 30 hari kempen.'),earned:earned.includes('month')},
 ...PACKS.map(x=>({id:x.id,icon:x.icon,name:x.name,desc:B('Earn gold in this themed mission.','Peroleh emas dalam misi bertema ini.'),earned:p.bests[x.id]?.medal==='gold'})),
 {id:'weekly',icon:'★',name:B('Weekly guardian','Penjaga mingguan'),desc:B('Earn gold in any weekly mission.','Peroleh emas dalam mana-mana misi mingguan.'),earned:p.weeklyGold||Object.values(p.weeks).some(x=>x.medal==='gold')},
 {id:'allpacks',icon:'✦',name:B('All-round defender','Pembela serba boleh'),desc:B('Earn gold in all five themed missions.','Peroleh emas dalam semua lima misi bertema.'),earned:PACKS.every(x=>p.bests[x.id]?.medal==='gold')}
 ];return defs}
