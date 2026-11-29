/* ---------- Accreditations and verified badges ----------
   Only list accreditations the company actually holds.
   The section stays hidden while this list is empty.

   To add one, copy this example inside the [ ] brackets:
     { name: "Namibia Tourism Board", detail: "Registered tour operator, no. 0000",
       logo: "images/badges/ntb.png", link: "https://www.namibiatourism.com.na/" },
   logo and link are optional. Put logo files in images/badges/. */
window.BB_BADGES = [
];

(function () {
  var list = window.BB_BADGES || [];
  var esc = function (s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  document.querySelectorAll(".badges").forEach(function (sec) {
    if (!list.length) return;
    var grid = sec.querySelector(".badge-list");
    grid.innerHTML = list.map(function (b) {
      var inner = (b.logo ? '<img src="' + esc(b.logo) + '" alt="" loading="lazy">' : '<span class="badge-seal" aria-hidden="true">&#10004;</span>') +
        '<span class="badge-text"><strong>' + esc(b.name) + "</strong>" + (b.detail ? "<small>" + esc(b.detail) + "</small>" : "") + "</span>";
      return "<li>" + (b.link ? '<a href="' + esc(b.link) + '" target="_blank" rel="noopener">' + inner + "</a>" : "<div>" + inner + "</div>") + "</li>";
    }).join("");
    sec.hidden = false;
  });
})();
