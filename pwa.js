const panel=document.querySelector('#pwa-panel');
let promptEvent=null,registration=null,status='checking';
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isMs=()=>document.documentElement.lang==='ms';
const t=(en,ms)=>isMs()?ms:en;
function render(){
 if(!panel)return;
 const ready=status==='ready';
 panel.innerHTML='<div class="pwa-status"><span class="pwa-dot '+(ready?'ready':'')+'"></span><div><b>'+t(standalone()?'App mode':ready?'Offline-ready':status==='error'?'Offline setup unavailable':'Preparing offline play',standalone()?'Mod aplikasi':ready?'Sedia luar talian':status==='error'?'Persediaan luar talian tidak tersedia':'Menyediakan main luar talian')+'</b><small>'+t(ready?'Campaign and practice missions are saved on this device.':'Open online first to prepare offline files.',ready?'Kempen dan misi latihan disimpan pada peranti ini.':'Buka dalam talian dahulu untuk menyediakan fail luar talian.')+'</small></div></div>'+(!standalone()?'<button id="install-btn" type="button" class="secondary">'+t(promptEvent?'Install app':'How to install',promptEvent?'Pasang aplikasi':'Cara memasang')+'</button>':'')+'<div id="install-help" hidden></div>';
 const b=panel.querySelector('#install-btn');if(b)b.onclick=async()=>{if(promptEvent){const ev=promptEvent;promptEvent=null;try{await ev.prompt();await ev.userChoice}catch{}render()}else{const h=panel.querySelector('#install-help');h.hidden=!h.hidden;h.className='install-help';h.textContent=t('Android / desktop Chrome or Edge: use the browser menu → Install app / Add to home screen. iPhone Safari: Share → Add to Home Screen. If install is not offered, keep using the browser.','Android / desktop Chrome atau Edge: gunakan menu pelayar → Pasang aplikasi / Tambah ke skrin utama. Safari iPhone: Kongsi → Tambah ke Skrin Utama. Jika pemasangan tidak ditawarkan, terus gunakan pelayar.')}};
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;render()});
window.addEventListener('appinstalled',()=>{promptEvent=null;render()});
window.addEventListener('scam-language',render);
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(async r=>{registration=r;await navigator.serviceWorker.ready;status='ready';render()}).catch(()=>{status='error';render()})}else{status='error';render()}
render();
