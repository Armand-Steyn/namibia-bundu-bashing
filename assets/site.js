/* Send visitors on the old free address to the new domain (preview addresses are left alone) */
if (location.hostname === "namibia-bundu-bashing.pages.dev" || location.hostname === "www.namibiabundubashing.com") { location.replace("https://namibiabundubashing.com" + location.pathname + location.search + location.hash); }
/* Namibia Bundu Bashing Tours & Safaris cc — small site helpers.
   No outside services are used. */

/* ---------- Mobile menu ---------- */
(function () {
  var btn = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  });
  /* Keep a body class in step with the menu, so floating buttons hide while it is open. */
  /* A link to a section on this page (e.g. Google review) closes the phone menu. */
  menu.querySelectorAll('a[href*="#"]').forEach(function (a) {
    a.addEventListener("click", function () { menu.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
  });
  new MutationObserver(function () { document.body.classList.toggle("menu-open", menu.classList.contains("open")); })
    .observe(menu, { attributes: true, attributeFilter: ["class"] });
})();

/* ---------- Placeholder "photos" ----------
   These painted desert scenes stand in until real photos arrive.
   To use a real photo, replace <div class="scene" data-scene="..."></div>
   with <img class="scene" src="images/your-photo.jpg" alt="..." style="object-fit:cover;width:100%;height:100%">
*/
(function () {
  var scenes = {
    dunes:
      '<defs><linearGradient id="sk1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b26b"/><stop offset=".55" stop-color="#f7d9a8"/><stop offset="1" stop-color="#f3c78c"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#sk1)"/>' +
      '<circle cx="880" cy="250" r="70" fill="#fff1d6" opacity=".9"/>' +
      '<path d="M0 470 C200 360 340 350 520 430 S860 330 1200 400 V700 H0Z" fill="#d9783a"/>' +
      '<path d="M0 520 C260 430 420 470 640 540 S1000 470 1200 520 V700 H0Z" fill="#c25a24"/>' +
      '<path d="M0 600 C300 540 560 600 760 630 S1060 590 1200 610 V700 H0Z" fill="#9c4719"/>',
    sunset:
      '<defs><linearGradient id="sk2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2c4f"/><stop offset=".45" stop-color="#c8642d"/><stop offset=".8" stop-color="#f4b860"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#sk2)"/>' +
      '<circle cx="600" cy="470" r="110" fill="#ffd38a" opacity=".95"/>' +
      '<path d="M0 500 H1200 V700 H0Z" fill="#3b2a1e"/>' +
      '<g fill="#2a1d14"><rect x="210" y="380" width="10" height="130"/><path d="M110 395 Q215 330 320 395 Q215 375 110 395Z"/>' +
      '<rect x="930" y="410" width="8" height="100"/><path d="M860 420 Q934 370 1010 420 Q934 405 860 420Z"/></g>',
    acacia:
      '<defs><linearGradient id="sk3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc3d5"/><stop offset="1" stop-color="#f1e2c2"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#sk3)"/>' +
      '<path d="M0 430 C300 400 600 440 1200 410 V700 H0Z" fill="#d8b77e"/>' +
      '<path d="M0 520 C400 480 800 540 1200 500 V700 H0Z" fill="#b88d4f"/>' +
      '<g fill="#5b6b3a"><rect x="560" y="300" width="16" height="200" fill="#4a3727"/>' +
      '<ellipse cx="568" cy="290" rx="190" ry="38"/><ellipse cx="500" cy="270" rx="90" ry="22"/><ellipse cx="650" cy="268" rx="100" ry="24"/></g>',
    camp:
      '<defs><linearGradient id="sk4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213d"/><stop offset="1" stop-color="#3d3a5c"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#sk4)"/>' +
      '<g fill="#fff" opacity=".85"><circle cx="120" cy="90" r="2"/><circle cx="300" cy="160" r="1.5"/><circle cx="520" cy="70" r="2"/><circle cx="760" cy="130" r="1.5"/><circle cx="980" cy="60" r="2"/><circle cx="1100" cy="180" r="1.5"/><circle cx="640" cy="200" r="1.2"/><circle cx="420" cy="230" r="1.2"/></g>' +
      '<path d="M0 480 C300 440 700 470 1200 440 V700 H0Z" fill="#2b2233"/>' +
      '<path d="M480 520 L600 380 L720 520Z" fill="#c8642d"/><path d="M600 380 L640 520 H560Z" fill="#9c4719"/>' +
      '<circle cx="820" cy="530" r="26" fill="#f6b26b" opacity=".85"/><circle cx="820" cy="530" r="60" fill="#f6b26b" opacity=".15"/>',
    road:
      '<defs><linearGradient id="sk5" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fbcd4"/><stop offset="1" stop-color="#f3dfb8"/></linearGradient></defs>' +
      '<rect width="1200" height="700" fill="url(#sk5)"/>' +
      '<path d="M0 360 L300 300 L520 340 L760 280 L1200 350 V420 H0Z" fill="#a9785a" opacity=".7"/>' +
      '<rect y="400" width="1200" height="300" fill="#d9b27c"/>' +
      '<path d="M560 400 L640 400 L900 700 L300 700Z" fill="#b98b55"/>' +
      '<path d="M598 410 L602 410 L612 470 L588 470Z M585 500 L615 500 L630 600 L570 600Z" fill="#f4ead8" opacity=".6"/>'
  };
  document.querySelectorAll(".scene[data-scene]").forEach(function (el) {
    var s = scenes[el.getAttribute("data-scene")];
    if (!s) return;
    el.innerHTML = '<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + s + "</svg>";
  });
})();

