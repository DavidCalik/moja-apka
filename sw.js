// Otvorí appku aj bez internetu. S internetom vždy skúsi najprv novú verziu.
const C='moja-apka-1',F=['./','manifest.json','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('moja-apka-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const photo=id=>new Promise(ok=>{const no=()=>ok(new Response('',{status:404})),o=indexedDB.open('moja-apka-fotky',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=no;o.onsuccess=()=>{const r=o.result.transaction('f').objectStore('f').get(id);r.onerror=no;r.onsuccess=()=>{o.result.close();r.result?ok(new Response(r.result,{headers:{'Content-Type':r.result.type||'image/jpeg'}})):no()}}});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.startsWith('/_blob/'))return e.respondWith(photo(decodeURIComponent(u.pathname.slice(7))));
  if(e.request.mode==='navigate')return e.respondWith((async()=>{const c=await caches.open(C),old=await c.match('./');
    const net=fetch(new Request('./',{cache:'no-store'})).then(async r=>{if(r.ok)await c.put('./',r.clone());return r.ok?r:old||r});
    e.waitUntil(net.catch(()=>{}));if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(ok=>setTimeout(()=>ok(old.clone()),2500))])})());
  if(u.search)return;
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
