// Web sürümünü (index.html, en/index.html ...) Android paketine kopyalar ve
// uygulama içinde çalışması için küçük düzeltmeler yapar.
// Kullanım: node hazirla.js [web klasörü]   (varsayılan: ../01_Web_Uygulama)
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..', '01_Web_Uygulama'));
const OUT = path.join(__dirname, 'www');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });

const kopyala = f => fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
['icon.png', 'gizlilik.html', 'en/icon.png', 'en/privacy.html'].forEach(kopyala);
// Gemini çizimleri (img/*.webp): TR ve EN sürümü aynı klasörü kullanır.
if (fs.existsSync(path.join(SRC, 'img'))) fs.cpSync(path.join(SRC, 'img'), path.join(OUT, 'img'), { recursive: true });

// Dil seçimi: ilk açılışta telefon Türkçe değilse İngilizce sürüm açılır,
// kullanıcı dil bağlantısına dokununca seçimi hatırlanır.
const dilTR = `<script>try{var d=localStorage.getItem("dil");if(d==="en"||(!d&&!/^tr/i.test(navigator.language||"")))location.replace("en/index.html")}catch(e){}</script>`;
const dilEN = `<script>try{if(localStorage.getItem("dil")==="tr")location.replace("../index.html")}catch(e){}</script>`;
const dilTik = `<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";try{if(h==="en/index.html")localStorage.setItem("dil","en");if(h==="../index.html")localStorage.setItem("dil","tr")}catch(x){}},true)</script>`;


// Haftalık test bildirimi betiği (bildirim.js), dile göre metinle.
const bilJS = fs.readFileSync(path.join(__dirname, 'bildirim.js'), 'utf8');
// Sesli okuma: WebView'da speechSynthesis yok, telefonun ses motoruna bağlayan betik (ses.js).
const sesJS = fs.readFileSync(path.join(__dirname, 'ses.js'), 'utf8');
const sesMetin = { tr: { lang: 'tr-TR', eksik: 'Telefonunda Türkçe konuşma sesi yüklü değil. Açılan ayarlardan Türkçe sesi indirip tekrar dene.' }, en: { lang: 'en-US', eksik: 'No English speech voice is installed on your phone. Download it from the settings that open, then try again.' } };
const bilMetin = { tr: {"t1": "Haftanın ilk testi hazır 🧠", "b1": "10 soruluk kısa bir test seni bekliyor. Ne kadar hazır olduğunu 3 dakikada gör.", "t3": "Hafta ortası tekrarı 🔥", "b3": "Geçen testte kaçırdığın sorular geri geldi. 3 dakikada bir tur daha at.", "t2": "Hafta sonu testi 🧭", "b2": "Bir çay içimi süresinde 10 soru. Bildiklerini tazele.", "soru": "Haftada üç kez (pazartesi ve perşembe akşamı, cumartesi sabahı) kısa bir test hatırlatması gönderelim mi?", "evet": "Evet, gönder", "hayir": "Hayır", "on": "🔔 Test hatırlatmaları açık (pzt ve per 20.30, cmt 11.00)", "off": "🔕 Test hatırlatmaları kapalı", "tapon": "Kapatmak için dokun", "tapoff": "Açmak için dokun", "red": "Bildirim izni verilmedi. Telefonun Ayarlar > Uygulamalar > Hayatta Kal > Bildirimler bölümünden açabilirsin."}, en: {"t1": "Your first quiz of the week 🧠", "b1": "A short 10-question test is waiting. See how ready you are in 3 minutes.", "t3": "Midweek review 🔥", "b3": "The questions you missed last time are back. Take another 3-minute round.", "t2": "Weekend quiz 🧭", "b2": "10 questions in the time it takes to drink a cup of tea. Refresh what you know.", "soru": "Shall we send a short quiz reminder three times a week (Monday and Thursday evenings, Saturday morning)?", "evet": "Yes, send them", "hayir": "No thanks", "on": "🔔 Quiz reminders on (Mon & Thu 8:30 pm, Sat 11 am)", "off": "🔕 Quiz reminders off", "tapon": "Tap to turn off", "tapoff": "Tap to turn on", "red": "Notifications are not allowed. You can turn them on in your phone's Settings > Apps > Hayatta Kal > Notifications."} };

function duzelt(html, dilKodu) {
  let n = 0;
  const rep = (a, b) => { const k = html.split(a).length - 1; n += k; html = html.split(a).join(b); return k; };
  // Uygulama içinde servis çalışanına gerek yok (dosyalar zaten pakette).
  if (!rep('navigator.serviceWorker.register("sw.js").catch(()=>{});', 'void 0;')) throw new Error('SW kaydı bulunamadı');
  // Klasör bağlantıları paket içinde index.html'e gitmeli.
  if (dilKodu === 'tr') rep('href="en/"', 'href="en/index.html"');
  else rep('href="../"', 'href="../index.html"');
  html = html.replace('<head>', '<head>' + (dilKodu === 'tr' ? dilTR : dilEN));
  html = html.replace('</body>', dilTik + '<script>' + sesJS.replace('__SES_METIN__', JSON.stringify(sesMetin[dilKodu])) + '</script><script>' + bilJS.replace('__METIN__', JSON.stringify(bilMetin[dilKodu])) + '</script></body>');
  return { html, n };
}
for (const [f, k] of [['index.html', 'tr'], ['en/index.html', 'en']]) {
  const r = duzelt(fs.readFileSync(path.join(SRC, f), 'utf8'), k);
  fs.writeFileSync(path.join(OUT, f), r.html);
  console.log(f, 'hazır,', r.n, 'düzeltme');
}