/* ---------- Footer year ---------- */
document.querySelectorAll("[data-year]").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});

/* ---------- Contact form (no server yet) ----------
   Opens the visitor's email app with the enquiry filled in.
   Change the address in the form's data-email attribute. */
(function () {
  var form = document.querySelector("form.enquiry:not(.builder)");
  if (!form) return;
  function nice(v) {
    if (!v) return "";
    try { return new Date(v + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" }); }
    catch (e) { return v; }
  }
  function fmtDates(a, b) {
    if (a && b && b !== a) return nice(a) + " to " + nice(b);
    return nice(a || b) || "Not chosen yet";
  }
  var from = form.querySelector("#date-from"), to = form.querySelector("#date-to");
  if (from && to) {
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    var iso = today.toISOString().slice(0, 10);
    from.min = iso; to.min = iso;
    from.addEventListener("change", function () {
      to.min = from.value || iso;
      if (to.value && to.value < from.value) to.value = "";
    });
  }
  /* Pre-fill when a visitor comes from "Ask a question about this tour" */
  var sel = form.querySelector("#tour"), pickBox = form.querySelector(".pickup-box");
  var DAY = ["A half day guided tour", "A full day guided tour", "A multi excursion day tour"];
  var SHUTTLE = "A Walvis Bay Airport shuttle", shBox = form.querySelector(".shuttle-box");
  var CRUISE = "A cruise ship shore excursion", crBox = form.querySelector(".cruise-box");
  function pickup() { if (pickBox) pickBox.hidden = DAY.indexOf(sel.value) < 0; if (shBox) shBox.hidden = sel.value !== SHUTTLE; if (crBox) crBox.hidden = sel.value !== CRUISE; }
  var q = new URLSearchParams(location.search), tourName = q.get("tour");
  if (tourName) {
    var box = form.querySelector(".tour-about");
    form.querySelector("#tour-name").value = tourName;
    box.hidden = false;
    sel.value = { half: DAY[0], full: DAY[1], self: "A guided self drive tour", shuttle: SHUTTLE, cruise: CRUISE, camping: "A wild camping trip (1-4 nights)", activity: "An activity (kayaking, catamaran, quad biking and more)" }[q.get("type")] || sel.value;
    var msg = form.querySelector("#message");
    if (!msg.value && q.get("type") === "custom") msg.value = "Hi, I would like to build my own tour. Places I would like to see: ";
    if (!msg.value) msg.value = q.get("type") === "shuttle" ? "Hi, I would like to book the airport shuttle. " : q.get("type") === "cruise" ? "Hi, I am arriving in Walvis Bay on a cruise ship and would like to ask about " + (tourName === "Cruise shore excursion" ? "a shore excursion" : "the " + tourName) + ". " : (q.get("type") === "activity" ? "Hi, I have a question about " + tourName + ": " : "Hi, I have a question about the " + tourName + " tour: ");
  }
  sel.addEventListener("change", pickup);
  pickup();
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var to = form.getAttribute("data-email");
    var d = new FormData(form);
    var body =
      "Name: " + (d.get("name") || "") + "\n" +
      "Email: " + (d.get("email") || "") + "\n" +
      "Phone: " + (d.get("phone") || "") + "\n" +
      (d.get("tour_name") ? "Tour: " + d.get("tour_name") + "\n" : "") +
      "Interested in: " + (d.get("tour") || "") + "\n" +
      (pickBox && !pickBox.hidden ? "Pick-up from: " + (d.get("pickup") || "Not given yet") + "\n" : "") +
      (shBox && !shBox.hidden ? "Flight: " + (d.get("flight") || "Not given yet") + "\nTo or from: " + (d.get("shuttle_to") || "Not given yet") + "\n" : "") +
      (crBox && !crBox.hidden ? "Ship and date: " + (d.get("ship") || "Not given yet") + "\nTimes in port: " + (d.get("port_times") || "Not given yet") + "\n" : "") +
      "Travel dates: " + fmtDates(d.get("date_from"), d.get("date_to")) + "\n" +
      "Group size: " + (d.get("group") || "") + "\n\n" +
      (d.get("message") || "") + (window.BB_FX_LINE ? window.BB_FX_LINE() : "");
    var via = (e.submitter && e.submitter.value) || "email";
    if (via === "whatsapp") {
      window.open("https://wa.me/" + form.getAttribute("data-whatsapp") + "?text=" +
        encodeURIComponent("Tour enquiry from the website\n\n" + body), "_blank", "noopener");
      return;
    }
    window.location.href =
      "mailto:" + to + "?subject=" + encodeURIComponent("Tour enquiry from " + (d.get("name") || "website")) +
      "&body=" + encodeURIComponent(body);
  });
})();

