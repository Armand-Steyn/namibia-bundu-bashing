/* ---------- Guest reviews carousel (home page) ----------
   Add a review as text (copied word for word from the review site):
     { title: "...", name: "...", date: "Dec 2024", text: "...", source: "viator" },
   or as a screenshot image in images/reviews/:
     { img: "images/reviews/facebook-anna.jpg", source: "Facebook", alt: "Review by Anna on Facebook" },
   Only real reviews from guests. The carousel rolls on its own; touching/holding or hovering pauses it,
   arrows, dots and swiping skip to the next or previous review. */
(function () {
  var REVIEWS = [
    { source: "facebook", name: "Sophie Whitcomb", date: "Mar 2026",
      text: "We had an awesome tour with Jannie this past October! He was super accommodating, easy to talk to, and experienced at what he does. We had so much fun and felt absolutely safe driving up and down the dunes at Sandwich Harbour. It was definitely one of the highlights of our trip to Namibia. Thanks so much, Jannie!" },
    { source: "facebook", name: "Jean De Ville DeGoyet", date: "Apr 2025",
      text: "AMAZing guided tour to Spitzkoppe - a must see in Namibia. We went in April just after unusual rain (for the desert \uD83D\uDE09 ... 4 cm in one day!! So the desert usually dry was flowering everywhere!! Unforgettable" },
    { source: "viator", title: "A must do tour if you visit Namibia!", name: "FilizTopaloglu", date: "Dec 2024",
      text: "We arrived to Walvis Bay by a cruise ship and unluckily we needed a visa on arrival so we had to wait at the immigration for about 2,5 hours! (maybe it was the cruise company's lack of management) However, our driver Janni was very kind enough to wait for us without any complaints and the communication with the tour operator was very easy they said the waiting was more than okay. I was very relieved. So, because of the lost time we had to skip some parts of the program but that was understandable. We got to see the great Sandwich Harbour and we had a very nice lunch break at the desert. Overall, this tour is a must if you visit Namibia, I definitely recommend!" },
    { source: "viator", title: "Jannie was an incredibly...", name: "Bruce_W", date: "May 2026",
      text: "Jannie was an incredibly experienced driver and tour guide with over 20 years of experience in this area. He was fun and informative and the 4 of us had a great day with the other 3 jeeps in the convoy." }
  ];
  var SOURCES = {
    facebook: '<span class="rv-src"><span class="rv-src-lbl">Recommendation on</span><span class="rv-fb"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="#fff" d="M13.4 19.5v-6.2h2.1l.3-2.4h-2.4V9.4c0-.7.2-1.2 1.2-1.2h1.3V6.1c-.2 0-1-.1-1.9-.1-1.9 0-3.2 1.2-3.2 3.3v1.8H8.7v2.4h2.1v6.2z"/></svg><span>Facebook</span></span></span>',
    viator: '<span class="rv-src"><span class="rv-src-lbl">Review from</span><img src="images/reviews/viator-logo.jpg" alt="Viator, a Tripadvisor company" width="150" height="38"></span>'
  };
  function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  var DELAY = 6000;
  var box = document.getElementById("rv-carousel");
  if (!box) return;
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
      : '<blockquote class="rv-card">' + (r.source === "facebook" ? '<p class="rv-rec"><span aria-hidden="true">&#128077;</span> Recommends Namibia Bundu Bashing</p>' : '<p class="g-stars rv-stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</p>') +
        (r.title ? '<h4 class="rv-title">' + esc(r.title) + '</h4>' : "") + '<p class="rv-who notranslate" translate="no">' + esc(r.name) + ", " + esc(r.date) + "</p>" +
        '<p class="rv-text">' + esc(r.text) + "</p></blockquote>") +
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
})();
