import assert from 'node:assert/strict';
import {authorizedMessage,pairedChat,advanceHealth} from './agents/telegram-policy.mjs';
const message={update_id:42,message:{chat:{id:123,type:'private'},text:' /status '}};
assert.equal(authorizedMessage(message,'123'),'/status');
assert.equal(authorizedMessage(message,'456'),null);
assert.equal(authorizedMessage({...message,message:{...message.message,chat:{id:123,type:'group'}}},'123'),null);
assert.equal(authorizedMessage({...message,update_id:'42'},'123'),null);
const pairing={...message,message:{...message.message,text:'/connect single-use-test'}};
assert.equal(pairedChat(pairing,'/connect single-use-test'),'123');
assert.equal(pairedChat(pairing,'/connect different'),null);
assert.equal(pairedChat({...pairing,message:{...pairing.message,chat:{id:-123,type:'group'}}},'/connect single-use-test'),null);
console.log('PASS: paired private-chat authorization, nonce mismatch and group rejection. No Telegram delivery is implied.');

let health={failures:0,notified:false};let next=advanceHealth(health,false);assert.equal(next.notice,null);next=advanceHealth(next.state,false);assert.equal(next.notice,'unavailable');next=advanceHealth(next.state,false);assert.equal(next.notice,null);next=advanceHealth(next.state,true);assert.equal(next.notice,'recovered');assert.equal(advanceHealth(next.state,true).notice,null);console.log('PASS: two failures trigger one alert; recovery triggers one notice, with no repeat spam.');

assert.equal(pairedChat({...pairing,message:{...pairing.message,text:123}},'/connect single-use-test'),null);