/* ---------- Ratings and feedback form ----------
   Sends the review to WhatsApp or email (no server needed). */
(function () {
  var form = document.querySelector("form.feedback");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var via = (e.submitter && e.submitter.value) || "whatsapp";
    var n = parseInt(d.get("rating") || "0", 10);
    var stars = "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);
    var text =
      "Customer review (" + n + "/5) " + stars + "\n" +
      "Name: " + (d.get("name") || "") + "\n" +
      "Trip: " + (d.get("trip") || "") + "\n\n" +
      (d.get("message") || "");
    if (via === "email") {
      window.location.href = "mailto:" + form.getAttribute("data-email") +
        "?subject=" + encodeURIComponent("Review: " + n + " stars from " + (d.get("name") || "a guest")) +
        "&body=" + encodeURIComponent(text);
    } else {
      window.open("https://wa.me/" + form.getAttribute("data-whatsapp") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    }
    /* Then invite the guest to post the same review on Google */
    var ask = form.querySelector(".google-ask");
    if (ask) {
      ask.hidden = false;
      var msg = d.get("message") || "";
      if (msg && navigator.clipboard) {
        navigator.clipboard.writeText(msg).then(function () { ask.querySelector(".google-copied").hidden = false; }).catch(function () {});
      }
    }
  });
})();

