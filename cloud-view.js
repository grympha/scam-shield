// Pure presentation model, no network or storage operations.
export function cloudActions({logged=false,local=false,guest=false,remote=false}={}){
 const load=logged&&remote,resume=logged&&local,copy=logged&&guest,fresh=logged&&!local&&!remote;
 const primary=load?'load':resume?'resume':copy?'copy':fresh?'fresh':null;
 return {load,resume,copy,fresh,sync:logged&&local,export:logged&&local,delete:logged&&remote,primary,manage:logged&&(local||remote),next:remote?'cloud':local?'local':guest?'guest':'new'};
}
