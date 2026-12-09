// オフラインでも動くようにアプリ本体をキャッシュ（index.html を変えたら CACHE の番号を上げる）
const CACHE='yomitomo-v4';
// 読みとりの道具・ふりがな辞書（lib/）は大きいので、はじめて使ったときに1回だけ保存して使い回す
const LIB='yomitomo-lib-1';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
// 新しい版を入れるときは、ブラウザの一時保存（HTTPキャッシュ）を通さずに必ずサーバーから取る
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting()});
// 同じドメインのほかのアプリのキャッシュは消さない
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('yomitomo-')&&k!==CACHE&&k!==LIB).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin===location.origin&&url.pathname.includes('/lib/')){
    e.respondWith(caches.open(LIB).then(c=>c.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}))));
    return;
  }
  e.respondWith(caches.open(CACHE).then(cc=>cc.match(e.request,{ignoreSearch:true})).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok&&url.origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
