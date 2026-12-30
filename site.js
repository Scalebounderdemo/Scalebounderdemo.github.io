(function () {
  "use strict";
  var texts = {
    pitch: "A quick-handed lizard, a hard-shelled armadillo and a venomous cobra. Clear the desert of monsters, collect cards, bring down the boss.",
    play: "Play the demo",
    note: "Free. No download, no account. Needs a keyboard and a mouse.",
    posse: "Three heroes are open in the demo",
    rango: "A desert lizard with quick hands. Carries a revolver, a shotgun and a repeater, and loves a critical hit.",
    bruno: "An armadillo used to taking a beating. Throws his tail like a boomerang or clears the ground with a hand cannon.",
    selene: "A cobra with venom of her own. Every hit poisons, whatever she holds.",
    keys: "Keys",
    auto: "Your weapon fires by itself at monsters in range. You aim and keep moving.",
    move: "Walk", mouse: "Mouse", aim: "Aim", space: "Space", dash: "Dash", take: "Pick up, open", spell: "Cast a spell",
    cards: "See your cards", pause: "Pause",
    rebind: "You can change the keys in the game settings. Your save stays in this browser and is lost if you clear the site data.",
    full: "Full screen"
  };
  var words = {
    tr: { load: "Oyun yükleniyor", ready: "Çöl hazırlanıyor", other: "English",
          touch: "Bu oyun klavye ve fareyle oynanıyor. Bilgisayardan açman gerekiyor.",
          fail: "Oyun açılamadı. Sayfayı yenile ya da güncel bir Chrome, Edge veya Firefox ile dene." },
    en: { load: "Loading the game", ready: "Setting up the desert", other: "Türkçe",
          touch: "This game needs a keyboard and a mouse. Open this page on a computer.",
          fail: "The game could not start. Reload the page, or try a current Chrome, Edge or Firefox." }
  };
  var byId = function (id) { return document.getElementById(id); };
  var nodes = document.querySelectorAll("[data-t]");
  var turkish = {};
  nodes.forEach(function (node) { turkish[node.dataset.t] = node.textContent; });
  var lang = "tr";

  function setLanguage(next) {
    lang = next;
    document.documentElement.lang = next;
    nodes.forEach(function (node) { node.textContent = (next === "tr" ? turkish : texts)[node.dataset.t]; });
    byId("lang").textContent = words[next].other;
    try { localStorage.setItem("site-language", next); } catch (error) { /* private window */ }
  }
  var saved = null;
  try { saved = localStorage.getItem("site-language"); } catch (error) { /* private window */ }
  setLanguage(saved || (/^tr/i.test(navigator.language || "") ? "tr" : "en"));
  byId("lang").addEventListener("click", function () { setLanguage(lang === "tr" ? "en" : "tr"); });

  // The layers of the scene shift a little with the pointer, as they do in the game.
  var scene = byId("scene");
  if (matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)").matches) {
    scene.addEventListener("pointermove", function (event) {
      var x = event.clientX / innerWidth - 0.5;
      [[".far", 14], [".near", 26], [".front", 44], [".camp", 44]].forEach(function (pair) {
        scene.querySelector(pair[0]).style.translate = Math.round(-x * pair[1]) + "px 0";
      });
    });
  }

  var stage = byId("stage"), status = byId("status"), fill = byId("fill"), started = false;
  function fail(message) {
    console.error(message);
    byId("loading").hidden = false;
    status.textContent = words[lang].fail + " (" + String(message && message.message || message).slice(0, 200) + ")";
  }
  byId("play").addEventListener("click", function () {
    if (!matchMedia("(any-pointer: fine)").matches) { byId("note").textContent = words[lang].touch; return; }
    if (started) return;
    started = true;
    stage.hidden = false;
    document.body.style.overflow = "hidden";
    status.textContent = words[lang].load;
    var canvas = byId("unity-canvas"), base = "Build/ScalebounderWeb", files = base;
    // Opened through githack: the large files come straight from GitHub.
    if (/githack\.com$/.test(location.hostname)) files = "https://raw.githubusercontent.com/Scalebounderdemo/Scalebounderdemo.github.io/main/" + base;
    var loader = document.createElement("script");
    loader.src = base + ".loader.js";
    loader.onerror = function () { fail("loader missing"); };
    loader.onload = function () {
      createUnityInstance(canvas, {
        dataUrl: files + ".data.unityweb",
        frameworkUrl: files + ".framework.js.unityweb",
        codeUrl: files + ".wasm.unityweb",
        streamingAssetsUrl: "StreamingAssets",
        companyName: "Scalebounder",
        productName: "Scalebounder Demo",
        productVersion: "1.0",
        autoSyncPersistentDataPath: true,
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 1.5),
        showBanner: function (message, type) { if (type === "error") fail(message); else console.warn(message); }
      }, function (progress) {
        var percent = Math.round(progress * 100);
        fill.style.width = percent + "%";
        fill.parentNode.setAttribute("aria-valuenow", percent);
        status.textContent = progress < 0.9 ? words[lang].load + " " + percent + "%" : words[lang].ready;
      }).then(function (instance) {
        window.game = instance;
        byId("loading").hidden = true;
        canvas.focus();
        // It would cover buttons of the game. The settings of the game have the same switch.
        setTimeout(function () { stage.querySelector(".tools").hidden = true; }, 12000);
      }).catch(fail);
    };
    document.body.appendChild(loader);
  });
  byId("full").addEventListener("click", function () {
    if (stage.requestFullscreen) stage.requestFullscreen();
    byId("unity-canvas").focus();
  });
  stage.addEventListener("contextmenu", function (event) { event.preventDefault(); });
  // Leaving by accident in the middle of a fight would hurt.
  addEventListener("beforeunload", function (event) { if (window.game) event.preventDefault(); });
})();
