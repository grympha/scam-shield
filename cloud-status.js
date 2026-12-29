import {currentProfile} from './profile-store.js';
import {syncNow} from './cloud-sync.js';
const target=document.getElementById('beyond-cloud-controls');
if(target){
 const active=currentProfile(),status=target.querySelector('[data-sync-status]'),now=target.querySelector('[data-sync-now]');
 const label=target.querySelector('a');
 function translate(s){if(document.documentElement.lang!=='ms')return s;if(s.startsWith('Guest'))return 'Tetamu · kemajuan disimpan pada peranti';if(s.startsWith('Cloud saved'))return 'Disimpan dalam awan · '+s.split('·').at(-1);if(s.startsWith('Cloud save up'))return 'Sandaran awan terkini';if(s.startsWith('Progress saved'))return 'Disimpan pada peranti · penyegerakan tidak lama lagi';if(s.startsWith('Offline'))return 'Luar talian · kemajuan disimpan pada peranti';if(s.startsWith('Sign in'))return 'Log masuk untuk meneruskan penyegerakan';if(s.startsWith('Cloud save changed')||s.startsWith('Two devices'))return 'Kemajuan berbeza · semak simpanan awan';if(s.startsWith('No game'))return 'Belum ada kemajuan untuk disimpan';return 'Simpanan awan belum tersedia · kemajuan peranti selamat'}
 function show(s){status.textContent=translate(s);if(label)label.textContent=document.documentElement.lang==='ms'?'☁ Simpanan awan / Google':'☁ Cloud saves / Google';if(now)now.textContent=document.documentElement.lang==='ms'?'Segerak sekarang':'Sync now'}
 let message=active?'Progress saved locally · sync shortly':'Guest mode · progress saved on this device';show(message);if(now)now.hidden=!active;
 const run=async(force=false)=>{message=await syncNow({force});show(message)};
 if(active){setTimeout(()=>run(),5000);setInterval(()=>{if(!document.hidden)run()},120000);window.addEventListener('online',()=>run(true));document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()});now?.addEventListener('click',()=>run(true))}
 new MutationObserver(()=>show(message)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
