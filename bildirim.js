// Haftalık test hatırlatması (yalnızca Android uygulamasında çalışır).
// Pazartesi 20:30, perşembe 20:30 ve cumartesi 11:00, telefonun yerel saatiyle. Dokununca "Kendini Dene" açılır.
(function(){
 var C=window.Capacitor; if(!C||!C.isNativePlatform||!C.isNativePlatform())return;
 var LN=C.Plugins&&C.Plugins.LocalNotifications; if(!LN)return;
 var T=__METIN__;
 var K="bildirim";
 function get(){try{return localStorage.getItem(K)}catch(e){return null}}
 function set(v){try{localStorage.setItem(K,v)}catch(e){}}
 function plan(){
  return LN.cancel({notifications:[{id:101},{id:102},{id:103}]}).catch(function(){}).then(function(){
   return LN.schedule({notifications:[
    {id:101,title:T.t1,body:T.b1,schedule:{on:{weekday:2,hour:20,minute:30},allowWhileIdle:true},isExactNotification:false,extra:{go:"sinav"}},
    {id:102,title:T.t3,body:T.b3,schedule:{on:{weekday:5,hour:20,minute:30},allowWhileIdle:true},isExactNotification:false,extra:{go:"sinav"}},
    {id:103,title:T.t2,body:T.b2,schedule:{on:{weekday:7,hour:11,minute:0},allowWhileIdle:true},isExactNotification:false,extra:{go:"sinav"}}]});});
 }
 function ac(){
  return LN.checkPermissions().then(function(p){return p.display==="granted"?p:LN.requestPermissions();})
   .then(function(p){if(p.display==="granted"){set("acik");return plan().then(function(){return true;});}set("kapali");return false;})
   .catch(function(){set("kapali");return false;});
 }
 function kapat(){set("kapali");return LN.cancel({notifications:[{id:101},{id:102},{id:103}]}).catch(function(){});}
 LN.addListener("localNotificationActionPerformed",function(){location.hash="sinav";});
 window.__bildirim={acik:function(){return get()==="acik";},ac:ac,kapat:kapat,T:T};
 var v=get();
 if(v==="acik"){LN.checkPermissions().then(function(p){if(p.display==="granted")plan();else set("kapali");}).catch(function(){});return;}
 if(v)return;
 var n=0;try{n=+(localStorage.getItem("acilisSay")||0)+1;localStorage.setItem("acilisSay",n)}catch(e){}
 if(n<2)return;
 setTimeout(function(){
  if(get())return;
  var d=document.createElement("div");
  d.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#1e2328;color:#e8eaed;border:1px solid #e0913b;border-radius:14px;padding:14px;box-shadow:0 6px 24px rgba(0,0,0,.5);font-size:15px;line-height:1.45";
  d.innerHTML='<div style="margin-bottom:10px">🔔 '+T.soru+'</div><div style="display:flex;gap:8px"><button id="bilEvet" style="flex:1;padding:10px;border:0;border-radius:10px;background:#e0913b;color:#111;font-weight:700;font-size:15px">'+T.evet+'</button><button id="bilHayir" style="flex:1;padding:10px;border:1px solid #2e353c;border-radius:10px;background:transparent;color:#e8eaed;font-size:15px">'+T.hayir+'</button></div>';
  document.body.appendChild(d);
  document.getElementById("bilEvet").onclick=function(){d.remove();ac();};
  document.getElementById("bilHayir").onclick=function(){d.remove();set("kapali");};
 },4000);
})();
