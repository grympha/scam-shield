import {connect} from './cloud-api.js';
import {currentProfile,clearAllProfiles} from './profile-store.js';
// An explicitly chosen account can play offline. When online, verify before
// rendering local account data; a shared-device sign-out returns to guest mode.
export async function guardProfile(){
 const uid=currentProfile();if(!uid||!navigator.onLine)return true;
 try{const api=await Promise.race([connect(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Offline or slow connection')),8000))]);if(api.user()?.uid!==uid){clearAllProfiles();location.reload();return false}
 api.observe(user=>{if(user?.uid!==uid){clearAllProfiles();location.reload()}});
 }catch{}return true
}
