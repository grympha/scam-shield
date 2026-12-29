import {GAME} from './game-config.js';
const prefix='beyond-games-v1:',activeKey=prefix+GAME+':tab',uidOK=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
export function currentProfile(){try{const uid=sessionStorage.getItem(activeKey);return uidOK(uid)?uid:null}catch{return null}}
export function selectProfile(uid){if(uid!==null&&!uidOK(uid))throw Error('Invalid account profile');if(uid===null)sessionStorage.removeItem(activeKey);else sessionStorage.setItem(activeKey,uid)}
export function keyFor(key,uid=currentProfile()){return uid?prefix+GAME+':'+uid+':'+key:key}
export function slot(uid=currentProfile(),base=localStorage){return {getItem:key=>base.getItem(keyFor(key,uid)),setItem:(key,value)=>{base.setItem(keyFor(key,uid),value);if(typeof window!=='undefined')window.dispatchEvent(new Event('beyond-save-changed'))},removeItem:key=>{base.removeItem(keyFor(key,uid));if(typeof window!=='undefined')window.dispatchEvent(new Event('beyond-save-changed'))}}}
// Capture the explicitly selected tab profile for this page. A changed identity requires navigation.
const captured=currentProfile();
export const storage={getItem:k=>slot(captured).getItem(k),setItem:(k,v)=>slot(captured).setItem(k,v),removeItem:k=>slot(captured).removeItem(k)};
export function clearAllProfiles(){try{for(let i=sessionStorage.length-1;i>=0;i--){const key=sessionStorage.key(i);if(key?.startsWith(prefix)&&key.endsWith(':tab'))sessionStorage.removeItem(key)}}catch{}}
export function meta(uid){try{return JSON.parse(localStorage.getItem(keyFor('cloud-meta',uid))||'null')}catch{return null}}
export function setMeta(uid,data){localStorage.setItem(keyFor('cloud-meta',uid),JSON.stringify(data))}
