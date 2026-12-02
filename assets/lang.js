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
