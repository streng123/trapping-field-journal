// App-scoped cache; do not interfere with other GitHub Pages apps.
const ROOT=new URL('./',self.location.href);
const CACHE_PREFIX='trapping-pages-'+ROOT.pathname+'-';
const CACHE=CACHE_PREFIX+'v2';
const FILES=['index.html','app.js','app-updates.js','style.css','manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,ROOT).href);
const shell=new Set(FILES);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:'reload'}))))));
self.addEventListener('message',event=>{if(event.data?.type==='TRAP_ACTIVATE_UPDATE')event.waitUntil(self.skipWaiting());});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);if(request.method!=='GET'||url.origin!==ROOT.origin)return;
 const path=request.mode==='navigate'&&(url.href===ROOT.href||url.pathname===ROOT.pathname+'index.html')?new URL('index.html',ROOT).href:url.href;
 if(!shell.has(path))return;
 event.respondWith(caches.open(CACHE).then(async cache=>await cache.match(path)||fetch(request)));
});
