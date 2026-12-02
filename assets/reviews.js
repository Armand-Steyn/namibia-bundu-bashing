/* ---------- Guest reviews carousel (home page) ----------
   To add a review screenshot: put the image in images/reviews/ and add a line to REVIEWS below:
     { img: "images/reviews/facebook-anna.jpg", source: "Facebook", alt: "Review by Anna on Facebook" },
   Only real reviews from guests. The carousel rolls on its own; touching/holding or hovering pauses it,
   arrows, dots and swiping skip to the next or previous review. */
(function () {
  var REVIEWS = [
  ];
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
      '<img src="' + r.img + '" alt="' + (r.alt || "Guest review") + '" loading="lazy">' +
      (r.source ? "<figcaption>Review on " + r.source + "</figcaption>" : "") + "</figure>";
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
    dots.forEach(function (d, k) { d.setAttribute("aria-selected", k === i ? "true" : "false"); });
  }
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
