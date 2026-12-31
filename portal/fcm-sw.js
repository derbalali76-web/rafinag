/* portal/fcm-sw.js — v479: يستقبل إشعارات الزبون ويعرضها بنفسه (بدون مكتبة Firebase في العامل)
   • كل إشعار بوسم فريد ← لا يحلّ إشعار محلّ آخر ولا «يختفي» الثاني.
   • يقبل حمولة notification (دالة sendPush الحالية) أو data. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let p={};
  try{ p=e.data?e.data.json():{}; }catch(_){ try{ p={notification:{body:e.data.text()}}; }catch(__){} }
  const n=p.notification||{}, d=p.data||{};
  const title=n.title||d.title||'رافيناج';
  const body =n.body ||d.body ||'لديك حركة جديدة على حسابك';
  e.waitUntil(self.registration.showNotification(title,{
    body, icon:'./icon-192.png', badge:'./icon-192.png',
    dir:'rtl', lang:'ar',
    tag:'p-'+(p.fcmMessageId||d.id||Date.now())+'-'+Math.random().toString(36).slice(2,6),
    renotify:true, requireInteraction:false, vibrate:[200,100,200],
    timestamp:Date.now(), data:{url:'./'}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL('./',self.location.href).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){ if(c.url.startsWith(url)&&'focus' in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
