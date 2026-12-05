/* ---------- Accreditations and verified badges ----------
   Only list accreditations the company actually holds.
   The section stays hidden while this list is empty.

   To add one, copy this example inside the [ ] brackets:
     { name: "Namibia Tourism Board", detail: "Registered tour operator, no. 0000",
       logo: "images/badges/ntb.png", link: "https://www.namibiatourism.com.na/" },
   logo and link are optional. Put logo files in images/badges/. */
window.BB_BADGES = [
  { name: "Namibia Tourism Board", detail: "Registered Tour & Safari Operator · Reg. No. TSO01203 (since 15 July 2020)",
    logo: "images/badges/ntb.jpg", link: "https://www.namibiatourism.com.na/" },
  { name: "EHRA Elephant Training", detail: "Jannie Steyn completed EHRA Tour Guide Elephant Training (PEACE Project), June 2019",
    logo: "images/badges/ehra.png", link: "https://www.ehranamibia.org/" },
  { name: "First Aid Class A", detail: "Jannie Steyn is First Aid Class A certified (EMTSS), valid to June 2027",
    logo: "images/badges/emtss.jpg", link: "https://www.emtss.com/" },
  { name: "Highly rated on Viator", detail: "Guests have given Jannie's guiding 5-star reviews on Viator, a Tripadvisor company (for freelance tours he guided for other operators)",
    logo: "images/reviews/viator-logo.jpg", link: "index.html#reviews" }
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
      return "<li>" + (b.link ? '<a href="' + esc(b.link) + '"' + (/^https?:/.test(b.link) ? ' target="_blank" rel="noopener"' : "") + '>' + inner + "</a>" : "<div>" + inner + "</div>") + "</li>";
    }).join("");
    sec.hidden = false;
  });
})();
