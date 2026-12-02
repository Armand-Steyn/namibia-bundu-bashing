/* Weather (Open-Meteo, free, no key) and currency converter (open.er-api.com, free, no key). */
(function () {
  var WMO = {
    0: ["sun", "Clear sky"], 1: ["partsun", "Mostly clear"], 2: ["partsun", "Partly cloudy"], 3: ["cloud", "Overcast"],
    45: ["fog", "Fog"], 48: ["fog", "Fog"],
    51: ["drizzle", "Light drizzle"], 53: ["drizzle", "Drizzle"], 55: ["drizzle", "Heavy drizzle"],
    56: ["rain", "Freezing drizzle"], 57: ["rain", "Freezing drizzle"],
    61: ["rain", "Light rain"], 63: ["rain", "Rain"], 65: ["rain", "Heavy rain"],
    66: ["rain", "Freezing rain"], 67: ["rain", "Freezing rain"],
    71: ["snow", "Light snow"], 73: ["snow", "Snow"], 75: ["snow", "Heavy snow"], 77: ["snow", "Snow grains"],
    80: ["drizzle", "Rain showers"], 81: ["rain", "Rain showers"], 82: ["storm", "Heavy showers"],
    85: ["snow", "Snow showers"], 86: ["snow", "Snow showers"],
    95: ["storm", "Thunderstorm"], 96: ["storm", "Thunderstorm, hail"], 99: ["storm", "Thunderstorm, hail"]
  };
  function wmo(c) { var w = WMO[c] || ["thermo", "Weather"]; return ['<i class="ico ico-' + w[0] + '" aria-hidden="true"></i>', w[1]]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function getJSON(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }

  function forecast(lat, lon) {
    return getJSON("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
      "&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,is_day" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4");
  }

  /* Header chip: current weather in Swakopmund on every page */
  var chip = document.querySelector(".wx-chip");
  if (chip) {
    forecast(-22.6784, 14.5266).then(function (d) {
      var w = wmo(d.current.weather_code);
      chip.querySelector(".wx-chip-ico").innerHTML = w[0];
      chip.querySelector(".wx-chip-t").textContent = Math.round(d.current.temperature_2m) + "°C";
      chip.title = w[1] + " in Swakopmund";
      chip.hidden = false;
    }).catch(function () {});
  }

  /* Weather card */
  var card = document.querySelector(".weather-card");
  if (card) {
    var now = card.querySelector(".wx-now"), days = card.querySelector(".wx-days");
    var form = card.querySelector(".wx-search"), input = card.querySelector("#wx-q"), list = card.querySelector("#wx-results");
    var dayFmt;
    try { dayFmt = new Intl.DateTimeFormat("en-GB", { weekday: "short" }); } catch (e) { dayFmt = null; }

    function show(lat, lon, name) {
      now.innerHTML = '<p class="wx-loading">Loading weather for ' + esc(name) + "…</p>";
      days.innerHTML = "";
      forecast(lat, lon).then(function (d) {
        var c = d.current, w = wmo(c.weather_code);
        now.innerHTML =
          '<div class="wx-main"><span class="wx-ico" aria-hidden="true">' + w[0] + "</span>" +
          '<div><p class="wx-place">' + esc(name) + "</p>" +
          '<p class="wx-temp">' + Math.round(c.temperature_2m) + "°C</p>" +
          '<p class="wx-desc">' + w[1] + "</p></div></div>" +
          '<ul class="wx-facts"><li>Feels like <strong>' + Math.round(c.apparent_temperature) + "°C</strong></li>" +
          "<li>Wind <strong>" + Math.round(c.wind_speed_10m) + " km/h</strong></li>" +
          "<li>Humidity <strong>" + Math.round(c.relative_humidity_2m) + "%</strong></li></ul>";
        var h = "";
        for (var i = 0; i < d.daily.time.length; i++) {
          var dw = wmo(d.daily.weather_code[i]);
          var label = i === 0 ? "Today" : (dayFmt ? dayFmt.format(new Date(d.daily.time[i] + "T12:00:00")) : d.daily.time[i]);
          h += '<div class="wx-day"><span>' + label + '</span><span class="wx-day-ico" aria-hidden="true">' + dw[0] +
            '</span><span title="' + dw[1] + '"><strong>' + Math.round(d.daily.temperature_2m_max[i]) + "°</strong> " +
            Math.round(d.daily.temperature_2m_min[i]) + "°</span></div>";
        }
        days.innerHTML = h;
      }).catch(function () {
        now.innerHTML = '<p class="wx-loading">Sorry, the weather could not be loaded right now. Please try again later.</p>';
      });
    }

    function hideList() { list.hidden = true; list.innerHTML = ""; }
    function search(q) {
      if (!q.trim()) return;
      list.hidden = false;
      list.innerHTML = '<li class="wx-hint">Searching…</li>';
      getJSON("https://geocoding-api.open-meteo.com/v1/search?count=6&language=en&format=json&name=" + encodeURIComponent(q.trim()))
        .then(function (r) {
          var res = (r.results || []).slice().sort(function (a, b) { return (b.country_code === "NA") - (a.country_code === "NA"); });
          if (!res.length) { list.innerHTML = '<li class="wx-hint">No places found. Try another spelling.</li>'; return; }
          list.innerHTML = res.map(function (p, i) {
            var sub = [p.admin1, p.country].filter(Boolean).join(", ");
            return '<li role="option"><button type="button" data-i="' + i + '"><strong>' + esc(p.name) + "</strong> <span>" + esc(sub) + "</span></button></li>";
          }).join("");
          list.querySelectorAll("button").forEach(function (b) {
            b.addEventListener("click", function () {
              var p = res[+b.getAttribute("data-i")];
              show(p.latitude, p.longitude, p.name + (p.country_code && p.country_code !== "NA" ? ", " + p.country : ""));
              hideList(); input.value = "";
            });
          });
        })
        .catch(function () { list.innerHTML = '<li class="wx-hint">Search is not available right now.</li>'; });
    }
    form.addEventListener("submit", function (e) { e.preventDefault(); search(input.value); });
    document.addEventListener("click", function (e) { if (!form.contains(e.target)) hideList(); });
    input.addEventListener("keydown", function (e) { if (e.key === "Escape") hideList(); });
    card.querySelectorAll(".wx-quick button").forEach(function (b) {
      b.addEventListener("click", function () {
        card.querySelectorAll(".wx-quick button").forEach(function (x) { x.classList.toggle("on", x === b); });
        show(b.getAttribute("data-lat"), b.getAttribute("data-lon"), b.getAttribute("data-name"));
      });
    });
    var first = card.querySelector(".wx-quick button");
    first.classList.add("on");
    show(first.getAttribute("data-lat"), first.getAttribute("data-lon"), first.getAttribute("data-name"));
  }

  /* Tide times for Walvis Bay (Open-Meteo Marine, free, no key) */
  var tide = document.querySelector(".tide-card .tide-list");
  if (tide) {
    getJSON("https://marine-api.open-meteo.com/v1/marine?latitude=-22.95&longitude=14.47&hourly=sea_level_height_msl&timezone=auto&forecast_days=3")
      .then(function (d) {
        var t = d.hourly.time, h = d.hourly.sea_level_height_msl, ev = [];
        for (var i = 1; i < h.length - 1; i++) {
          if (h[i] == null || h[i - 1] == null || h[i + 1] == null) continue;
          var hi = h[i] >= h[i - 1] && h[i] > h[i + 1], lo = h[i] <= h[i - 1] && h[i] < h[i + 1];
          if (!hi && !lo) continue;
          /* fit a curve through 3 hours to find the minute of the turn */
          var den = h[i - 1] - 2 * h[i] + h[i + 1], off = den ? 0.5 * (h[i - 1] - h[i + 1]) / den : 0;
          var when = new Date(t[i] + ":00"); when.setMinutes(when.getMinutes() + Math.round(off * 60));
          ev.push({ hi: hi, when: when, m: h[i] - 0.25 * (h[i - 1] - h[i + 1]) * off });
        }
        var now = new Date(), next = ev.filter(function (e) { return e.when > new Date(now.getTime() - 3 * 3600e3); }).slice(0, 4);
        if (!next.length) throw new Error("none");
        var day = function (x) { var a = new Date(x); a.setHours(0, 0, 0, 0); var b = new Date(); b.setHours(0, 0, 0, 0);
          var n = Math.round((a - b) / 864e5); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : x.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }); };
        var two = function (n) { return (n < 10 ? "0" : "") + n; };
        tide.innerHTML = '<ul class="tide-rows">' + next.map(function (e) {
          return '<li class="' + (e.hi ? "tide-hi" : "tide-lo") + '"><span class="tide-day">' + day(e.when) + "</span>" +
            '<span class="tide-time">' + two(e.when.getHours()) + ":" + two(e.when.getMinutes()) + "</span>" +
            '<span class="tide-kind">' + (e.hi ? "&#9650; High tide" : "&#9660; Low tide") + "</span>" +
            '<span class="tide-m">' + (e.m >= 0 ? "+" : "") + e.m.toFixed(2) + " m</span></li>";
        }).join("") + "</ul>";
      })
      .catch(function () {
        tide.innerHTML = '<p class="wx-loading">Tide times could not be loaded here right now. Please use the full tide tables below.</p>';
      });
  }

  /* Currency converter */
  var fx = document.querySelector(".fx-card");
  if (fx) {
    var amt = fx.querySelector("#fx-amount"), from = fx.querySelector("#fx-from"), to = fx.querySelector("#fx-to");
    var out = fx.querySelector(".fx-result"), rates = null, updated = "";
    function money(v, cur) {
      try { return new Intl.NumberFormat("en-GB", { style: "currency", currency: cur, maximumFractionDigits: 2 }).format(v); }
      catch (e) { return cur + " " + v.toFixed(2); }
    }
    function calc() {
      if (!rates) return;
      var a = parseFloat(amt.value), f = from.value, t = to.value;
      if (!(a >= 0) || !rates[f] || !rates[t]) { out.innerHTML = '<p class="wx-loading">Enter an amount.</p>'; return; }
      var rate = rates[t] / rates[f];
      out.innerHTML =
        '<p class="fx-from-line">' + money(a, f) + " =</p>" +
        '<p class="fx-big">≈ ' + money(a * rate, t) + "</p>" +
        '<p class="fx-rate">1 ' + f + " ≈ " + rate.toFixed(rate < 0.1 ? 4 : 3) + " " + t + (updated ? " · rates from " + esc(updated) : "") + "</p>";
    }
    getJSON("https://open.er-api.com/v6/latest/NAD").then(function (d) {
      if (d.result !== "success") throw new Error("rates");
      rates = d.rates; rates.NAD = 1;
      try { updated = new Date(d.time_last_update_unix * 1000).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) {}
      calc();
    }).catch(function () {
      out.innerHTML = '<p class="wx-loading">Sorry, exchange rates could not be loaded right now. Please try again later.</p>';
    });
    [amt, from, to].forEach(function (el) { el.addEventListener("input", calc); el.addEventListener("change", calc); });
    fx.querySelector(".fx-swap").addEventListener("click", function () { var v = from.value; from.value = to.value; to.value = v; calc(); });
  }
})();
