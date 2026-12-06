/* Schedule page. Needs JS/site.js loaded first.
   Data comes from data/schedule-YYYY.json (same format as before).
   A month can be linked directly, e.g. schedule.html#2026-11 */
(function () {
  "use strict";
  var NTF = window.NTF;
  var MAX_CHIPS = 2;

  var grid = document.getElementById("calendar-grid");
  var monthTitle = document.getElementById("month-title");
  var agendaTitle = document.getElementById("agenda-title");
  var agendaList = document.getElementById("agenda-list");
  var showMonthBtn = document.getElementById("show-month");

  var today = NTF.todayISO();
  var state = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1, selected: null, data: {} };

  function pad(n) { return String(n).padStart(2, "0"); }
  function iso(y, m, d) { return y + "-" + pad(m + 1) + "-" + pad(d); }
  function monthLabel() {
    return new Date(Date.UTC(state.year, state.month, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  }

  function readHash() {
    var m = /^#(\d{4})-(\d{2})$/.exec(location.hash);
    if (!m) return false;
    state.year = Number(m[1]);
    state.month = Math.min(11, Math.max(0, Number(m[2]) - 1));
    return true;
  }

  function load() {
    return NTF.loadYear(state.year).then(function (data) {
      state.data = data || {};
      render();
    });
  }

  function render() {
    renderCalendar();
    renderAgenda();
  }

  function renderCalendar() {
    monthTitle.textContent = monthLabel();
    var first = new Date(Date.UTC(state.year, state.month, 1)).getUTCDay();
    var days = new Date(Date.UTC(state.year, state.month + 1, 0)).getUTCDate();
    var html = "";
    for (var b = 0; b < first; b++) html += '<div class="day day--blank" aria-hidden="true"></div>';

    for (var d = 1; d <= days; d++) {
      var key = iso(state.year, state.month, d);
      var events = state.data[key] || [];
      var cls = "day";
      if (key === today) cls += " day--today";
      if (key < today) cls += " day--past";
      var label = NTF.formatDate(key, { weekday: "long", day: "numeric", month: "long" }) +
        (events.length ? ", " + events.length + (events.length === 1 ? " event" : " events") : ", no events");
/*
      var chips = events.slice(0, MAX_CHIPS).map(function (ev) {
        var cancelled = (ev.status || "").toLowerCase() === "cancelled";
        return '<span class="chip chip--' + NTF.who(ev.artist) + (cancelled ? " chip--cancelled" : "") + '">' + NTF.esc(ev.description) + '</span>';
      }).join("");
      */

      var chips = events.slice(0, MAX_CHIPS).map(function (ev) {
      var cancelled = (ev.status || "").toLowerCase() === "cancelled";
      var artists = NTF.who(ev.artist);
      if (!Array.isArray(artists)) artists = [artists];

      return artists.map(function (artist) {
        return '<span class="chip chip--' + artist +
          (cancelled ? " chip--cancelled" : "") +
          '">' + NTF.esc(ev.description) + '</span>';
      }).join("");
    }).join("");

      if (events.length > MAX_CHIPS) chips += '<span class="more">+' + (events.length - MAX_CHIPS) + ' more</span>';
      /*
      var dots = events.length ? '<span class="dots">' + events.map(function (ev) {
        return '<span class="dot dot--' + NTF.who(ev.artist) + '"></span>';
      }).join("") + '</span>' : "";*/

      var dots = events.length ? '<span class="dots">' +
        events.flatMap(function (ev) {
          var artists = NTF.who(ev.artist);
          if (!Array.isArray(artists)) artists = [artists];

          return artists.map(function (artist) {
            return '<span class="dot dot--' + artist + '"></span>';
          });
        }).join("") +
        '</span>' : "";

      html += '<button type="button" class="' + cls + '" data-date="' + key + '" aria-pressed="' + (state.selected === key) + '" aria-label="' + label + '">' +
        '<span class="day__num" aria-hidden="true">' + d + '</span>' + chips + dots + '</button>';
    }
    grid.innerHTML = html;
  }

  function dayBlock(date, events) {
    var rel = "";
    var diff = NTF.daysBetween(today, date);
    if (diff === 0) rel = "Today";
    else if (diff === 1) rel = "Tomorrow";
    else if (diff > 1 && diff < 31) rel = "In " + diff + " days";
    return '<article class="agenda-day"><h3>' + NTF.formatDate(date, { weekday: "short", day: "numeric", month: "long" }) +
      (rel ? '<small>' + rel + '</small>' : "") + '</h3>' +
      events.map(function (ev) { return NTF.eventHTML(ev); }).join("") + '</article>';
  }

  function renderAgenda() {
    if (state.selected) {
      agendaTitle.textContent = NTF.formatDate(state.selected, { weekday: "long", day: "numeric", month: "long" });
      showMonthBtn.hidden = false;
      var evs = state.data[state.selected] || [];
      agendaList.innerHTML = evs.length ? dayBlock(state.selected, evs)
        : '<p class="agenda-empty">Nothing is scheduled for this day.</p>';
      return;
    }
    showMonthBtn.hidden = true;
    agendaTitle.textContent = "All events in " + monthLabel();
    var prefix = state.year + "-" + pad(state.month + 1);
    var dates = Object.keys(state.data).filter(function (k) { return k.indexOf(prefix) === 0; }).sort();
    agendaList.innerHTML = dates.length
      ? dates.map(function (k) { return dayBlock(k, state.data[k]); }).join("")
      : '<p class="agenda-empty">No events have been added for this month yet.</p>';
  }

  function goMonth(delta) {
    var m = state.month + delta;
    var y = state.year + Math.floor(m / 12);
    m = ((m % 12) + 12) % 12;
    var yearChanged = y !== state.year;
    state.year = y; state.month = m; state.selected = null;
    history.replaceState(null, "", "#" + y + "-" + pad(m + 1));
    if (yearChanged) load(); else render();
  }

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-date]");
    if (!btn) return;
    var date = btn.getAttribute("data-date");
    state.selected = state.selected === date ? null : date;
    render();
    if (window.matchMedia("(max-width: 960px)").matches) {
      document.getElementById("agenda-title").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
  document.getElementById("prev-month").addEventListener("click", function () { goMonth(-1); });
  document.getElementById("next-month").addEventListener("click", function () { goMonth(1); });
  document.getElementById("go-today").addEventListener("click", function () {
    var y = Number(today.slice(0, 4)), m = Number(today.slice(5, 7)) - 1;
    goMonth((y - state.year) * 12 + (m - state.month));
    state.selected = today;
    render();
  });
  showMonthBtn.addEventListener("click", function () { state.selected = null; render(); });
  window.addEventListener("hashchange", function () { if (readHash()) { state.selected = null; load(); } });

  readHash();
  load();
})();
