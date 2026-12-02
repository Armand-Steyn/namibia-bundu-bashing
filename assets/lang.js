/* ---------- Language picker (Google Translate) ----------
   Adds "Language" to the menu. Picking a language translates the page with the free
   Google Translate website tool. The page itself stays written in English.
   - Every new visit starts in English (the choice lasts for this visit only).
   - Google's script only loads after a visitor picks another language.
   - Booking messages sent to us are built from English text in site.js, so they stay English. */
(function () {
  var KEY = "bb-lang";
  var LANGS = [
    ["en", "English", "gb"], ["de", "Deutsch", "de"], ["fr", "Français", "fr"], ["nl", "Nederlands", "nl"],
    ["it", "Italiano", "it"], ["es", "Español", "es"], ["pt", "Português", "pt"], ["pl", "Polski", "pl"], ["cs", "Čeština", "cz"], ["af", "Afrikaans", "za"],
    ["zh-CN", "中文", "cn"]
  ];
  var lang = "en";
  try { lang = sessionStorage.getItem(KEY) || "en"; } catch (e) {}

  function setCookie(v) {
    var host = location.hostname, exp = v ? "" : "; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    var val = "googtrans=" + (v || "") + exp + "; path=/";
    document.cookie = val;
    if (host && host.indexOf(".") !== -1) document.cookie = val + "; domain=" + host;
  }
  /* A new visit: forget any translation left over from before. */
  if (lang === "en") setCookie("");
  else setCookie("/en/" + lang);

  function choose(code) {
    try { if (code === "en") sessionStorage.removeItem(KEY); else sessionStorage.setItem(KEY, code); } catch (e) {}
    setCookie(code === "en" ? "" : "/en/" + code);
    location.reload();
  }

  /* Menu item */
  var menu = document.getElementById("menu");
  if (menu) {
    var cur = LANGS.filter(function (l) { return l[0] === lang; })[0] || LANGS[0];
    var li = document.createElement("li");
    li.className = "has-sub lang-item notranslate";
    li.setAttribute("translate", "no");
    li.innerHTML = '<button class="sub-toggle" type="button" aria-expanded="false" aria-controls="lang-sub" aria-label="Language">' +
      '<span class="tools-lbl"><img class="lang-flag" src="images/flags/' + cur[2] + '.svg" alt="" width="18" height="13"> <span class="lang-word">Language</span> <small class="tools-hint">(' + cur[1] + ')</small></span> <span aria-hidden="true">&#9662;</span></button>' +
      '<ul class="submenu lang-list" id="lang-sub">' + LANGS.map(function (l) {
        return '<li><button type="button" data-lang="' + l[0] + '"' + (l[0] === lang ? ' aria-current="true"' : "") + '><img class="lang-flag" src="images/flags/' + l[2] + '.svg" alt="" width="18" height="13">' + l[1] + "</button></li>";
      }).join("") + "</ul>";
    menu.appendChild(li);
    var btn = li.querySelector(".sub-toggle");
    function set(open) {
      li.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) menu.querySelectorAll(".has-sub.open").forEach(function (o) { if (o !== li) { o.classList.remove("open"); var t = o.querySelector(".sub-toggle"); if (t) t.setAttribute("aria-expanded", "false"); } });
    }
    btn.addEventListener("click", function (e) { e.stopPropagation(); set(!li.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!li.contains(e.target)) set(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") set(false); });
    li.querySelectorAll("[data-lang]").forEach(function (b) {
      b.addEventListener("click", function () { var c = b.getAttribute("data-lang"); if (c !== lang) choose(c); else set(false); });
    });
  }

  /* Desktop: a Language button in the header, stacked under the currency button. */
  var nav = document.querySelector(".site-header .nav");
  if (nav) {
    var curL = LANGS.filter(function (l) { return l[0] === lang; })[0] || LANGS[0];
    var lp = document.createElement("div");
    lp.className = "cur-pick lang-pick notranslate"; lp.setAttribute("translate", "no");
    lp.innerHTML = '<span class="cur-label" aria-hidden="true">Language</span>' +
      '<button type="button" class="cur-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Select language">' +
      '<img class="cur-flag" src="images/flags/' + curL[2] + '.svg" alt="" width="20" height="15"><b class="lang-long">' + curL[1] + '</b><b class="lang-short">' + curL[0].slice(0, 2).toUpperCase() + '</b><span class="cur-caret" aria-hidden="true"></span></button>' +
      '<ul class="cur-list" role="listbox" aria-label="Select language" hidden>' + LANGS.map(function (l) {
        return '<li role="option" tabindex="-1" data-lang="' + l[0] + '" aria-selected="' + (l[0] === lang) + '"><img class="cur-flag" src="images/flags/' + l[2] + '.svg" alt="" width="20" height="15"><b>' + l[1] + "</b></li>";
      }).join("") + "</ul>";
    var lb = lp.querySelector(".cur-btn"), ll = lp.querySelector(".cur-list");
    function lopen(on) { ll.hidden = !on; lb.setAttribute("aria-expanded", on ? "true" : "false"); }
    lb.addEventListener("click", function (e) { e.stopPropagation(); lopen(ll.hidden); });
    ll.addEventListener("click", function (e) { var it = e.target.closest("li"); if (!it) return; var c = it.getAttribute("data-lang"); lopen(false); if (c !== lang) choose(c); });
    document.addEventListener("click", function (e) { if (!lp.contains(e.target)) lopen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") lopen(false); });
    var cp = nav.querySelector(".cur-pick");
    var stack = document.createElement("div");
    stack.className = "pick-stack";
    if (cp) { cp.parentNode.insertBefore(stack, cp); stack.appendChild(cp); }
    else nav.insertBefore(stack, nav.querySelector(".wx-chip") || nav.querySelector(".menu-toggle"));
    stack.appendChild(lp);
  }

  /* Keep names, numbers and contact details as they are. */
  document.querySelectorAll(".brand-name, .copyright, .cur-pick, a[href^='tel:'], a[href^='mailto:'], .bb-price").forEach(function (el) {
    el.classList.add("notranslate"); el.setAttribute("translate", "no");
  });

  if (lang === "en") return;

  /* Ask visitors to write to us in English. */
  document.querySelectorAll("form.enquiry, form.feedback").forEach(function (f) {
    var p = document.createElement("p");
    p.className = "fx-note lang-note";
    p.textContent = "Please write your message in English if you can, so we can help you quickly.";
    var msg = f.querySelector("textarea");
    (msg ? msg.parentNode : f).insertBefore(p, msg ? msg.nextSibling : f.firstChild);
  });

  /* Load Google Translate; it reads the cookie and translates the page. */
  var box = document.createElement("div");
  box.id = "gt-el"; box.className = "gt-hidden";
  document.body.appendChild(box);
  window.googleTranslateElementInit = function () {
    try {
      new google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false,
        includedLanguages: LANGS.map(function (l) { return l[0]; }).join(",") }, "gt-el");
    } catch (e) {}
  };
  var s = document.createElement("script");
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
})();
