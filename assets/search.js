/* ---------- Tour search ----------
   A search button in the header on every page, plus a search box on the home page.
   It reads the tour cards straight from the tour pages below, so new or changed
   tours show up in the search automatically. Nothing to update by hand.
   - To search another page, add it to PAGES.
   - Every <article class="tour-card" id="..."> on those pages becomes a result.
   - SECTIONS adds whole sections (e.g. the multi-day planner) as results. */
(function () {
  var PAGES = ["services.html", "sandwich-harbour.html", "spitzkoppe.html", "cape-cross-skeleton-coast.html",
    "swakopmund-long-beach.html", "wild-camping.html", "cruise.html", "activities.html"];
  var PLACE_PAGES = { "sandwich-harbour.html": 1, "spitzkoppe.html": 1, "cape-cross-skeleton-coast.html": 1,
    "swakopmund-long-beach.html": 1, "wild-camping.html": 1, "cruise.html": 1, "activities.html": 1 };
  var SECTIONS = [
    { page: "services.html", id: "multi-day", title: "Multi-day safaris: plan your own trip", meta: "7 to 14 days \u00b7 Tailor-made \u00b7 Quote on request", img: "images/areas/damaraland.jpg", kind: "Safari planner" },
    { page: "cruise.html", id: "package-builder", title: "Cruise passengers: private package builder", meta: "Shore excursions \u00b7 Walvis Bay port", img: "images/cruise-walvis-bay.jpg", kind: "Cruise" }
  ];
  var CHIPS = ["Sandwich Harbour", "Self-drive", "Spitzkoppe", "Seals", "Cruise", "Wild camping", "Quad biking", "Multi-day"];
  /* Words people may type, and other words on the site that should also count as a match. */
  var SYN = { boat: ["catamaran", "cruise"], ship: ["cruise"], port: ["cruise", "harbour"], canoe: ["kayak"],
    quadbike: ["quad"], quadbiking: ["quad"], atv: ["quad"], balloon: ["ballooning"], skydive: ["skydiving"],
    parachute: ["skydiving"], swakop: ["swakopmund"], sossus: ["sossusvlei"], selfdrive: ["self"], camp: ["camping"],
    harbor: ["harbour"], dune: ["dunes"], desert: ["namib", "dunes"], wildlife: ["seals", "dolphin", "flamingo", "etosha"],
    animals: ["seals", "dolphin", "flamingo", "etosha", "elephant"], elephant: ["damaraland", "etosha"],
    flamingos: ["flamingo"], dolphins: ["dolphin"], kids: ["family", "children"], overnight: ["night", "camping"],
    multiday: ["multi"], safari: ["safaris", "multi"], beach: ["beach", "coast"] };
  var STOP = { and: 1, the: 1, tour: 1, tours: 1, to: 1, "in": 1, a: 1, of: 1, trip: 1, trips: 1, for: 1, with: 1, i: 1, want: 1 };

  var index = null, loading = null;

  function norm(s) {
    s = (s || "").toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s.replace(/&/g, " and ").replace(/\u00bd/g, " half ").replace(/[^a-z0-9$]+/g, " ").trim();
  }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, " ").trim() : ""; }
  function abs(page, src) { try { return new URL(src, new URL(page, location.href)).pathname; } catch (e) { return src; } }

  function priceOf(card) {
    var p = card.querySelector(".tour-price");
    if (!p) return "";
    var strong = p.querySelector("strong"), out = strong ? txt(strong) : "";
    var n = strong && strong.nextSibling;
    if (n && n.nodeType === 3) out += " " + n.textContent.trim();
    if (!strong) { var c = p.cloneNode(true); c.querySelectorAll("span").forEach(function (s) { s.remove(); }); out = txt(c); }
    return out.replace(/\s+/g, " ").trim();
  }

  function parse(page, html) {
    var doc = new DOMParser().parseFromString(html, "text/html"), items = [];
    doc.querySelectorAll("article.tour-card").forEach(function (a) {
      var id = a.id || (a.closest("[id]") && a.closest("[id]").id) || "";
      var h = a.querySelector("h3"), img = a.querySelector(".card-img img");
      var group = a.closest(".tour-panel, section");
      var gTitle = "";
      var prev = a.parentElement && a.parentElement.previousElementSibling;
      if (prev && prev.classList.contains("tour-group")) gTitle = txt(prev.querySelector(".tour-group-title"));
      var desc = a.querySelector(".card-body > p:not(.tour-price):not(.pickup-badge)");
      items.push({
        key: a.id || page + "#" + id,
        url: page + (id ? "#" + id : ""),
        title: txt(h),
        meta: Array.prototype.map.call(a.querySelectorAll(".meta li"), txt).join(" \u00b7 "),
        desc: txt(desc),
        price: priceOf(a),
        img: img ? abs(page, img.getAttribute("src")) : "",
        hl: txt(a.querySelector(".tour-highlights")) + " " + gTitle + " " + (group && group.id ? group.id.replace(/-/g, " ") : ""),
        more: txt(a.querySelector(".tour-more")) + " " + page.replace(/\.html$/, "").replace(/-/g, " "),
        kind: "Tour"
      });
    });
    SECTIONS.forEach(function (s) {
      if (s.page !== page) return;
      var el = doc.getElementById(s.id);
      if (!el) return;
      var p = el.querySelector("p");
      items.push({ key: page + "#" + s.id, url: page + "#" + s.id, title: s.title, meta: s.meta, desc: txt(p), price: "",
        img: s.img, hl: s.kind, more: txt(el), kind: s.kind });
    });
    if (PLACE_PAGES[page]) {
      var h1 = doc.querySelector("h1"), md = doc.querySelector('meta[name="description"]');
      items.push({ key: page, url: page, title: txt(h1) || txt(doc.querySelector("title")), meta: "Page with all tours here",
        desc: md ? md.getAttribute("content") : "", price: "", img: "", hl: page.replace(/\.html$/, "").replace(/-/g, " "),
        more: "", kind: "Page" });
    }
    return items;
  }

  function load() {
    if (index) return Promise.resolve(index);
    if (loading) return loading;
    loading = Promise.all(PAGES.map(function (p) {
      return fetch(p, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (h) { return h ? parse(p, h) : []; }).catch(function () { return []; });
    })).then(function (lists) {
      var seen = {}, all = [];
      lists.forEach(function (l) { l.forEach(function (it) {
        if (seen[it.key]) { seen[it.key].more += " " + it.more; return; }
        seen[it.key] = it; all.push(it);
      }); });
      all.forEach(function (it) {
        it.f = [norm(it.title), norm(it.meta + " " + it.kind), norm(it.desc + " " + it.hl + " " + it.price), norm(it.more)];
      });
      index = all;
      return all;
    });
    return loading;
  }

  function lev1(a, b) { /* true if a and b differ by at most one letter */
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  function termScore(t, f) {
    var W = [10, 4, 2, 1], best = 0;
    for (var k = 0; k < f.length; k++) {
      var s = f[k], hit = 0;
      if ((" " + s).indexOf(" " + t) !== -1) hit = 1;
      else if (t.length >= 4 && s.indexOf(t) !== -1) hit = 0.7;
      else if (t.length >= 5) {
        var words = s.split(" ");
        for (var w = 0; w < words.length; w++) if (lev1(t, words[w].slice(0, t.length + 1)) || lev1(t, words[w])) { hit = 0.5; break; }
      }
      if (hit && W[k] * hit > best) best = W[k] * hit;
    }
    return best;
  }
  function search(q) {
    var terms = norm(q).split(" ").filter(function (t) { return t && !STOP[t]; });
    if (!terms.length) return index.filter(function (it) { return it.kind === "Tour"; });
    var res = [];
    index.forEach(function (it) {
      var total = 0;
      for (var i = 0; i < terms.length; i++) {
        var t = terms[i], s = termScore(t, it.f);
        if (!s && t.length > 3 && t.charAt(t.length - 1) === "s") s = termScore(t.slice(0, -1), it.f);
        (SYN[t] || []).forEach(function (alt) { var v = termScore(alt, it.f) * 0.8; if (v > s) s = v; });
        if (!s) return;
        total += s;
      }
      if (it.f[0].indexOf(norm(q)) === 0) total += 5;
      if (it.kind === "Page") total -= 1;
      res.push({ it: it, s: total });
    });
    res.sort(function (a, b) { return b.s - a.s; });
    return res.map(function (r) { return r.it; });
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function waLink(q) {
    return "https://wa.me/264811241908?text=" + encodeURIComponent("Hi, I searched your website for \"" + q + "\". Do you offer a tour like this?");
  }

  /* Wires one search box (input + results list). */
  function mount(input, list, onPick) {
    var timer;
    function render() {
      var q = input.value.trim();
      list.innerHTML = "";
      if (!q) { list.hidden = true; return; }
      list.hidden = false;
      if (!index) { list.appendChild(el("p", "srch-msg", "Loading tours\u2026")); load().then(render); return; }
      var res = search(q);
      var count = el("p", "srch-count", res.length ? res.length + (res.length === 1 ? " match" : " matches") : "");
      if (res.length) list.appendChild(count);
      res.slice(0, 30).forEach(function (it) {
        var a = el("a", "srch-item" + (it.kind === "Page" ? " srch-page" : ""));
        a.href = it.url;
        a.addEventListener("click", function () { if (onPick) onPick(); });
        var th = el("span", "srch-thumb");
        if (it.img) { var im = el("img"); im.src = it.img; im.alt = ""; im.loading = "lazy"; th.appendChild(im); }
        else th.appendChild(el("span", "srch-thumb-ico", "\u2192"));
        a.appendChild(th);
        var b = el("span", "srch-body");
        b.appendChild(el("strong", "srch-title", it.title));
        if (it.meta) b.appendChild(el("span", "srch-meta", it.meta));
        if (it.price) b.appendChild(el("span", "srch-price", it.price));
        else if (it.kind !== "Tour") b.appendChild(el("span", "srch-kind", it.kind === "Page" ? "See all tours on this page" : it.kind));
        a.appendChild(b);
        list.appendChild(a);
      });
      if (!res.length) {
        var m = el("div", "srch-none");
        m.appendChild(el("p", "", "No tours found for \u201c" + q + "\u201d. We arrange lots of trips that are not listed yet, so just ask us."));
        var w = el("a", "btn", "Ask us on WhatsApp");
        w.href = waLink(q); w.target = "_blank"; w.rel = "noopener";
        m.appendChild(w);
        list.appendChild(m);
      }
    }
    input.addEventListener("input", function () { clearTimeout(timer); timer = setTimeout(render, 120); });
    input.addEventListener("focus", function () { load(); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); var first = list.querySelector(".srch-item"); if (first) first.click(); }
    });
    return render;
  }

  function chipRow(input, render) {
    var row = el("div", "srch-chips");
    row.appendChild(el("span", "srch-chips-label", "Popular:"));
    CHIPS.forEach(function (c) {
      var b = el("button", "srch-chip", c); b.type = "button";
      b.addEventListener("click", function () { input.value = c; load().then(render); render(); });
      row.appendChild(b);
    });
    return row;
  }

  var ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  /* ---- Header button + pop-up search (every page) ---- */
  var nav = document.querySelector(".site-header .nav"), toggle = nav && nav.querySelector(".menu-toggle");
  var dlg;
  function openDlg(q) {
    if (!dlg) {
      dlg = el("div", "srch-dlg"); dlg.hidden = true;
      dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-label", "Search tours");
      var box = el("div", "srch-dlg-box");
      var top = el("div", "srch-bar");
      var ic = el("span", "srch-bar-ico"); ic.innerHTML = ICON;
      var inp = el("input", "srch-input"); inp.type = "search"; inp.placeholder = "Search tours, places, activities\u2026";
      inp.setAttribute("aria-label", "Search tours"); inp.autocomplete = "off"; inp.enterKeyHint = "search";
      var x = el("button", "srch-close", "\u2715"); x.type = "button"; x.setAttribute("aria-label", "Close search");
      top.appendChild(ic); top.appendChild(inp); top.appendChild(x);
      var list = el("div", "srch-results"); list.hidden = true; list.setAttribute("aria-live", "polite");
      var render = mount(inp, list, closeDlg);
      box.appendChild(top); box.appendChild(chipRow(inp, render)); box.appendChild(list);
      dlg.appendChild(box);
      document.body.appendChild(dlg);
      x.addEventListener("click", closeDlg);
      dlg.addEventListener("click", function (e) { if (e.target === dlg) closeDlg(); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !dlg.hidden) closeDlg(); });
      dlg._inp = inp; dlg._render = render;
    }
    dlg.hidden = false;
    document.documentElement.classList.add("srch-open");
    if (typeof q === "string") dlg._inp.value = q;
    dlg._render();
    dlg._inp.focus();
    load();
  }
  function closeDlg() { if (!dlg) return; dlg.hidden = true; document.documentElement.classList.remove("srch-open"); }
  window.BB_openSearch = openDlg;

  if (nav && toggle) {
    var sb = el("button", "srch-btn"); sb.type = "button";
    sb.setAttribute("aria-label", "Search tours");
    sb.innerHTML = ICON + '<span class="srch-btn-t">Search</span>';
    sb.addEventListener("click", function () { openDlg(); });
    /* Search button and menu button sit together (stacked on small phones). */
    var btns = el("div", "nav-btns");
    nav.insertBefore(btns, toggle);
    btns.appendChild(sb); btns.appendChild(toggle);
    /* Phones: a full-width "Search your tour here" box on the second header row. */
    var mb = el("button", "srch-mbox"); mb.type = "button";
    mb.setAttribute("aria-label", "Search your tour here");
    mb.innerHTML = ICON + '<span>Search your tour here</span>';
    mb.addEventListener("click", function () { openDlg(); });
    nav.appendChild(mb);
    /* Laptops/desktops: a "Search your tour here" box above "Namibia Live Cams" in the menu. */
    var cams = nav.querySelector(".menu-cams");
    if (cams) {
      var hb = el("button", "srch-hdrbox"); hb.type = "button";
      hb.setAttribute("aria-label", "Search your tour here");
      hb.innerHTML = '<span class="srch-hdrbox-t">Search your tour here</span>' + ICON;
      hb.addEventListener("click", function () { openDlg(); });
      cams.appendChild(hb);
    }
  }

  /* ---- Search box on the page itself (home page: <div data-tour-search>) ---- */
  document.querySelectorAll("[data-tour-search]").forEach(function (wrap) {
    var bar = el("div", "srch-bar srch-bar-inline");
    var ic = el("span", "srch-bar-ico"); ic.innerHTML = ICON;
    var inp = el("input", "srch-input"); inp.type = "search"; inp.placeholder = "e.g. Sandwich Harbour, seals, cruise";
    inp.setAttribute("aria-label", "Search tours"); inp.autocomplete = "off"; inp.enterKeyHint = "search";
    bar.appendChild(ic); bar.appendChild(inp);
    var list = el("div", "srch-results srch-results-inline"); list.hidden = true; list.setAttribute("aria-live", "polite");
    var render = mount(inp, list);
    wrap.appendChild(bar); wrap.appendChild(chipRow(inp, render)); wrap.appendChild(list);
  });

  /* ---- Search from the address bar: index.html?q=seals ---- */
  try {
    var qp = new URLSearchParams(location.search).get("q");
    if (qp) {
      var inline = document.querySelector("[data-tour-search] .srch-input");
      if (inline) { inline.value = qp; load().then(function () { inline.dispatchEvent(new Event("input")); }); }
      else openDlg(qp);
    }
  } catch (e) {}

  /* ---- Arriving from a search result: briefly highlight that tour ---- */
  function flash() {
    var id = location.hash.slice(1), t = id && document.getElementById(id);
    if (!t || !t.classList.contains("tour-card")) return;
    t.classList.remove("srch-hit"); void t.offsetWidth; t.classList.add("srch-hit");
    setTimeout(function () { t.classList.remove("srch-hit"); }, 2600);
  }
  setTimeout(flash, 80);
  window.addEventListener("hashchange", function () { closeDlg(); setTimeout(flash, 80); });
})();