/* ---------- Special offer popup ----------
   Shows once per visit, a moment after the page opens.
   To change or switch off the offer, edit or remove this block. */
(function () {
  var KEY = "bb-festive-popup-seen";
  try { if (sessionStorage.getItem(KEY)) return; } catch (e) {}
  if (location.pathname.indexOf("credits") !== -1) return;
  var wa = "https://wa.me/264811241908?text=" + encodeURIComponent("Hi, I would like to book the festive season self-drive tour to Sandwich Harbour.");
  var box = document.createElement("div");
  box.className = "offer-pop";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-labelledby", "offer-title");
  box.innerHTML =
    '<div class="offer-card">' +
      '<button class="offer-close" type="button" aria-label="Close">&times;</button>' +
      '<div class="offer-img"><img src="images/tours/sandwich-self-drive-convoy.jpg" alt=""><span class="offer-badge">Save up to 62%</span>' + '</div>' +
      '<div class="offer-body">' + '<img class="xmas-tree xmas-corner" src="images/xmas-acacia-photo.svg" alt="">' +
        '<p class="offer-tag">Christmas Special: save more!</p>' +
        '<h2 id="offer-title">Self-drive tours to Sandwich Harbour</h2>' +
        '<div class="offer-prices">' +
          '<ul class="offer-tiers">' +
            '<li><span>1 vehicle</span><strong>N$4,499</strong></li>' +
            '<li><span>2 vehicles</span><strong>N$2,499</strong><em>each &middot; save 44%</em></li>' +
            '<li><span>3 vehicles</span><strong>N$1,999</strong><em>each &middot; save 55%</em></li>' +
          '</ul>' +
          '<div class="offer-best"><span class="offer-flag">Best deal</span><span>4 or more vehicles</span><strong>N$1,699</strong><em>per vehicle</em><b class="offer-save">Save 62%</b></div>' +
        '</div>' +
        '<p class="offer-incl">&#10003; Permits included &nbsp; &#10003; Two-way radio in each car</p>' +
        '<p class="tc-note"><abbr title="Terms and conditions">T&amp;Cs</abbr>: prices apply to SADC citizens. Other nationalities: ask us for rates.</p>' +
        '<div class="btn-row" style="margin-top:14px"><a class="btn" href="' + wa + '" target="_blank" rel="noopener">Book on WhatsApp</a>' +
        '<button class="btn btn-outline offer-later" type="button">Maybe later</button></div>' +
      '</div>' +
    '</div>';
  function close() {
    box.classList.remove("open");
    setTimeout(function () { box.remove(); }, 250);
    document.removeEventListener("keydown", onKey);
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
  }
  function onKey(e) { if (e.key === "Escape") close(); }
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.closest(".offer-close") || e.target.closest(".offer-later")) close();
    if (e.target.closest(".offer-body a")) { try { sessionStorage.setItem(KEY, "1"); } catch (err) {} }
  });
  setTimeout(function () {
    document.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add("open"); });
    document.addEventListener("keydown", onKey);
    box.querySelector(".offer-close").focus();
  }, 1500);
})();

/* ---------- Tours page tabs (Day Tours / Wild Camping / Multi-Day) ---------- */
(function () {
  var tabs = document.querySelectorAll(".tour-tab");
  if (!tabs.length) return;
  function show(id) {
    tabs.forEach(function (t) {
      var on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      show(t.getAttribute("aria-controls"));
      try { history.replaceState(null, "", "#" + t.getAttribute("aria-controls")); } catch (e) {}
    });
  });
  function fromHash() {
    var id = location.hash.slice(1);
    if (!id) return false;
    if (document.querySelector('.tour-tab[aria-controls="' + id + '"]')) { show(id); return true; }
    var el = document.getElementById(id), panel = el && el.closest(".tour-panel");
    if (panel) { show(panel.id); setTimeout(function () { el.scrollIntoView(); }, 30); return true; }
    return false;
  }
  if (!fromHash()) show("day-tours");
  window.addEventListener("hashchange", function () {
    var id = location.hash.slice(1);
    if (fromHash() && document.querySelector('.tour-tab[aria-controls="' + id + '"]')) { var el = document.querySelector(".tour-tabs"); if (el) el.scrollIntoView(); }
  });
})();

