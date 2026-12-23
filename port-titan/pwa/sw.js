// Port Titan's service worker: it keeps the game in the browser so it opens and plays without a connection.
// tools/pwa.py fills in FILES with every file of the game: [short hash, bytes, 1 if it is needed to start].
// A file is stored under its path plus its hash, so an update downloads only the files that changed, and the
// version being played keeps its own files until the player switches.
const VERSION='__VERSION__',FILES=/*FILES*/{};
const CACHE='port-titan-app',BASE=self.registration.scope;
const keyOf=p=>BASE+p+'?v='+FILES[p][0];
// Some hosts drop .html from addresses, so the short names lead to the same pages.
const pathOf=url=>{const u=new URL(url);if(!(u.origin+u.pathname).startsWith(BASE))return null;const p=decodeURIComponent((u.origin+u.pathname).slice(BASE.length))||'index.html';return FILES[p]?p:FILES[p+'.html']?p+'.html':null;};
async function download(p){
  const r=await fetch(keyOf(p),{cache:'no-cache'});if(!r.ok)throw new Error(p+' answered '+r.status);
  // A page may not be opened from a response that was redirected, so keep a plain copy.
  return r.redirected?new Response(await r.blob(),{headers:{'content-type':r.headers.get('content-type')||''}}):r;
}
async function keep(p){const c=await caches.open(CACHE);if(await c.match(keyOf(p)))return;await c.put(keyOf(p),await download(p));}
self.addEventListener('install',e=>e.waitUntil(Promise.all(Object.keys(FILES).filter(p=>FILES[p][2]).map(keep))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE),now=new Set(Object.keys(FILES).map(keyOf));
  for(const r of await c.keys())if(!now.has(r.url))await c.delete(r);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;const p=pathOf(e.request.url);if(!p)return;
  e.respondWith((async()=>{
    let c=null;try{c=await caches.open(CACHE);const had=await c.match(keyOf(p));if(had)return had;}catch(err){}
    const r=await download(p);
    // A full disk must not stop the game: the file is used even if it cannot be kept.
    if(c)e.waitUntil(c.put(keyOf(p),r.clone()).catch(()=>{}));
    return r;
  })());
});
self.addEventListener('message',e=>{
  const m=e.data||{};
  if(m.type==='switch')self.skipWaiting();
  else if(m.type==='keep')e.waitUntil(Promise.all([...new Set(m.urls.map(pathOf))].filter(Boolean).map(p=>keep(p).catch(()=>{}))));
  else if(m.type==='files'&&e.ports[0])e.ports[0].postMessage({version:VERSION,files:Object.keys(FILES).map(p=>({url:BASE+p,key:keyOf(p),bytes:FILES[p][1]}))});
});
