// Android WebView'da Web Speech API (speechSynthesis) yok. Bu betik, uygulamanın kullandığı
// speechSynthesis / SpeechSynthesisUtterance arayüzünü telefonun kendi ses motoruna
// (@capacitor-community/text-to-speech) bağlar. Sadece Android paketine eklenir.
(function () {
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var TTS = C.Plugins && C.Plugins.TextToSpeech;
  if (!TTS) return;
  var M = __SES_METIN__;
  var queue = [], busy = false, gen = 0, checked = {};

  function Utt(text) { this.text = text || ''; this.lang = ''; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = null; this.onend = null; this.onerror = null; }
  window.SpeechSynthesisUtterance = Utt;

  function say(msg) { try { if (typeof window.alertBox === 'function') window.alertBox(msg); } catch (e) {} }

  function failAll(u) {
    var all = [u].concat(queue); gen++; busy = false; queue = [];
    say(M.eksik); try { TTS.openInstall(); } catch (e) {}
    all.forEach(function (x) { try { x.onend && x.onend({}); } catch (e) {} });
  }
  function next(g) {
    if (g !== gen) return;
    var u = queue.shift();
    if (!u) { busy = false; return; }
    busy = true;
    var lang = u.lang || (u.voice && u.voice.lang) || M.lang;
    var go = function () {
      TTS.speak({ text: u.text, lang: lang, rate: u.rate || 1, pitch: u.pitch || 1, volume: u.volume == null ? 1 : u.volume, category: 'playback', queueStrategy: 1 })
        .then(function () { if (g !== gen) return; try { u.onend && u.onend({}); } catch (e) {} next(g); })
        .catch(function (err) { if (g !== gen) return; var all = [u].concat(queue); busy = false; queue = []; gen++; try { u.onerror && u.onerror(err); } catch (e) {} all.forEach(function (x) { try { x.onend && x.onend({}); } catch (e) {} }); });
    };
    if (checked[lang] === undefined) {
      TTS.isLanguageSupported({ lang: lang }).then(function (r) {
        checked[lang] = !!(r && r.supported);
        if (!checked[lang]) { failAll(u); return; }
        go();
      }).catch(function () { checked[lang] = true; go(); });
    } else if (checked[lang] === false) {
      failAll(u);
    } else go();
  }

  var voices = [{ lang: 'tr-TR', name: 'Android', localService: true, default: M.lang === 'tr-TR' }, { lang: 'en-US', name: 'Android', localService: true, default: M.lang === 'en-US' }];
  var synth = {
    speak: function (u) { queue.push(u); if (!busy) next(gen); },
    cancel: function () { gen++; queue = []; busy = false; try { TTS.stop(); } catch (e) {} },
    getVoices: function () { return voices; },
    pause: function () {}, resume: function () {},
    addEventListener: function () {}, removeEventListener: function () {}
  };
  Object.defineProperty(synth, 'speaking', { get: function () { return busy; } });
  Object.defineProperty(synth, 'pending', { get: function () { return queue.length > 0; } });
  try { Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true, writable: true }); } catch (e) { window.speechSynthesis = synth; }
})();
