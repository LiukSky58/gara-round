/* Gara a Round – funzionamento senza internet. VERSIONE cambia a ogni pubblicazione. */
const VERSIONE='gara-round-3.10.03-5465f87a';
const FILE=["./", "fonts/fonts.css", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "index.html", "lib/cal.js", "lib/fflate.js", "lib/jspdf.plugin.autotable.min.js", "lib/jspdf.umd.min.js", "lib/pdf-comune.js", "lib/pdf.js", "lib/pdf.worker.js", "manifest.webmanifest", "tutorial/01.webp", "tutorial/02.webp", "tutorial/03.webp", "tutorial/04.webp", "tutorial/05.webp", "tutorial/06.webp", "tutorial/07.webp", "tutorial/08.webp", "tutorial/09.webp", "tutorial/10.webp", "tutorial/11.webp", "tutorial/12.webp", "tutorial/13.webp", "tutorial/14.webp", "tutorial/15.webp", "tutorial/16.webp", "tutorial/17.webp", "tutorial/18.webp", "tutorial/19.webp", "tutorial/20.webp", "tutorial/21.webp", "web.js"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(VERSIONE).then(c=>c.addAll(FILE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSIONE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  e.respondWith(caches.open(VERSIONE).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{
    if(m)return m;
    if(r.mode==='navigate')return c.match('./').then(x=>x||fetch(r));
    return fetch(r);
  })).catch(()=>fetch(r)));
});