/* ---------- Collapsible groups inside the Tours & Services menu ---------- */
(function () {
  document.querySelectorAll(".grp-toggle").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", open ? "true" : "false");
      document.getElementById(b.getAttribute("aria-controls")).hidden = !open;
    });
  });
})();

/* ---------- Dropdowns in the menu (Tours, Tools) ---------- */
(function () {
  var subs = document.querySelectorAll(".menu .has-sub");
  subs.forEach(function (li) {
    var btn = li.querySelector(".sub-toggle");
    function set(open) { li.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = !li.classList.contains("open");
      subs.forEach(function (o) { if (o !== li) { o.classList.remove("open"); o.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); } });
      set(open);
    });
    document.addEventListener("click", function (e) { if (!li.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    li.querySelectorAll(".submenu a").forEach(function (a) {
      a.addEventListener("click", function () {
        set(false);
        var m = document.getElementById("menu"), t = document.querySelector(".menu-toggle");
        if (m) m.classList.remove("open");
        if (t) t.setAttribute("aria-expanded", "false");
      });
    });
  });
})();

/* ---------- Small photo slideshows (About page values) ---------- */
(function () {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll(".mini-slides").forEach(function (box, n) {
    var figs = box.querySelectorAll("figure");
    if (figs.length < 2) return;
    var i = 0;
    setTimeout(function () {
      setInterval(function () {
        figs[i].classList.remove("on");
        i = (i + 1) % figs.length;
        figs[i].classList.add("on");
      }, 5000);
    }, n * 1200);
  });
})();

/* ---------- Cruise private package builder ---------- */
(function () {
  var form = document.querySelector("form.builder:not(.safari-planner)");
  if (!form) return;
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form), stops = d.getAll("stop");
    var body =
      "Cruise private package request\n\n" +
      "Name: " + (d.get("name") || "") + "\n" +
      "Email: " + (d.get("email") || "") + "\n" +
      "Ship and date: " + (d.get("ship") || "") + "\n" +
      "Times in port: " + (d.get("times") || "Not given yet") + "\n" +
      "Group size: " + (d.get("group") || "") + "\n" +
      "Would like to see:\n" + (stops.length ? stops.map(function (s) { return "- " + s; }).join("\n") : "- Not sure yet") + "\n\n" +
      (d.get("message") || "") + (window.BB_FX_LINE ? window.BB_FX_LINE() : "");
    var via = (e.submitter && e.submitter.value) || "whatsapp";
    if (via === "email") {
      window.location.href = "mailto:" + form.getAttribute("data-email") + "?subject=" +
        encodeURIComponent("Cruise private package: " + (d.get("ship") || "")) + "&body=" + encodeURIComponent(body);
    } else {
      window.open("https://wa.me/" + form.getAttribute("data-whatsapp") + "?text=" + encodeURIComponent(body), "_blank", "noopener");
    }
  });
})();

/* ---------- Live cams: load the YouTube player only when a camera is tapped ---------- */
(function () {
  document.querySelectorAll(".cam-player").forEach(function (box) {
    var b = box.querySelector(".cam-play");
    if (!b) return;
    b.addEventListener("click", function () {
      var id = box.getAttribute("data-vid");
      box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&rel=0&modestbranding=1&playsinline=1" title="Live camera" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>';
    });
  });
})();

/* Header height for anchor jumps (so section titles are not hidden under the sticky header). */
(function () {
  var h = document.querySelector(".site-header");
  if (!h) return;
  function set() { document.documentElement.style.setProperty("--hdr-h", h.offsetHeight + "px"); }
  set(); window.addEventListener("resize", set);
})();

