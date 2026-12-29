import {KEY,LEGACY_KEY,loadGame,newGame} from './engine.js?v=2';
import {MISSION_KEY,CAMPAIGN_BADGE_KEY,loadProgress,newProgress,earnedCampaignBadges,seededRandom} from './missions-engine.js?v=3';
import {CASE_BY_ID} from './cases.js?v=2';
import {sha,MAX_BYTES} from './cloud-wire.js';
const FORMAT='scam-shield-progress',LANG='scam-shield-lang-v1',SAFETY='scam-shield-before-cloud-v1';
const KEYS=[KEY,LEGACY_KEY,MISSION_KEY,CAMPAIGN_BADGE_KEY,LANG],badgeIds=['first','week','recovery','month'];
const plain=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),exact=(o,keys)=>plain(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(o,k));
const finite=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
const statuses=['protected','reported','completed','falseReport','deferredSafe','missed','incident','uncheckedLegit','insufficient'];
function canonicalCampaign(raw){
 if(raw===null)return null;
 // Use a deterministic migration for a v1 save read before the game is opened.
 const s=loadGame(JSON.stringify(raw),seededRandom('scam-shield-cloud-legacy'));
 if(!s)throw Error('Invalid campaign');
 const numeric=['balance','security','score','protected','lost','checked','legitimate','reports'];
 for(const k of numeric)if(!finite(s[k],0,100000))throw Error('Invalid campaign value');
 const out={v:2,lang:s.lang,day:s.day,limit:s.limit,order:s.order.map(a=>[...a])};
 for(const k of numeric)out[k]=s[k];out.records={};out.evidence={};
 for(const [id,r] of Object.entries(s.records)){
  if(!CASE_BY_ID[id]||!statuses.includes(r.status)||!finite(r.change,-100000,0)||!finite(r.points,0,12)||typeof r.verified!=='boolean'||typeof r.inspected!=='boolean'||(r.recovered!==undefined&&(r.recovered!==true||r.status!=='incident')))throw Error('Invalid campaign decision');
  out.records[id]={choice:r.choice,status:r.status,change:r.change,points:r.points,verified:r.verified,inspected:r.inspected};if(r.recovered===true)out.records[id].recovered=true;
 }
 for(const [id,e] of Object.entries(s.evidence))out.evidence[id]={inspect:e.inspect,verify:e.verify};
 out.recovery=s.recovery?{id:s.recovery.id,step:s.recovery.step}:null;out.completed=s.completed;
 if(s.days.length!==s.day-1+(s.completed?1:0))throw Error('Invalid campaign day history');
 out.days=s.days.map((d,i)=>{if(d?.day!==i+1||d.completed!==s.order[i].length||!finite(d.points,0,36)||!finite(d.balance,0,100000))throw Error('Invalid day history');return {day:d.day,completed:d.completed,points:d.points,balance:d.balance}});
 out.guard=s.guard;out.income=[...s.income];if(!loadGame(JSON.stringify(out)))throw Error('Invalid campaign state');return out
}
const cleanSummary=s=>({correct:s.correct,verified:s.verified,inspected:s.inspected,incidents:s.incidents,points:s.points,medal:s.medal});
function canonicalMissions(raw){
 if(raw===null)return null;const p=loadProgress(JSON.stringify(raw));if(!p)throw Error('Invalid mission progress');
 const out={v:1,active:null,bests:{},weeks:{},completed:p.completed,weeklyGold:p.weeklyGold};
 for(const [k,v] of Object.entries(p.bests))out.bests[k]=cleanSummary(v);for(const [k,v] of Object.entries(p.weeks))out.weeks[k]=cleanSummary(v);
 if(Object.keys(out.weeks).length>52)throw Error('Too many weekly entries');
 if(p.active){const a=p.active,checks={};for(const [id,e] of Object.entries(a.checks))checks[id]={inspect:e.inspect,verify:e.verify};out.active={id:a.id,week:a.id==='weekly'?a.week:null,order:[...a.order],index:a.index,checks,results:a.results.map(r=>({id:r.id,choice:r.choice,correct:r.correct,verified:r.verified,inspected:r.inspected,points:r.points,incident:r.incident})),finished:a.finished}}
 if(!loadProgress(JSON.stringify(out)))throw Error('Invalid mission state');return out
}
function canonical(raw){
 if(!exact(raw,['campaign','missions','badges','lang'])||!['en','ms'].includes(raw.lang)||!Array.isArray(raw.badges)||raw.badges.some(id=>!badgeIds.includes(id))||new Set(raw.badges).size!==raw.badges.length)throw Error('Invalid Scam Shield backup');
 const campaign=canonicalCampaign(raw.campaign),missions=canonicalMissions(raw.missions),badges=earnedCampaignBadges(campaign,raw.badges);
 if(!campaign&&!missions&&!badges.length)throw Error('No progress');return {campaign,missions,badges,lang:raw.lang}
}
function parse(raw){return raw==null?null:JSON.parse(raw)}
function readable(storage){const campaign=parse(storage.getItem(KEY)??storage.getItem(LEGACY_KEY)),missions=parse(storage.getItem(MISSION_KEY)),badgeRaw=storage.getItem(CAMPAIGN_BADGE_KEY),badges=badgeRaw===null?[]:parse(badgeRaw),pref=storage.getItem(LANG);return canonical({campaign,missions,badges,lang:['en','ms'].includes(pref)?pref:campaign?.lang==='ms'?'ms':'en'})}
export function hasProgress(s){try{readable(s);return true}catch{return false}}
export const hasRawProgress=s=>[KEY,LEGACY_KEY,MISSION_KEY].some(k=>s.getItem(k)!==null)||((s.getItem(CAMPAIGN_BADGE_KEY)??'[]')!=='[]');
export async function pack(s){const state=readable(s),hash=await sha(JSON.stringify(state));return {text:JSON.stringify({format:FORMAT,version:1,state,hash}),hash}}
export async function unpack(text){if(typeof text!=='string'||new TextEncoder().encode(text).length>MAX_BYTES)throw Error('Backup too large');const b=JSON.parse(text);if(!exact(b,['format','version','state','hash'])||b.format!==FORMAT||b.version!==1)throw Error('Not a Scam Shield backup');const state=canonical(b.state),hash=await sha(JSON.stringify(state));if(hash!==b.hash)throw Error('Invalid backup checksum');return {state,hash}}
export async function apply(s,text){const {state}=await unpack(text);const before=Object.fromEntries(KEYS.map(k=>[k,s.getItem(k)])),previous=s.getItem(SAFETY);const write=(key,value)=>value===null?s.removeItem(key):s.setItem(key,value);
 try{s.setItem(SAFETY,JSON.stringify(before));write(KEY,state.campaign?JSON.stringify(state.campaign):null);write(LEGACY_KEY,null);write(MISSION_KEY,state.missions?JSON.stringify(state.missions):null);write(CAMPAIGN_BADGE_KEY,JSON.stringify(state.badges));write(LANG,state.lang)}catch{try{for(const [key,value] of Object.entries(before))write(key,value);write(SAFETY,previous)}catch{}throw Error('Unable to restore local progress')}
}
export function summary(s,ms=false){try{const v=readable(s);const cases=v.campaign?Object.keys(v.campaign.records).length:0,m=v.missions?.completed??0,b=v.badges.length;let text=v.campaign?(ms?'Hari ':'Day ')+v.campaign.day+'/'+v.campaign.limit+' · '+cases+(ms?' kes':cases===1?' case':' cases'):ms?'Tiada kempen':'No campaign';return text+' · '+m+(ms?' misi':m===1?' mission':' missions')+' · '+b+(ms?' lencana kempen':b===1?' campaign badge':' campaign badges')}catch{return ms?'Tiada kemajuan sah':'No valid local progress'}}
export function initialise(s){if(hasRawProgress(s))throw Error('Existing local progress');const pref=s.getItem(LANG);s.setItem(KEY,JSON.stringify(newGame(pref==='ms'?'ms':'en')))}
