/* =========================================================
   NAMTANFILM fansite — shared script
   Every page includes this once:
     <div id="site-header"></div> ... <div id="site-footer"></div>
     <script src="JS/site.js"></script>
   Edit the SITE_MAP below to change the menu on every page.
   ========================================================= */
(function () {
  "use strict";

  // Dates in the schedule files are Bangkok dates, so "today" is worked out in Bangkok time.
  var SITE_TZ = "Asia/Bangkok";

  // Links shown in the top bar on wide screens.
  var PRIMARY = [
    { label: "Schedule", href: "schedule.html" },
    { label: "Series", href: "series.html" },
    { label: "Video", href: "videohome.html" },
    { label: "Fan meeting", href: "fm.html" },
    { label: "Shop", href: "shop.html" }
  ];

  // The full site map, shown in the Menu and on the homepage.
  var SITE_MAP = [
    {
      group: "Meet them",
      items: [
        { label: "Namtan Tipnaree", href: "namtanprofile.html" },
        { label: "Film Rachanun", href: "filmprofile.html" },
        { label: "Series", href: "series.html", subs: [
          { label: "Pluto", href: "pluto.html" },
          { label: "Girl Rules", href: "GirlRules.html" },
          { label: "Her รักของเธอ", href: "her.html" },
          { label: "Lost in your eyes", href: "liye.html" }
        ] }
      ]
    },
    {
      group: "Watch",
      items: [
        { label: "Video", href: "videohome.html", subs: [
          { label: "2024", href: "video.html" },
          { label: "2025", href: "video2025.html" },
          { label: "2026", href: "video2026.html" },
          { label: "2027", href: "video2027.html" }
        ] },
        { label: "Live count", href: "live-count.html", subs: [
          { label: "Pluto", href: "pluto-live-count.html" },
          { label: "Girl Rules", href: "girlrules-live-count.html" }
        ] }
      ]
    },
    {
      group: "Events",
      items: [
        { label: "Schedule", href: "schedule.html" },
        { label: "Fan meeting", href: "fm.html", subs: [
          { label: "2025", href: "fm2025.html" },
          { label: "2026", href: "fm2026.html" },
          { label: "2027", href: "fm2027.html" }
        ] },
        { label: "Voting", href: "vote.html" }
      ]
    },
    {
      group: "Milestones",
      items: [
        { label: "Awards", href: "awards.html", subs: [
          { label: "2025", href: "awards2025.html" },
          { label: "2026", href: "awards2026.html" },
          { label: "2027", href: "awards2027.html" }
        ] },
        { label: "Trend X highest rank", href: "trendhome.html", subs: [
          { label: "2024", href: "trend2024.html" },
          { label: "2025", href: "trend2025.html" },
          { label: "2026", href: "trend2026.html" },
          { label: "2027", href: "trend2027.html" }
        ] },
        { label: "Magazine", href: "magazinehome.html", subs: [
          { label: "2024", href: "magazine.html" },
          { label: "2025", href: "magazine2025.html" },
          { label: "2026", href: "magazine2026.html" },
          { label: "2027", href: "magazine2027.html" }
        ] },
        { label: "Brands", href: "brandshome.html", subs: [
          { label: "2024", href: "brands.html" },
          { label: "2025", href: "brands2025.html" },
          { label: "2026", href: "brands2026.html" },
          { label: "2027", href: "brands2027.html" }
        ] },
        { label: "Sold out", href: "soldout.html" }
      ]
    },
    {
      group: "Community",
      items: [
        { label: "Fanbase", href: "support.html" },
        { label: "Shop now", href: "shop.html" },
        { label: "Social media", href: "social-media.html" },
        { label: "Articles", href: "articles.html" }
      ]
    }
  ];

  /* ---------- small helpers ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function currentPage() {
    var file = location.pathname.split("/").pop();
    return file === "" ? "index.html" : file;
  }

  function wordmark() {
    return '<a class="wordmark" href="index.html" aria-label="NAMTANFILM home">' +
      '<span><span class="wordmark__namtan">NAMTAN</span><span class="wordmark__film">FILM</span></span>' +
      '<span class="moon" aria-hidden="true"></span></a>';
  }

  function directoryHTML() {
    var page = currentPage();
    return '<div class="directory">' + SITE_MAP.map(function (g) {
      return '<section class="directory__group"><h3>' + esc(g.group) + '</h3><ul>' +
        g.items.map(function (item) {
          var subs = item.subs ? '<div class="directory__subs">' + item.subs.map(function (s) {
            return '<a href="' + s.href + '"' + (s.href === page ? ' aria-current="page"' : '') + '>' + esc(s.label) + '</a>';
          }).join("") + '</div>' : "";
          return '<li class="directory__item"><a href="' + item.href + '"' +
            (item.href === page ? ' aria-current="page"' : '') + '>' + esc(item.label) + '</a>' + subs + '</li>';
        }).join("") + '</ul></section>';
    }).join("") + '</div>';
  }

  /* ---------- header + menu ---------- */
  function renderHeader() {
    var mount = document.getElementById("site-header");
    if (!mount) return;
    var page = currentPage();
    mount.outerHTML =
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="site-header"><div class="wrap site-header__bar">' + wordmark() +
      '<nav class="primary-nav" aria-label="Main"><ul>' + PRIMARY.map(function (l) {
        return '<li><a href="' + l.href + '"' + (l.href === page ? ' aria-current="page"' : '') + '>' + esc(l.label) + '</a></li>';
      }).join("") + '</ul></nav>' +
      '<button class="menu-button" type="button" aria-haspopup="dialog" aria-controls="site-menu">' +
      '<span class="menu-button__icon" aria-hidden="true"></span>Menu</button>' +
      '</div></header>' +
      '<dialog class="menu-dialog" id="site-menu" aria-label="All pages"><div class="menu-dialog__inner">' +
      '<div class="menu-dialog__top">' + wordmark() +
      '<button class="close-button" type="button" data-close>Close</button></div>' +
      directoryHTML() + '</div></dialog>';

    var dialog = document.getElementById("site-menu");
    var opener = document.querySelector(".menu-button");
    opener.addEventListener("click", function () {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });
    dialog.querySelector("[data-close]").addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  }

  function renderFooter() {
    var mount = document.getElementById("site-footer");
    if (!mount) return;
    var year = new Date().getFullYear();
    mount.outerHTML =
      '<footer class="site-footer"><div class="wrap">' +
      '<p>&copy; ' + year + ' NAMTANFILM fansite. A fan-made site, not affiliated with GMMTV.</p>' +
      '<p>Developed and designed by @jieyan96.</p>' +
      '</div></footer>';
  }

  /* ---------- schedule helpers ---------- */
  var cache = {};
  function loadYear(year) {
  if (!cache[year]) {
    cache[year] = fetch("data/schedule-" + year + ".json")
      .then(function (r) {
        if (!r.ok) throw new Error("missing");
        return r.json();
      })
      .catch(function () {
        return {};
      });
  }
  return cache[year];
} 

  // Today's date in Bangkok as "YYYY-MM-DD".
  function todayISO() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: SITE_TZ, year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(new Date());
    var get = function (t) { return parts.find(function (p) { return p.type === t; }).value; };
    return get("year") + "-" + get("month") + "-" + get("day");
  }

  function parseISO(iso) {
    var p = iso.split("-").map(Number);
    return new Date(Date.UTC(p[0], p[1] - 1, p[2]));
  }

  function daysBetween(fromISO, toISO) {
    return Math.round((parseISO(toISO) - parseISO(fromISO)) / 86400000);
  }

  function formatDate(iso, opts) {
    return parseISO(iso).toLocaleDateString("en-GB", Object.assign({ timeZone: "UTC" }, opts));
  }

  // Which of the two an event is for: "namtan", "film" or "both".
  function who(artist) {
    if (Array.isArray(artist)) {
      return artist.map(who);
    }

    var a = (artist || "").toLowerCase().trim();

    if (a.indexOf("lunar") > -1) return "lunar";

    if (a.indexOf("namtanfilm") === 0 ||
        (a.indexOf("namtan") > -1 && a.indexOf("film") > -1)) return "both";

    if (a.indexOf("namtan") > -1) return "namtan";
    if (a.indexOf("film") > -1) return "film";

    return "both";
  }

  /*
  function eventHTML(ev, opts) {
    opts = opts || {};
    var kind = who(ev.artist);
    var status = (ev.status || "").toLowerCase();
    var title = ev.url
      ? '<a href="' + esc(ev.url) + '" target="_blank" rel="noopener">' + esc(ev.description) + '</a>'
      : esc(ev.description);
    var tag = status === "postponed" ? '<span class="tag tag--postponed">Postponed</span>'
      : status === "cancelled" ? '<span class="tag tag--cancelled">Cancelled</span>' : "";
    var meta = [];
    if (opts.date) meta.push(esc(opts.date));
    if (ev.time && ev.time !== "-") meta.push(esc(ev.time));
    if (ev.location && ev.location !== "-") meta.push(esc(ev.location));
    if (ev.live) meta.push("Live on " + esc(ev.live));
    if (ev.artist) meta.push(esc(ev.artist));
    return '<div class="event' + (status === "cancelled" ? " event--cancelled" : "") + '">' +
      '<span class="dot dot--' + kind + '" title="' + esc(ev.artist || "") + '"></span>' +
      '<div class="event__title">' + title + tag + '</div>' +
      '<div class="event__meta">' + meta.map(function (m) { return "<span>" + m + "</span>"; }).join("") + '</div>' +
      '</div>';
  }
*/

  function eventHTML(ev, opts) {
  opts = opts || {};

  var kinds = who(ev.artist);
  if (!Array.isArray(kinds)) kinds = [kinds];

  var status = (ev.status || "").toLowerCase();

  var title = ev.url
    ? '<a href="' + esc(ev.url) + '" target="_blank" rel="noopener">' + esc(ev.description) + '</a>'
    : esc(ev.description);

  var tag = status === "postponed"
    ? '<span class="tag tag--postponed">Postponed</span>'
    : status === "cancelled"
      ? '<span class="tag tag--cancelled">Cancelled</span>'
      : "";

  var meta = [];

  if (opts.date) meta.push(esc(opts.date));
  if (ev.time && ev.time !== "-") meta.push(esc(ev.time));
  if (ev.location && ev.location !== "-") meta.push(esc(ev.location));
  if (ev.live) meta.push("Live on " + esc(ev.live));
  if (ev.artist) meta.push(esc(Array.isArray(ev.artist) ? ev.artist.join(" + ") : ev.artist));

  var dots = kinds.map(function (kind) {
    return '<span class="dot dot--' + kind +
      '" title="' + esc(kind) + '"></span>';
  }).join("");

  return '<div class="event' +
    (status === "cancelled" ? " event--cancelled" : "") + '">' +
    '<span class="event__dots">' + dots + '</span>' +
    '<div class="event__title">' + title + tag + '</div>' +
    '<div class="event__meta">' +
    meta.map(function (m) {
      return "<span>" + m + "</span>";
    }).join("") +
    '</div></div>';
  }

  // Upcoming events from today onward, across this year and next.
  function upcoming(limit) {
    var today = todayISO();
    var year = Number(today.slice(0, 4));
    return Promise.all([loadYear(year), loadYear(year + 1)]).then(function (files) {
      var all = Object.assign({}, files[0], files[1]);
      var list = [];
      Object.keys(all).sort().forEach(function (date) {
        if (date < today) return;
        all[date].forEach(function (ev) { list.push({ date: date, ev: ev }); });
      });
      return { today: today, list: limit ? list.slice(0, limit) : list };
    });
  }

  window.NTF = {
    SITE_MAP: SITE_MAP,
    esc: esc,
    directoryHTML: directoryHTML,
    loadYear: loadYear,
    todayISO: todayISO,
    daysBetween: daysBetween,
    formatDate: formatDate,
    who: who,
    eventHTML: eventHTML,
    upcoming: upcoming
  };

  renderHeader();
  renderFooter();
})();
