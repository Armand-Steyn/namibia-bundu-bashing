/* ---------- Currency selector ----------
   Shows prices in the visitor's chosen currency.
   Namibian Dollar (N$) prices in the HTML stay the master prices.
   Foreign prices = N$ price x today's exchange rate (open.er-api.com) x 1.07 (7% margin).
   South African rand (ZAR) is pegged 1:1 to N$, so ZAR shows the same amount with no margin.
   To change the margin, edit MARKUP below. */
(function () {
  var MARKUP = 1.07;
  var KEY = "bb-currency", RKEY = "bb-rates";
  var LIST = [
    ["NAD", "N$ Namibian dollar"], ["ZAR", "R South African rand"], ["USD", "US$ US dollar"],
    ["EUR", "€ Euro"], ["GBP", "£ British pound"], ["CHF", "CHF Swiss franc"],
    ["AUD", "A$ Australian dollar"], ["CAD", "C$ Canadian dollar"], ["CNY", "¥ Chinese yuan"], ["JPY", "¥ Japanese yen"]
  ];
  var NOTE = "Payments in foreign currency must be confirmed and will be charged at the exchange rate on the day of payment, plus any additional exchange fees.";
  window.BB_FX_NOTE = NOTE;
  var rates = null, cur = "NAD";
  /* Every new visit starts in N$. A currency picked during the visit carries over between pages (sessionStorage). */
  try { localStorage.removeItem(KEY); cur = sessionStorage.getItem(KEY) || "NAD"; } catch (e) {}

  function fmt(v, c) {
    try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(v); }
    catch (e) { return c + " " + Math.round(v).toLocaleString("en-GB"); }
  }
  function nadFmt(v) { return "N$" + v.toLocaleString("en-GB"); }
  window.BB_FX_LINE = function () {
    if (cur === "NAD" || cur === "ZAR" || !rates) return "";
    return "\n\nPrices viewed in " + cur + " on the website (approximate).\nNote: " + NOTE;
  };

  /* Wrap every "N$1,234" in the page so it can be switched. */
  var RX = /N\$\s?(\d[\d,]*)/g;
  function wrap(root) {
    if (!root || root.nodeType !== 1 || root.closest("script,style,select,textarea,.fx,.cur-pick")) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || p.closest("script,style,select,option,textarea,.fx,.bb-price,.cur-pick,.fx-note")) return NodeFilter.FILTER_REJECT;
        RX.lastIndex = 0; return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) {
      var s = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      RX.lastIndex = 0;
      while ((m = RX.exec(s))) {
        if (m.index > last) frag.appendChild(document.createTextNode(s.slice(last, m.index)));
        var sp = document.createElement("span");
        sp.className = "bb-price"; sp.setAttribute("data-nad", m[1].replace(/,/g, "")); sp.textContent = m[0];
        frag.appendChild(sp); last = m.index + m[0].length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  }

  var BLOCKS = ".price-card, .offer-prices, .tour-price";
  function apply() {
    var zar = cur === "ZAR";
    var foreign = !zar && cur !== "NAD" && rates && rates[cur];
    document.querySelectorAll(".bb-price").forEach(function (sp) {
      var nad = +sp.getAttribute("data-nad");
      sp.textContent = zar ? "R" + nad.toLocaleString("en-GB") : foreign ? "≈ " + fmt(nad * rates[cur] * MARKUP, cur) : nadFmt(nad);
      sp.title = foreign ? "N$" + nad.toLocaleString("en-GB") + " (Namibian dollars)" : "";
      var nx = sp.nextSibling;
      if (nx && nx.nodeType === 1 && nx.tagName === "SMALL" && /^\.\d\d$/.test(nx.textContent.trim())) nx.hidden = !!foreign;
    });
    document.querySelectorAll(".fx-note.auto").forEach(function (n) { n.remove(); });
    if (foreign) {
      var seen = [];
      document.querySelectorAll(".bb-price").forEach(function (sp) {
        var b = sp.closest(BLOCKS);
        if (!b || seen.indexOf(b) !== -1) return; seen.push(b);
        var p = document.createElement("p");
        p.className = "fx-note auto" + (b.classList.contains("price-card") ? " fx-dark" : "");
        p.textContent = "Prices in " + cur + " are approximate (N$ prices apply). " + NOTE;
        if (b.classList.contains("price-card")) b.appendChild(p); else b.insertAdjacentElement("afterend", p);
      });
    }
    var shown = zar ? "ZAR" : foreign ? cur : "NAD";
    document.querySelectorAll(".cur-pick:not(.lang-pick)").forEach(function (p) {
      p.querySelector(".cur-btn").innerHTML = flag(shown) + "<b>" + shown + '</b><span class="cur-caret" aria-hidden="true"></span>';
      p.querySelectorAll("li").forEach(function (li) { li.setAttribute("aria-selected", li.getAttribute("data-c") === shown ? "true" : "false"); });
    });
  }

  /* The selector, placed in the header next to the weather chip. */
  var FLAG = { NAD: "na", ZAR: "za", USD: "us", EUR: "eu", GBP: "gb", CHF: "ch", AUD: "au", CAD: "ca", CNY: "cn", JPY: "jp" };
  function flag(c) { return '<img class="cur-flag" src="images/flags/' + FLAG[c] + '.svg" alt="" width="20" height="15">'; }
  function choose(c) {
    cur = c;
    try { sessionStorage.setItem(KEY, cur); } catch (e) {}
    if (cur !== "NAD" && cur !== "ZAR" && !rates) { load(true); return; }
    apply();
  }
  function addPicker() {
    var nav = document.querySelector(".site-header .nav");
    if (!nav || nav.querySelector(".cur-pick")) return;
    var box = document.createElement("div");
    box.className = "cur-pick";
    box.innerHTML = '<span class="cur-label" aria-hidden="true">Currency</span>' +
      '<button type="button" class="cur-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Select currency"></button>' +
      '<ul class="cur-list" role="listbox" aria-label="Select currency" hidden>' +
      LIST.map(function (c) { return '<li role="option" tabindex="-1" data-c="' + c[0] + '">' + flag(c[0]) + '<b>' + c[0] + '</b><span>' + c[1].replace(/^\S+\s/, "") + "</span></li>"; }).join("") + "</ul>";
    var btn = box.querySelector(".cur-btn"), list = box.querySelector(".cur-list");
    function open(on) { list.hidden = !on; btn.setAttribute("aria-expanded", on ? "true" : "false"); if (on) { var s = list.querySelector('[aria-selected="true"]') || list.firstChild; s.focus(); } }
    btn.addEventListener("click", function (e) { e.stopPropagation(); open(list.hidden); });
    list.addEventListener("click", function (e) { var li = e.target.closest("li"); if (!li) return; choose(li.getAttribute("data-c")); open(false); btn.focus(); });
    list.addEventListener("keydown", function (e) {
      var li = document.activeElement;
      if (e.key === "ArrowDown" && li.nextSibling) { e.preventDefault(); li.nextSibling.focus(); }
      else if (e.key === "ArrowUp" && li.previousSibling) { e.preventDefault(); li.previousSibling.focus(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); li.click(); }
      else if (e.key === "Escape" || e.key === "Tab") { open(false); btn.focus(); }
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) open(false); });
    var anchor = nav.querySelector(".wx-chip") || nav.querySelector(".menu-toggle");
    nav.insertBefore(box, anchor);
  }

  function load(force) {
    var cached = null;
    try { cached = JSON.parse(localStorage.getItem(RKEY) || "null"); } catch (e) {}
    if (cached && cached.rates && Date.now() - cached.t < 6 * 3600e3 && !force) { rates = cached.rates; apply(); return; }
    if (cached && cached.rates) { rates = cached.rates; apply(); }
    fetch("https://open.er-api.com/v6/latest/NAD").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) {
        if (d.result !== "success") throw new Error("rates");
        rates = d.rates;
        try { localStorage.setItem(RKEY, JSON.stringify({ t: Date.now(), rates: rates })); } catch (e) {}
        apply();
      })
      .catch(function () { if (!rates) { apply(); } });
  }

  /* Add the note to every WhatsApp message sent while a foreign currency is chosen. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    var orig = a.getAttribute("data-wa") || a.getAttribute("href");
    a.setAttribute("data-wa", orig);
    var line = window.BB_FX_LINE();
    if (!line) { a.setAttribute("href", orig); return; }
    a.setAttribute("href", orig + (orig.indexOf("?text=") === -1 ? "?text=" : "") + encodeURIComponent(line));
  }, true);

  /* Note under every booking form's send buttons. */
  document.querySelectorAll("form.enquiry .btn-row").forEach(function (row) {
    var p = document.createElement("p");
    p.className = "fx-note form-note";
    p.textContent = "All prices are in Namibian dollars (N$). " + NOTE;
    row.insertAdjacentElement("afterend", p);
  });

  addPicker();
  wrap(document.body);
  if (cur !== "NAD" && cur !== "ZAR") load(); else { apply(); }
  /* The festive popup and other late content. */
  new MutationObserver(function (list) {
    var hit = false;
    list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && !n.classList.contains("fx-note") && !n.classList.contains("bb-price")) { wrap(n); hit = true; } }); });
    if (hit && document.querySelector(".bb-price:not([data-done])")) {
      document.querySelectorAll(".bb-price").forEach(function (s) { s.setAttribute("data-done", "1"); });
      apply();
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
