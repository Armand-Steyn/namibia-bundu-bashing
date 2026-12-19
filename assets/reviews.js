/* ---------- Guest reviews carousel (home page) ----------
   Add a review as text (copied word for word from the review site):
     { title: "...", name: "...", date: "Dec 2024", text: "...", source: "viator" },
   or as a screenshot image in images/reviews/:
     { img: "images/reviews/facebook-anna.jpg", source: "Facebook", alt: "Review by Anna on Facebook" },
   Google reviews load on their own from /api/google-reviews (functions/api/google-reviews.js)
   and roll first; if Google can't be reached, only the reviews below show.
   Only real reviews from guests. The carousel rolls on its own; touching/holding or hovering pauses it,
   arrows, dots and swiping skip to the next or previous review. */
(function () {
  var REVIEWS = [
    { source: "viator", title: "A must do tour if you visit Namibia!", name: "FilizTopaloglu", date: "Dec 2024",
      text: "We arrived to Walvis Bay by a cruise ship and unluckily we needed a visa on arrival so we had to wait at the immigration for about 2,5 hours! (maybe it was the cruise company's lack of management) However, our driver Janni was very kind enough to wait for us without any complaints and the communication with the tour operator was very easy they said the waiting was more than okay. I was very relieved. So, because of the lost time we had to skip some parts of the program but that was understandable. We got to see the great Sandwich Harbour and we had a very nice lunch break at the desert. Overall, this tour is a must if you visit Namibia, I definitely recommend!" },
    { source: "viator", title: "Jannie was an incredibly...", name: "Bruce_W", date: "May 2026",
      text: "Jannie was an incredibly experienced driver and tour guide with over 20 years of experience in this area. He was fun and informative and the 4 of us had a great day with the other 3 jeeps in the convoy." }
  ];
  var GLOGO = '<svg class="g-logo" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  var SOURCES = {
    google: '<span class="rv-src"><span class="rv-src-lbl">Review on</span><span class="rv-g">' + GLOGO + '<span>Google</span></span></span>',
    viator: '<span class="rv-src"><span class="rv-src-lbl">Review from</span><img src="images/reviews/viator-logo.jpg" alt="Viator, a Tripadvisor company" width="150" height="38"></span>'
  };
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var DELAY = 6000;
  var box = document.getElementById("rv-carousel");
  if (!box) return;
  function stars(n) { n = Math.max(1, Math.min(5, Math.round(n || 5))); return new Array(n + 1).join("&#9733;") + new Array(6 - n).join("&#9734;"); }
  function short(t) { t = String(t); return t.length > 60 ? t.slice(0, 57).replace(/\s+\S*$/, "") + "..." : t; }

  /* Google first (with a 4-second limit), then the hand-added reviews. */
  var done = false;
  function startWith(g) {
    if (done) return; done = true;
    if (g && g.reviews && g.reviews.length) {
      REVIEWS = g.reviews.map(function (v) {
        return { source: "google", stars: v.rating, title: short(v.text.split(/[.!?\n]/)[0] || v.text), name: v.name, date: v.when, text: v.text, link: v.link };
      }).concat(REVIEWS);
    }
    if (g && g.rating && g.count) {
      var h = document.querySelector(".guest-reviews h3");
      if (h) {
        var p = document.createElement("p"); p.className = "rv-summary";
        p.innerHTML = GLOGO + ' <strong>' + Number(g.rating).toFixed(1) + '</strong> <span class="g-stars rv-sum-stars" aria-hidden="true">' + stars(g.rating) + '</span> ' +
          (g.url ? '<a href="' + esc(g.url) + '" target="_blank" rel="noopener">' : "<span>") + g.count + " Google review" + (g.count === 1 ? "" : "s") + (g.url ? "</a>" : "</span>");
        h.insertAdjacentElement("afterend", p);
      }
    }
    render();
  }
  if (window.fetch) {
    setTimeout(startWith, 4000);
    fetch("/api/google-reviews").then(function (r) { return r.ok ? r.json() : null; }).then(startWith, function () { startWith(null); });
  } else startWith(null);

  function render() {
  var track = box.querySelector(".rv-track"), dotsBox = document.querySelector(".rv-dots");
  var prev = box.querySelector(".rv-prev"), next = box.querySelector(".rv-next"), hint = document.querySelector(".rv-hint");

  if (!REVIEWS.length) {
    track.innerHTML = '<div class="rv-slide rv-empty"><p class="g-stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</p>' +
      "<p><strong>Guest reviews coming soon</strong></p><p>Reviews from our guests on Google, Facebook and TripAdvisor will roll here.</p></div>";
    box.classList.add("rv-single"); if (hint) hint.hidden = true;
    return;
  }

  track.innerHTML = REVIEWS.map(function (r, i) {
    return '<figure class="rv-slide" role="group" aria-roledescription="slide" aria-label="Review ' + (i + 1) + " of " + REVIEWS.length + '">' +
      (r.img ? '<img src="' + r.img + '" alt="' + esc(r.alt || "Guest review") + '" loading="lazy">' +
        (r.source && !SOURCES[r.source] ? "<figcaption>Review on " + esc(r.source) + "</figcaption>" : "")
      : '<blockquote class="rv-card"><p class="g-stars rv-stars" aria-label="' + (r.stars || 5) + ' out of 5 stars">' + stars(r.stars) + '</p>' +
        '<h4 class="rv-title">' + esc(r.title) + '</h4><p class="rv-who notranslate" translate="no">' + esc(r.name) + ", " + esc(r.date) + "</p>" +
        '<p class="rv-text">' + esc(r.text) + "</p>" + (r.link ? '<p class="rv-more"><a href="' + esc(r.link) + '" target="_blank" rel="noopener">Read on Google</a></p>' : "") + "</blockquote>") +
      (SOURCES[r.source] || "") + "</figure>";
  }).join("");
  dotsBox.innerHTML = REVIEWS.map(function (r, i) {
    return '<button type="button" role="tab" aria-label="Review ' + (i + 1) + '"></button>';
  }).join("");
  var dots = dotsBox.querySelectorAll("button");
  if (REVIEWS.length < 2) { box.classList.add("rv-single"); if (hint) hint.hidden = true; }

  var i = 0, timer = null, held = false, hover = false;
  function go(n) {
    i = (n + REVIEWS.length) % REVIEWS.length;
    track.style.transform = "translateX(" + (-100 * i) + "%)";
    fit();
    dots.forEach(function (d, k) { d.setAttribute("aria-selected", k === i ? "true" : "false"); });
  }
  /* The box takes the height of the review on show. */
  function fit() { var sl = track.children[i]; if (sl) box.querySelector(".rv-viewport").style.height = sl.offsetHeight + "px"; }
  window.addEventListener("resize", fit);
  window.addEventListener("load", fit);
  function stop() { clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (REVIEWS.length < 2 || held || hover || document.hidden) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer = setInterval(function () { go(i + 1); }, DELAY);
  }
  prev.addEventListener("click", function () { go(i - 1); start(); });
  next.addEventListener("click", function () { go(i + 1); start(); });
  dots.forEach(function (d, k) { d.addEventListener("click", function () { go(k); start(); }); });

  /* Hold to pause, swipe to skip. */
  var vp = box.querySelector(".rv-viewport"), x0 = null;
  vp.addEventListener("pointerdown", function (e) { held = true; x0 = e.clientX; box.classList.add("rv-paused"); stop(); });
  function release(e) {
    if (!held) return;
    held = false; box.classList.remove("rv-paused");
    if (x0 !== null && e && e.clientX !== undefined) { var dx = e.clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1); }
    x0 = null; start();
  }
  vp.addEventListener("pointerup", release);
  vp.addEventListener("pointercancel", release);
  vp.addEventListener("pointerleave", release);
  vp.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  /* Mouse hover pauses on computers (not on phones, where a tap is not a hover). */
  box.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hover = true; stop(); } });
  box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hover = false; start(); } });
  document.addEventListener("visibilitychange", start);
  box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { go(i - 1); start(); } else if (e.key === "ArrowRight") { go(i + 1); start(); }
  });
  go(0); start();
  }
})();
