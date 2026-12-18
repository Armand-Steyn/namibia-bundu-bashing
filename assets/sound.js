/* ---------- Background bush sounds + music ----------
   Plays audio/bush-sounds.mp3 (original music made for this site, no licence issues)
   softly in a loop. Browsers do not allow sound before the visitor's first tap,
   click or key press, so it starts then. The speaker button in the header mutes it,
   and the choice is remembered on every page. Change VOLUME to make it louder/softer. */
(function () {
  var SRC = "audio/bush-sounds.mp3?v=1", VOLUME = 0.35, FADE = 1.5;
  var KEY = "bb-sound-muted", POS = "bb-sound-pos";
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !window.fetch) return;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var muted = store.get(KEY) === "1";
  var noAuto = /livecams\.html/.test(location.pathname);   // that page has its own videos with sound
  var ctx, gain, buf, src, startedAt = 0, offset = 0, playing = false, loading = null, videoOn = false;
  try { offset = parseFloat(sessionStorage.getItem(POS)) || 0; } catch (e) {}

  var ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function load() {
    if (!loading) {
      ctx = new AC(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination);
      loading = fetch(SRC).then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (ok, no) { ctx.decodeAudioData(ab, ok, no); }); })
        .then(function (b) { buf = b; });
    }
    return loading;
  }
  function pos() { return buf ? ((ctx.currentTime - startedAt) % buf.duration) : offset; }
  function play() {
    if (muted || videoOn || playing) return;
    load().then(function () {
      if (muted || videoOn || playing) return;
      if (ctx.state === "suspended") ctx.resume();
      src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(gain);
      offset = offset % buf.duration; src.start(0, offset); startedAt = ctx.currentTime - offset; playing = true;
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE);
      paint();
    }).catch(function () {});
  }
  function stop(fast) {
    if (!playing) return;
    offset = pos(); playing = false;
    var s = src, t = ctx.currentTime, f = fast ? 0.25 : 0.8;
    gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + f);
    setTimeout(function () { try { s.stop(); } catch (e) {} }, f * 1000 + 50);
    paint();
  }

  /* ---- Speaker button in the header, next to the search button ---- */
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "snd-btn";
  function paint() {
    var on = !muted;
    btn.innerHTML = on ? ON : OFF;
    btn.classList.toggle("is-off", !on);
    btn.setAttribute("aria-pressed", on ? "false" : "true");
    btn.setAttribute("aria-label", on ? "Mute background sounds" : "Play background sounds");
    btn.title = on ? "Mute bush sounds" : "Play bush sounds";
  }
  btn.addEventListener("click", function () {
    if (!muted && !playing) { play(); return; }      // first tap on the speaker: they want to hear it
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
    /* If the visitor was already listening on the previous page, carry straight on where it was. */
    var was = null; try { was = sessionStorage.getItem(POS); } catch (e) {}
    if (was !== null && !noAuto) {
      load().then(function () { if (ctx.state === "running") { first(); } else { ctx.resume().then(function () { if (ctx.state === "running") first(); }).catch(function () {}); } }).catch(function () {});
    }
  }

  /* ---- Be polite: pause when the tab is hidden or a video on the page plays ---- */
  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (playing) ctx.resume();
  });
  document.addEventListener("play", function (e) {
    if (e.target.tagName === "VIDEO" && !e.target.muted) { videoOn = true; stop(true); }
  }, true);
  ["pause", "ended"].forEach(function (n) {
    document.addEventListener(n, function (e) {
      if (e.target.tagName === "VIDEO") { videoOn = false; if (!muted && ctx) play(); }
    }, true);
  });
  window.addEventListener("pagehide", function () {
    if (playing) { try { sessionStorage.setItem(POS, String(pos())); } catch (e) {} }
  });
})();
