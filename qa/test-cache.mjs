import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
const scope='https://example.test/sinless7-arcade/';
const events={},db=new Map([['unrelated',new Map()],['sl7-arcade-v1',new Map()]]);let online=true,stalled=false,aborted=false,claimed=false,skipped=false;
const key=r=>typeof r==='string'?r:r.url;
const caches={keys:async()=>[...db.keys()],delete:async k=>db.delete(k),open:async k=>{if(!db.has(k))db.set(k,new Map());const d=db.get(k);return {addAll:async rs=>{for(const r of rs)d.set(key(r),new Response('initial:'+key(r)))},put:async(r,v)=>{d.set(key(r),v)},match:async r=>d.get(key(r))?.clone()}}};
const self={registration:{scope},location:{origin:'https://example.test'},addEventListener:(k,f)=>events[k]=f,skipWaiting:async()=>{skipped=true},clients:{claim:async()=>{claimed=true}}};
vm.runInNewContext(fs.readFileSync((process.argv[2]||new URL('../sw.js',import.meta.url)),'utf8'),{self,caches,URL,Request,Response,AbortController,setTimeout,clearTimeout,fetch:async (r,o)=>{if(!online)throw Error('offline');if(stalled)return new Promise((resolve,reject)=>{o.signal.addEventListener('abort',()=>{aborted=true;reject(Error('aborted'));});});return new Response('fresh:'+key(r))}});
let promise;events.install({waitUntil:p=>promise=p});await promise;assert(skipped);assert.equal(db.get('sl7-arcade-v3').size,10);events.activate({waitUntil:p=>promise=p});await promise;assert(claimed);assert(!db.has('sl7-arcade-v1'));assert(db.has('unrelated'));
function request(path,mode='cors',method='GET'){let p;events.fetch({request:{url:scope+path,mode,method},respondWith:r=>p=r});return p}
assert.equal(await (await request('index.html','navigate')).text(),'fresh:'+scope+'index.html');
stalled=true;
const start=Date.now();
assert.equal(await (await request('index.html','navigate')).text(),'fresh:'+scope+'index.html');
assert(Date.now()-start<1800,'cached navigation must recover promptly on stalled network');
assert(aborted,'stalled network request aborted');
stalled=false;online=false;assert.equal(await (await request('index.html','navigate')).text(),'fresh:'+scope+'index.html');assert.equal(await (await request('words.json')).text(),'initial:'+scope+'words.json');assert.equal(await (await request('new-route','navigate')).text(),'fresh:'+scope+'index.html');assert.equal(request('x.json'),undefined);assert.equal(request('index.html','cors','POST'),undefined);db.get('sl7-arcade-v3').delete(scope+'clues.json');assert.equal((await request('clues.json')).status,503);console.log('PASS: 10-file precache, activation, scoped cleanup, online refresh, bounded stalled-network recovery, offline navigation and JSON, navigation fallback, no unrelated request interception, missing asset status.');
