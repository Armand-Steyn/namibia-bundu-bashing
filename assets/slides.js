/* ---------- Region photo slideshow for page banners ----------
   Each slide is one region with several photos and its name underneath.
   To change photos, edit the list below (files live in images/slides/). */
(function () {
  var SLIDES = window.BB_SLIDES || [];
  var hosts = document.querySelectorAll(".hero-slides");
  if (!hosts.length || !SLIDES.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  hosts.forEach(function (host) {
    var hero = host.closest(".hero");
    var cap = document.createElement("div");
    cap.className = "deck-caption";
    cap.innerHTML = '<p class="deck-name" aria-live="polite"></p><div class="deck-dots" role="tablist" aria-label="Choose a region"></div>';
    hero.appendChild(cap);
    var nameEl = cap.querySelector(".deck-name"), dotsEl = cap.querySelector(".deck-dots");

    SLIDES.forEach(function (s, i) {
      var slide = document.createElement("div");
      slide.className = "deck-slide" + (i === 0 ? " on" : "");
      slide.setAttribute("aria-hidden", i === 0 ? "false" : "true");
      slide.innerHTML = s.photos.map(function (p, j) {
        return '<figure class="deck-tile t' + j + '"><img src="images/slides/' + p.f + '.jpg" alt="' + p.alt + '"' +
          (i === 0 ? "" : ' loading="lazy"') + "></figure>";
      }).join("");
      slide.classList.add("n" + s.photos.length);
      host.appendChild(slide);
      var dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", s.region);
      dot.addEventListener("click", function () { go(i); restart(); });
      dotsEl.appendChild(dot);
    });

    var slides = host.querySelectorAll(".deck-slide"), dots = dotsEl.querySelectorAll("button"), cur = 0, timer = null;
    function label(i) {
      var s = SLIDES[i];
      nameEl.innerHTML = '<span class="deck-pin" aria-hidden="true"><i class="ico ico-pin" aria-hidden="true"></i></span><strong>' + s.region + "</strong>" +
        (s.places ? '<span class="deck-places">' + s.places + "</span>" : "");
    }
    function go(i) {
      slides[cur].classList.remove("on"); slides[cur].setAttribute("aria-hidden", "true");
      dots[cur].setAttribute("aria-selected", "false");
      cur = (i + slides.length) % slides.length;
      slides[cur].classList.add("on"); slides[cur].setAttribute("aria-hidden", "false");
      dots[cur].setAttribute("aria-selected", "true");
      label(cur);
    }
    function restart() {
      if (reduce) return;
      clearInterval(timer);
      timer = setInterval(function () { go(cur + 1); }, 6500);
    }
    dots[0].setAttribute("aria-selected", "true");
    label(0);
    restart();
    hero.addEventListener("mouseenter", function () { clearInterval(timer); });
    hero.addEventListener("mouseleave", restart);
    document.addEventListener("visibilitychange", function () { if (document.hidden) clearInterval(timer); else restart(); });
  });
})();