/* ---------- Multi-day safari planner (Tours page): sends a quote request ---------- */
(function () {
  var form = document.querySelector("form.safari-planner");
  if (!form) return;
  /* Gentle hint when the chosen regions need more days than picked. */
  var warn = form.querySelector(".region-warn"), daysSel = form.querySelector("[name=days]");
  function check() {
    if (!warn) return;
    var regions = {};
    form.querySelectorAll("input[data-region]:checked").forEach(function (c) { if (c.getAttribute("data-region") !== "Beyond") regions[c.getAttribute("data-region")] = 1; });
    var n = Object.keys(regions).length, need = n * 5, days = parseInt(daysSel && daysSel.value, 10);
    if (n > 1 && (!days || days < need)) {
      warn.hidden = false;
      warn.textContent = "You have picked " + n + " regions (" + Object.keys(regions).join(", ") + "). We recommend at least " + need + " days, so you can enjoy them without rushing.";
    } else warn.hidden = true;
  }
  form.addEventListener("change", check);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    function list(n, none) { var v = d.getAll(n); return v.length ? v.map(function (s) { return "- " + s; }).join("\n") : "- " + none; }
    var from = d.get("date_from"), to = d.get("date_to");
    var body =
      "Multi-day safari quote request\n\n" +
      "Name: " + (d.get("name") || "") + "\n" +
      "Email: " + (d.get("email") || "") + "\n" +
      (d.get("phone") ? "Phone: " + d.get("phone") + "\n" : "") +
      "Guests: " + (d.get("guests") || "") + "\n" +
      "Days: " + (d.get("days") || "") + "\n" +
      "Dates: " + (from ? from + (to ? " to " + to : "") : "Not fixed yet") + "\n" +
      "Trip: " + (d.get("trip") || "") + "\n" +
      "Meals: " + (d.get("meals") || "") + "\n" +
      "Accommodation:\n" + list("stay", "No preference") + "\n" +
      "Places:\n" + list("area", "Not sure yet") + "\n" +
      (d.get("message") ? "\nNotes: " + d.get("message") + "\n" : "") +
      (window.BB_FX_LINE ? window.BB_FX_LINE() : "");
    var via = (e.submitter && e.submitter.value) || "whatsapp";
    if (via === "email") {
      window.location.href = "mailto:" + form.getAttribute("data-email") + "?subject=" +
        encodeURIComponent("Multi-day safari quote: " + (d.get("name") || "") + ", " + (d.get("guests") || "") + " guests") + "&body=" + encodeURIComponent(body);
    } else {
      window.open("https://wa.me/" + form.getAttribute("data-whatsapp") + "?text=" + encodeURIComponent(body), "_blank", "noopener");
    }
  });
})();

/* Cover slider (tour card video + photos) */
document.querySelectorAll('.cover-slider-wrap').forEach(function (wrap) {
  var sl = wrap.querySelector('.cover-slider'); if (!sl) return;
  var slides = sl.querySelectorAll('.cs-slide'), count = wrap.querySelector('.cs-count');
  function idx() { return Math.round(sl.scrollLeft / sl.clientWidth); }
  function go(i) { i = (i + slides.length) % slides.length; sl.scrollTo({ left: i * sl.clientWidth, behavior: 'smooth' }); }
  wrap.querySelector('.cs-prev').addEventListener('click', function () { go(idx() - 1); });
  wrap.querySelector('.cs-next').addEventListener('click', function () { go(idx() + 1); });
  var t; sl.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(function () {
    var i = idx(); if (count) count.textContent = (i + 1) + ' / ' + slides.length;
    sl.querySelectorAll('video').forEach(function (v) { if (i !== 0 && !v.paused) v.pause(); });
  }, 80); });
  sl.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(idx() + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { go(idx() - 1); e.preventDefault(); } });
});
