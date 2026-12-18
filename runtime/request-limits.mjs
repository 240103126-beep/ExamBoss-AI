import {isIP} from 'node:net';import {createHash} from 'node:crypto';
export function clientAddress(req,trusted=''){
 const remote=(req.socket.remoteAddress||'unknown').replace(/^::ffff:/,''),allow=new Set(trusted.split(',').map(x=>x.trim()).filter(Boolean));
 if(allow.has(remote)){const forwarded=String(req.headers['x-forwarded-for']||'').split(',').at(-1).trim();if(isIP(forwarded))return forwarded}
 return remote;
}
export function requestLimitKeys(req,ip){const auth=req.url.startsWith('/api/auth/'),token=(req.headers.cookie||'').match(/(?:^|;\s*)learnly_session=([a-f0-9]{64})/)?.[1];return auth?[{key:'auth:'+ip,cap:30}]:[{key:'edge:'+ip,cap:6000},{key:'api:'+(token?createHash('sha256').update(token).digest('hex'):ip),cap:600}]}
