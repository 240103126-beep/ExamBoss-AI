// @ts-check
/**
 * @template {keyof import('./api-types.js').ApiOperations} K
 * @param {K} operation
 * @param {import('./api-types.js').ApiOperations[K]['request']} payload
 * @param {string} [query]
 * @param {Record<string,string>} [extraHeaders]
 * @returns {Promise<import('./api-types.js').ApiOperations[K]['response']>}
 */
async function learnlyFetch(operation,payload,query='',extraHeaders={}){
  const [method,path]=operation.split(' '),binary=payload instanceof Blob;
  let response;
  try{response=await fetch(path+(query?'?'+query:''),{method,headers:{...extraHeaders,...(payload!=null?{'Content-Type':binary?'image/jpeg':'application/json'}:{})},...(payload!=null?{body:binary?payload:JSON.stringify(payload)}:{})})}catch{throw Error('NETWORK')}
  const result=await response.json();
  if(!response.ok)throw Object.assign(Error(result.error||'SERVER_ERROR'),{retryAfterSeconds:result.retryAfterSeconds});
  return result;
}
