/* Nova TV push notifications service worker (FCM web push, v1.7.23).
   Must live at the site root: /firebase-messaging-sw.js
   Public Firebase web config only — no secrets here. */
/* v1.7.23: never let an old cached page stick. This SW only handles
   push (no fetch cache); on update it activates immediately, deletes
   every Cache Storage bucket and claims clients. */
self.addEventListener("install", function (event) { self.skipWaiting(); });
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (ks) { return Promise.all(ks.map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
      .catch(function () {})
  );
});

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAfnAkkZNF1TQAkzg8stf4zYcF2qvtncc8",
  authDomain: "nova-tv-a7af8.firebaseapp.com",
  projectId: "nova-tv-a7af8",
  storageBucket: "nova-tv-a7af8.firebasestorage.app",
  messagingSenderId: "963818876671",
  appId: "1:963818876671:web:1c67f9516c725dd364e6ca"
});

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  var n = (payload && payload.notification) || {};
  var title = n.title || "Nova TV";
  self.registration.showNotification(title, {
    body: n.body || "",
    icon: "/icon.png",
    badge: "/icon.png",
    data: { url: (payload && payload.fcmOptions && payload.fcmOptions.link)
      || "https://nova-tv-a7af8.web.app/" }
  });
});

self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  var url = (event.notification.data && event.notification.data.url)
    || "https://nova-tv-a7af8.web.app/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if (list[i].url.indexOf("nova-tv-a7af8.web.app") !== -1 && "focus" in list[i]) {
          return list[i].focus();
        }
      }
      return clients.openWindow(url);
    })
  );
});
