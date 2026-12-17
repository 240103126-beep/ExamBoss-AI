// Pure boundary checks; no secrets or network access.
export function authorizedMessage(update,allowedChat){
  const m=update?.message;
  if(!Number.isSafeInteger(update?.update_id)||update.update_id<0||m?.chat?.type!=='private'||String(m.chat.id)!==String(allowedChat)||typeof m.text!=='string')return null;
  return m.text.trim();
}
export function pairedChat(update,command){
  const m=update?.message;
  return m?.chat?.type==='private'&&Number.isSafeInteger(m.chat.id)&&m.chat.id>0&&typeof m.text==='string'&&m.text.trim()===command?String(m.chat.id):null;
}
export function advanceHealth(state,ready){
  if(ready)return {state:{failures:0,notified:false},notice:state.notified?'recovered':null};
  const failures=state.failures+1,notify=failures>=2&&!state.notified;
  return {state:{failures,notified:state.notified||notify},notice:notify?'unavailable':null};
}
