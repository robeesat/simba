// Simba works offline, shows push notifications, and opens the app when one is tapped
const C='simba-v5', FILES=['./','index.html','simba.wasm','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
self.addEventListener('push',e=>{
  let d={title:'Simba',body:'Woof!'};try{d=e.data.json();}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'Simba',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'simba',renotify:true,requireInteraction:!!d.alarm,data:{alarm:!!d.alarm}}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const alarm=e.notification.data&&e.notification.data.alarm;
  e.waitUntil((async()=>{
    const all=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of all){if(c.url.includes('/simba/')){await c.focus();if(alarm)c.postMessage('alarm');return;}}
    await self.clients.openWindow(alarm?'./#alarm':'./');
  })());
});
