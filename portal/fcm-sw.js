/* portal/fcm-sw.js — يستقبل إشعارات FCM للزبون ويعرضها حتى والبوابة مغلقة */
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.23.0/firebase-messaging-compat.js');
firebase.initializeApp({
  apiKey:"AIzaSyDevHwoNCKXGm-G8GJc_Z5eZwcSPuQS9wI",
  authDomain:"rafinag-157d2.firebaseapp.com",
  databaseURL:"https://rafinag-157d2-default-rtdb.europe-west1.firebasedatabase.app",
  projectId:"rafinag-157d2",
  storageBucket:"rafinag-157d2.firebasestorage.app",
  messagingSenderId:"335646681403",
  appId:"1:335646681403:web:0b58e844426e0055b86f1e"
});
const messaging=firebase.messaging();
/* دالة sendPush ترسل notification (تُعرض تلقائياً)؛ وإن جاءت data فقط نعرضها نحن */
messaging.onBackgroundMessage(p=>{
  /* إن كانت الرسالة فيها notification فالمكتبة تعرضها وحدها — لا نكرّرها */
  if(p&&p.notification)return;
  const d=(p&&p.data)||{};
  return self.registration.showNotification(d.title||'رافيناج',{
    body:d.body||'', icon:'./icon-192.png', badge:'./icon-192.png',
    dir:'rtl', lang:'ar', tag:'portal-'+Date.now(), renotify:true,
    data:{url:'./'}
  });
});
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=new URL('./',self.location.href).href;
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    for(const c of list){ if(c.url.startsWith(url)&&'focus' in c) return c.focus(); }
    return clients.openWindow(url);
  }));
});
