// Web sürümünü (index.html, en/ es/ pt/ fr/ klasörleri) Android paketine kopyalar ve
// uygulama içinde çalışması için küçük düzeltmeler yapar.
// Kullanım: node hazirla.js [web klasörü]   (varsayılan: ../01_Web_Uygulama)
const fs = require('fs'), path = require('path');
const SRC = path.resolve(process.argv[2] || path.join(__dirname, '..', '01_Web_Uygulama'));
const OUT = path.join(__dirname, 'www');
fs.rmSync(OUT, { recursive: true, force: true });
const YABANCI = ['en', 'es', 'pt', 'fr'];
YABANCI.forEach(d => fs.mkdirSync(path.join(OUT, d), { recursive: true }));

const kopyala = f => fs.copyFileSync(path.join(SRC, f), path.join(OUT, f));
['icon.png', 'gizlilik.html'].concat(...YABANCI.map(d => [d + '/icon.png', d + '/privacy.html'])).forEach(kopyala);
// Gizlilik sayfalarındaki "rehbere dön" bağlantısı paket içinde index.html'e gitmeli.
['gizlilik.html'].concat(YABANCI.map(d => d + '/privacy.html')).forEach(f => { const p = path.join(OUT, f); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').split('href="./"').join('href="./index.html"')); });
// Gemini çizimleri (img/*.webp): bütün diller aynı klasörü kullanır.
if (fs.existsSync(path.join(SRC, 'img'))) fs.cpSync(path.join(SRC, 'img'), path.join(OUT, 'img'), { recursive: true });

// Dil seçimi: ilk açılışta telefonun diline bakılır. Türkçe, İspanyolca, Portekizce ve Fransızca
// kendi sürümüyle, diğer bütün diller İngilizceyle açılır. Kullanıcı Ayarlar'dan dil seçerse hatırlanır.
const dilTR = `<script>try{var d=localStorage.getItem("dil");if(!d){var t=String(navigator.language||"").slice(0,2).toLowerCase();d={tr:"tr",es:"es",pt:"pt",fr:"fr"}[t]||"en"}if(/^(en|es|pt|fr)$/.test(d))location.replace(d+"/index.html")}catch(e){}</script>`;
const dilTik = `<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"",d=a.getAttribute("data-dil")||(h==="en/index.html"?"en":h==="../index.html"?"tr":"");if(d)try{localStorage.setItem("dil",d)}catch(x){}},true)</script>`;


// Haftalık test bildirimi betiği (bildirim.js), dile göre metinle.
const bilJS = fs.readFileSync(path.join(__dirname, 'bildirim.js'), 'utf8');
// Sesli okuma: WebView'da speechSynthesis yok, telefonun ses motoruna bağlayan betik (ses.js).
const sesJS = fs.readFileSync(path.join(__dirname, 'ses.js'), 'utf8');
const sesMetin = { tr: { lang: 'tr-TR', eksik: 'Telefonunda Türkçe konuşma sesi yüklü değil. Açılan ayarlardan Türkçe sesi indirip tekrar dene.' }, en: { lang: 'en-US', eksik: 'No English speech voice is installed on your phone. Download it from the settings that open, then try again.' }, es: {"lang": "es-ES", "eksik": "Tu teléfono no tiene voz en español. Descárgala en los ajustes que se abren y prueba otra vez."}, pt: {"lang": "pt-BR", "eksik": "Seu telefone não tem voz em português. Baixe-a nas configurações que se abrem e tente de novo."}, fr: {"lang": "fr-FR", "eksik": "Votre téléphone n’a pas de voix française. Téléchargez-la dans les réglages qui s’ouvrent, puis réessayez."} };
const bilMetin = { tr: {"t1": "Haftanın ilk testi hazır 🧠", "b1": "10 soruluk kısa bir test seni bekliyor. Ne kadar hazır olduğunu 3 dakikada gör.", "t3": "Hafta ortası tekrarı 🔥", "b3": "Geçen testte kaçırdığın sorular geri geldi. 3 dakikada bir tur daha at.", "t2": "Hafta sonu testi 🧭", "b2": "Bir çay içimi süresinde 10 soru. Bildiklerini tazele.", "soru": "Haftada üç kez (pazartesi ve perşembe akşamı, cumartesi sabahı) kısa bir test hatırlatması gönderelim mi?", "evet": "Evet, gönder", "hayir": "Hayır", "on": "🔔 Test hatırlatmaları açık (pzt ve per 20.30, cmt 11.00)", "off": "🔕 Test hatırlatmaları kapalı", "tapon": "Kapatmak için dokun", "tapoff": "Açmak için dokun", "red": "Bildirim izni verilmedi. Telefonun Ayarlar > Uygulamalar > Hayatta Kal > Bildirimler bölümünden açabilirsin."}, en: {"t1": "Your first quiz of the week 🧠", "b1": "A short 10-question test is waiting. See how ready you are in 3 minutes.", "t3": "Midweek review 🔥", "b3": "The questions you missed last time are back. Take another 3-minute round.", "t2": "Weekend quiz 🧭", "b2": "10 questions in the time it takes to drink a cup of tea. Refresh what you know.", "soru": "Shall we send a short quiz reminder three times a week (Monday and Thursday evenings, Saturday morning)?", "evet": "Yes, send them", "hayir": "No thanks", "on": "🔔 Quiz reminders on (Mon & Thu 8:30 pm, Sat 11 am)", "off": "🔕 Quiz reminders off", "tapon": "Tap to turn off", "tapoff": "Tap to turn on", "red": "Notifications are not allowed. You can turn them on in your phone's Settings > Apps > Hayatta Kal > Notifications."}, es: {"t1": "El primer test de la semana 🧠", "b1": "Te espera un test corto de 10 preguntas. Mira en 3 minutos si estás preparado.", "t3": "Repaso a mitad de semana 🔥", "b3": "Han vuelto las preguntas que fallaste. Otra ronda de 3 minutos.", "t2": "Test del fin de semana 🧭", "b2": "10 preguntas en lo que te tomas un café. Refresca lo que sabes.", "soru": "¿Te mandamos un recordatorio corto de test tres veces por semana (lunes y jueves por la noche, sábado por la mañana)?", "evet": "Sí, gracias", "hayir": "No", "on": "🔔 Recordatorios activados (lun y jue 20:30, sáb 11:00)", "off": "🔕 Recordatorios desactivados", "tapon": "Toca para desactivarlos", "tapoff": "Toca para activarlos", "red": "No hay permiso para notificaciones. Puedes darlo en Ajustes > Aplicaciones > Hayatta Kal > Notificaciones."}, pt: {"t1": "O primeiro teste da semana 🧠", "b1": "Um teste curto de 10 perguntas espera por você. Veja em 3 minutos se está preparado.", "t3": "Revisão no meio da semana 🔥", "b3": "As perguntas que você errou voltaram. Mais uma rodada de 3 minutos.", "t2": "Teste do fim de semana 🧭", "b2": "10 perguntas no tempo de um café. Refresque o que você sabe.", "soru": "Podemos enviar um lembrete curto de teste três vezes por semana (segunda e quinta à noite, sábado de manhã)?", "evet": "Sim, pode", "hayir": "Não", "on": "🔔 Lembretes ativados (seg e qui 20h30, sáb 11h)", "off": "🔕 Lembretes desativados", "tapon": "Toque para desativar", "tapoff": "Toque para ativar", "red": "Não há permissão para notificações. Você pode dar em Configurações > Aplicativos > Hayatta Kal > Notificações."}, fr: {"t1": "Le premier test de la semaine 🧠", "b1": "Un petit test de 10 questions vous attend. Voyez en 3 minutes si vous êtes prêt.", "t3": "Révision de milieu de semaine 🔥", "b3": "Les questions ratées sont de retour. Encore un tour de 3 minutes.", "t2": "Test du week-end 🧭", "b2": "10 questions le temps d’un café. Rafraîchissez vos connaissances.", "soru": "Voulez-vous un petit rappel de test trois fois par semaine (lundi et jeudi soir, samedi matin) ?", "evet": "Oui, merci", "hayir": "Non", "on": "🔔 Rappels activés (lun et jeu 20 h 30, sam 11 h)", "off": "🔕 Rappels désactivés", "tapon": "Touchez pour désactiver", "tapoff": "Touchez pour activer", "red": "Les notifications ne sont pas autorisées. Activez-les dans Réglages > Applications > Hayatta Kal > Notifications."} };

function duzelt(html, dilKodu) {
  let n = 0;
  const rep = (a, b) => { const k = html.split(a).length - 1; n += k; html = html.split(a).join(b); return k; };
  // Uygulama içinde servis çalışanına gerek yok (dosyalar zaten pakette).
  if (!rep('navigator.serviceWorker.register("sw.js").catch(()=>{});', 'void 0;')) throw new Error('SW kaydı bulunamadı');
  // Klasör bağlantıları paket içinde index.html'e gitmeli.
  if (dilKodu === 'tr') YABANCI.forEach(d => rep('href="' + d + '/"', 'href="' + d + '/index.html"'));
  else { rep('href="../"', 'href="../index.html"'); YABANCI.forEach(d => rep('href="../' + d + '/"', 'href="../' + d + '/index.html"')); }
  if (dilKodu === 'tr') html = html.replace('<head>', '<head>' + dilTR);
  html = html.replace('</body>', dilTik + '<script>' + sesJS.replace('__SES_METIN__', JSON.stringify(sesMetin[dilKodu])) + '</script><script>' + bilJS.replace('__METIN__', JSON.stringify(bilMetin[dilKodu])) + '</script></body>');
  return { html, n };
}
for (const [f, k] of [['index.html', 'tr']].concat(YABANCI.map(d => [d + '/index.html', d]))) {
  const r = duzelt(fs.readFileSync(path.join(SRC, f), 'utf8'), k);
  fs.writeFileSync(path.join(OUT, f), r.html);
  console.log(f, 'hazır,', r.n, 'düzeltme');
}
