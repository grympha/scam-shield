// Focus newly rendered content after an intentional user action; keep header toggles stable.
export function focusRendered(root,selector){
 const target=root.querySelector(selector);
 if(!target||target.disabled)return false;
 if(!target.matches('button,a[href],summary,input,select,textarea,[tabindex]'))target.setAttribute('tabindex','-1');
 target.focus();
 return true;
}
export function announce(message,region=document.getElementById('ui-announcer')){
 if(!region)return;
 region.textContent='';
 requestAnimationFrame(()=>{region.textContent=message});
}
