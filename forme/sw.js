const C='forme-v11';
const CORE=['./','index.html','manifest.json','apple-touch-icon.png','icon-192.png','icon-512.png','favicon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/bilder\.bin$|dailyverses|biblegateway|googleapis\.com\/calendar|accounts\.google/.test(u.host+u.pathname))return;
  if(r.mode==='navigate'){
    const net=fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(!res.ok)throw new Error(res.status);const cp=res.clone();caches.open(C).then(c=>c.put('index.html',cp));return res});
    /* Tregt nett: vis den lagrede utgaven etter fire sekunder */
    const saved=()=>caches.match('index.html').then(h=>h||net);
    e.respondWith(Promise.race([net.catch(saved),new Promise(ok=>setTimeout(ok,4000)).then(saved)]));
    e.waitUntil(net.catch(()=>{}));return}
  e.respondWith(caches.match(r,{ignoreSearch:u.origin===location.origin}).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
});
