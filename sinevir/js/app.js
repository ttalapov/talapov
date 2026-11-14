/* Page logic: reads the controls, draws the map, fills the list of visible stars. */
(function () {
  "use strict";

  var SITE = { lat: 48.617, lon: 23.683 };
  var VIEW = { cx: 340, cy: 340, r: 300 };
  var NS = "http://www.w3.org/2000/svg";
  var MONTHS = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
  var DEFAULTS = { date: "2027-04-15", minutes: 240 };
  var EVENING_START_MIN = 18 * 60;

  var svg = document.getElementById("sky");
  var dateInput = document.getElementById("date");
  var timeInput = document.getElementById("time");
  var momentOut = document.getElementById("moment");
  var visibleList = document.getElementById("visible");
  var lstOut = document.getElementById("lst");
  var playBtn = document.getElementById("play");
  var resetBtn = document.getElementById("reset");
  var showLines = document.getElementById("show-lines");
  var showCons = document.getElementById("show-cons");
  var showStars = document.getElementById("show-stars");

  var stars = window.SkyData.STARS;
  var figures = window.SkyData.FIGURES;
  var math = window.SkyMath;

  var homeOf = {};
  figures.forEach(function (fig) {
    fig.slice(1).forEach(function (pair) {
      pair.forEach(function (id) { if (!homeOf[id]) homeOf[id] = fig[0]; });
    });
  });

  function node(name, attrs, text) {
    var el = document.createElementNS(NS, name);
    for (var key in attrs) el.setAttribute(key, attrs[key]);
    if (text) el.textContent = text;
    svg.appendChild(el);
    return el;
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  /* Wall-clock moment in Kyiv, stored as a UTC-shaped timestamp. */
  function wallClock() {
    var parts = (dateInput.value || DEFAULTS.date).split("-").map(Number);
    var minutes = EVENING_START_MIN + Number(timeInput.value);
    return Date.UTC(parts[0], parts[1] - 1, parts[2], 0, minutes);
  }

  function toXY(pos) {
    var radius = VIEW.r * (90 - pos.alt) / 90;
    var az = pos.az * Math.PI / 180;
    return { x: VIEW.cx - radius * Math.sin(az), y: VIEW.cy - radius * Math.cos(az) };
  }

  function drawFrame() {
    node("circle", { cx: VIEW.cx, cy: VIEW.cy, r: VIEW.r, "class": "sky-disk" });
    [30, 60].forEach(function (alt) {
      var radius = VIEW.r * (90 - alt) / 90;
      node("circle", { cx: VIEW.cx, cy: VIEW.cy, r: radius, "class": "sky-ring" });
      node("text", { x: VIEW.cx + 6, y: VIEW.cy + radius - 6, "class": "sky-alt" }, alt + "°");
    });
    node("path", { d: "M" + (VIEW.cx - 6) + " " + VIEW.cy + "h12M" + VIEW.cx + " " + (VIEW.cy - 6) + "v12", "class": "sky-zenith" });
    [["Пн", VIEW.cx, VIEW.cy - VIEW.r - 12, "middle"], ["Пд", VIEW.cx, VIEW.cy + VIEW.r + 28, "middle"],
     ["Сх", VIEW.cx - VIEW.r - 8, VIEW.cy + 6, "end"], ["Зх", VIEW.cx + VIEW.r + 8, VIEW.cy + 6, "start"]].forEach(function (c) {
      node("text", { x: c[1], y: c[2], "text-anchor": c[3], "class": "sky-card" }, c[0]);
    });
  }

  function render() {
    var wall = wallClock();
    var utc = math.kyivToUtc(wall);
    var lst = math.siderealTime(utc, SITE.lon);
    var shown = new Date(wall);

    momentOut.textContent = shown.getUTCDate() + " " + MONTHS[shown.getUTCMonth()] + " " + shown.getUTCFullYear() +
      ", " + pad(shown.getUTCHours()) + ":" + pad(shown.getUTCMinutes());

    var place = {};
    stars.forEach(function (s) {
      var pos = math.horizontal(s[1], s[2], lst, SITE.lat);
      var xy = toXY(pos);
      place[s[0]] = { x: xy.x, y: xy.y, alt: pos.alt, az: pos.az, mag: s[3], name: s[4] };
    });

    while (svg.firstChild) svg.removeChild(svg.firstChild);
    drawFrame();

    figures.forEach(function (fig) {
      var sumX = 0, sumY = 0, count = 0, seen = {};
      fig.slice(1).forEach(function (pair) {
        var a = place[pair[0]], b = place[pair[1]];
        if (a.alt <= 0 || b.alt <= 0) return;
        if (showLines.checked) node("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, "class": "sky-line" });
        pair.forEach(function (id) {
          if (seen[id]) return;
          seen[id] = true; sumX += place[id].x; sumY += place[id].y; count++;
        });
      });
      if (count > 1 && showCons.checked) {
        node("text", { x: sumX / count, y: sumY / count + 20, "class": "sky-con" }, fig[0]);
      }
    });

    stars.forEach(function (s) {
      var p = place[s[0]];
      if (p.alt <= 0) return;
      node("circle", { cx: p.x, cy: p.y, r: Math.max(1.1, 4.6 - 1.0 * p.mag), "class": "sky-star" });
      if (p.name && showStars.checked) node("text", { x: p.x + 8, y: p.y - 6, "class": "sky-name" }, p.name);
    });

    var bright = stars.filter(function (s) { return s[4] && s[0] !== "ple" && place[s[0]].alt > 0 && s[3] <= 2.1; })
      .sort(function (a, b) { return a[3] - b[3]; })
      .slice(0, 9);

    visibleList.textContent = "";
    bright.forEach(function (s) {
      var p = place[s[0]];
      var li = document.createElement("li");
      if (p.alt < 15) li.className = "low";
      var name = document.createElement("span");
      name.className = "name";
      name.textContent = s[4];
      var con = document.createElement("span");
      con.className = "con";
      con.textContent = (homeOf[s[0]] || "Гідра") + (p.alt < 15 ? " · за горами" : "");
      name.appendChild(con);
      var dir = document.createElement("span");
      dir.className = "dir";
      dir.textContent = math.compass(p.az);
      var alt = document.createElement("span");
      alt.className = "alt";
      alt.textContent = Math.round(p.alt) + "°";
      li.appendChild(name); li.appendChild(dir); li.appendChild(alt);
      visibleList.appendChild(li);
    });

    var lstH = Math.floor(lst), lstM = Math.floor((lst - lstH) * 60);
    lstOut.textContent = "Число праворуч показує висоту над горизонтом. Зоряний час " + pad(lstH) + ":" + pad(lstM) +
      ", київський час UTC+" + math.kyivOffset(utc) + ".";
  }

  var timer = null;

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    playBtn.textContent = "Запустити обертання";
    playBtn.setAttribute("aria-pressed", "false");
  }

  function play() {
    playBtn.textContent = "Зупинити";
    playBtn.setAttribute("aria-pressed", "true");
    timer = setInterval(function () {
      var next = Number(timeInput.value) + 5;
      if (next > Number(timeInput.max)) next = 0;
      timeInput.value = next;
      render();
    }, 120);
  }

  playBtn.addEventListener("click", function () { if (timer) stop(); else play(); });
  resetBtn.addEventListener("click", function () {
    stop();
    dateInput.value = DEFAULTS.date;
    timeInput.value = DEFAULTS.minutes;
    render();
  });
  document.getElementById("controls").addEventListener("submit", function (e) { e.preventDefault(); });
  [dateInput, timeInput, showLines, showCons, showStars].forEach(function (el) {
    el.addEventListener("input", render);
    el.addEventListener("change", render);
  });

  render();
})();
