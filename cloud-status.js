import {mountCloudStatus} from './cloud-status-controller.js';
mountCloudStatus();
const menu=document.getElementById('account-menu'),toggle=document.getElementById('account-toggle'),label=document.getElementById('account-label'),panel=document.getElementById('beyond-cloud-controls');
if(menu&&toggle&&label&&panel){
 const refresh=()=>{const ms=document.documentElement.lang==='ms';label.textContent=ms?'Akaun':'Account';toggle.setAttribute('aria-label',ms?'Akaun dan tetapan':'Account and settings');menu.dataset.tone=panel.dataset.tone||'neutral'};
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(refresh).observe(panel,{attributes:true,attributeFilter:['data-tone']});
 document.addEventListener('click',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;toggle.focus()}});
 refresh();
}
