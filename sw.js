const CACHE='monkh-khokh-tenger-v13';
const FILES=['./','./index.html','./lesson.html','./css/style.css','./js/main.js','./js/storage.js','./js/world.js','./js/navigation.js','./js/activities.js','./js/audio.js','./data/history.js','./data/learning.js','./assets/vendor/three.module.js','./assets/vendor/THREE-LICENSE.txt'];
const urls=new Set(FILES.map(file=>new URL(file,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  if(self.registration.active&&await caches.has(CACHE))throw new Error('A new cache version is required.');
  try{const cache=await caches.open(CACHE);await cache.addAll(FILES);}catch(error){await caches.delete(CACHE);throw error;}
  await self.skipWaiting();
})()));
self.addEventListener('message',event=>{if(event.data==='activate-update')self.skipWaiting();});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('monkh-khokh-tenger-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);url.search='';url.hash='';
  if(!urls.has(url.href))return;
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const cached=await cache.match(url.href);
    if(cached)return cached;
    try{return await fetch(event.request);}catch{return new Response('Офлайн файл олдсонгүй. Холболтоо сэргээж дахин ачаална уу.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}
  }));
});
