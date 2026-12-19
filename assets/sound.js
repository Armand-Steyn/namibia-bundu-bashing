/* ---------- Background African music ----------
   Plays audio/bush-music.mp3 softly in a loop. It is one file made from three tracks with soft
   fades between them: At The Shore (Kevin MacLeod, CC BY 4.0), Across the Savannah (Aaron Kenny)
   and A Good Day On the African Planes (Doug Maxwell / Media Right Productions), all from the
   YouTube Audio Library. Credits are on credits.html.
   Browsers do not allow sound before the visitor's first tap, click or key press, so it starts
   then. The speaker button in the header mutes it, and the choice is remembered on every page.
   Change VOLUME to make it louder/softer (0 to 1). */
(function () {
  var SRC = "audio/bush-music.mp3?v=2", VOLUME = 0.4, FADE = 1.5;
  var KEY = "bb-sound-muted", POS = "bb-sound-pos";
  var AC = window.AudioContext || window.webkitAudioContext;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var muted = store.get(KEY) === "1";
  var noAuto = /livecams\.html/.test(location.pathname);   // that page has its own videos with sound
  var audio, ctx, gain, playing = false, videoOn = false, offset = 0, fadeT;
  try { offset = parseFloat(sessionStorage.getItem(POS)) || 0; } catch (e) {}

  var ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  /* The music streams as it plays (it is not downloaded in one go), so pages stay fast. */
  function setup() {
    if (audio) return;
    audio = new Audio(); audio.loop = true; audio.preload = "auto"; audio.src = SRC;
    if (offset) audio.addEventListener("loadedmetadata", function () {
      try { audio.currentTime = offset % (audio.duration || 1e9); } catch (e) {}
    }, { once: true });
    if (AC) {   // Web Audio gives smooth fades and a volume that also works on iPhones
      try {
        ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0;
        ctx.createMediaElementSource(audio).connect(gain); gain.connect(ctx.destination);
      } catch (e) { ctx = null; }
    }
    if (!ctx) audio.volume = 0;
  }
  function ramp(to, secs, done) {
    clearInterval(fadeT);
    if (ctx) {
      var t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(to, t + secs);
      if (done) setTimeout(done, secs * 1000 + 50);
      return;
    }
    var from = audio.volume, n = Math.max(1, Math.round(secs * 20)), i = 0;
    fadeT = setInterval(function () {
      i++; audio.volume = Math.max(0, Math.min(1, from + (to - from) * i / n));
      if (i >= n) { clearInterval(fadeT); if (done) done(); }
    }, 50);
  }
  function play() {
    if (muted || videoOn || playing) return;
    setup();
    if (ctx && ctx.state === "suspended") ctx.resume();
    playing = true; paint();
    var p = audio.play();
    if (p && p.catch) p.catch(function () { playing = false; paint(); });
    ramp(VOLUME, FADE);
  }
  function stop(fast) {
    if (!playing) return;
    playing = false; paint();
    ramp(0, fast ? 0.25 : 0.8, function () { if (!playing) audio.pause(); });
  }

  /* ---- Speaker button in the header, next to the search button ---- */
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "snd-btn";
  function paint() {
    var on = !muted;
    btn.innerHTML = on ? ON : OFF;
    btn.classList.toggle("is-off", !on);
    btn.setAttribute("aria-pressed", on ? "false" : "true");
    btn.setAttribute("aria-label", on ? "Mute background music" : "Play background music");
    btn.title = on ? "Mute music" : "Play music";
  }
  btn.addEventListener("click", function () {
    if (!muted && !playing) { noAuto = false; play(); return; }   // first tap on the speaker: they want to hear it
    muted = !muted; store.set(KEY, muted ? "1" : "0");
    if (muted) stop(true); else { noAuto = false; play(); }
    paint();
  });
  paint();
  var srch = document.querySelector(".site-header .srch-btn");
  var navBtns = document.querySelector(".site-header .nav-btns");
  if (srch && navBtns) {
    var row = document.createElement("div"); row.className = "nav-btns-row";
    navBtns.insertBefore(row, srch); row.appendChild(btn); row.appendChild(srch);
  } else {
    var nav = document.querySelector(".site-header .nav");
    if (!nav) return;
    nav.insertBefore(btn, nav.querySelector(".menu-toggle"));
  }

  /* ---- Start on the visitor's first tap / click / key ---- */
  var EVTS = ["pointerdown", "touchend", "keydown", "click"];
  function first(e) {
    if (e && e.target && e.target.closest && e.target.closest(".snd-btn")) return;
    EVTS.forEach(function (n) { document.removeEventListener(n, first, true); });
    if (!noAuto) play();
  }
  if (!muted) {
    EVTS.forEach(function (n) { document.addEventListener(n, first, true); });
    /* If the visitor was already listening on the previous page, carry straight on where it was
       (Chrome usually allows this once they have tapped on the site; otherwise it waits for a tap). */
    var was = null; try { was = sessionStorage.getItem(POS); } catch (e) {}
    if (was !== null && !noAuto) {
      setup();
      if (!ctx || ctx.state === "running") first();
    }
  }

  /* ---- Be polite: pause when the tab is hidden or a video on the page plays ---- */
  document.addEventListener("visibilitychange", function () {
    if (!audio) return;
    if (document.hidden) audio.pause();
    else if (playing) { if (ctx) ctx.resume(); var p = audio.play(); if (p && p.catch) p.catch(function () {}); }
  });
  document.addEventListener("play", function (e) {
    if (e.target.tagName === "VIDEO" && !e.target.muted) { videoOn = true; stop(true); }
  }, true);
  ["pause", "ended"].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.target.tagName === "VIDEO") { videoOn = false; if (!muted && audio) play(); }
    }, true);
  });
  window.addEventListener("pagehide", function () {
    if (playing && audio) { try { sessionStorage.setItem(POS, String(audio.currentTime)); } catch (e) {} }
  });
})();
