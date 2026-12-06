/* Homepage behaviour. Needs JS/site.js loaded first. */
(function () {
  "use strict";
  var NTF = window.NTF;

  /* ---------- Highlights: edit this list to change the videos ---------- */
  var VIDEOS = [
    { id: "3ZHj7DMH3sE", title: "My ideal fan (NamtanFilm) – LUNAR" },
    { id: "8SPnMnuqzYE", title: "Favorite Toxic MV" },
    { id: "TtMyOQrVHGE", title: "คนเดียวในสายตา Lost in your eyes | GMMTVNEXT" }
  ];

  /* ---------- Site directory ---------- */
  var explore = document.getElementById("explore");
  if (explore) explore.innerHTML = NTF.directoryHTML();

  /* ---------- Today + coming up ---------- */
  var todayList = document.getElementById("today-list");
  var todayTitle = document.getElementById("today-title");
  var agenda = document.getElementById("agenda");

  NTF.upcoming(8).then(function (res) {
    var today = res.today;
    todayTitle.textContent = "Today, " + NTF.formatDate(today, { weekday: "long", day: "numeric", month: "long" });

    var todays = res.list.filter(function (x) { return x.date === today; });
    var later = res.list.filter(function (x) { return x.date !== today; }).slice(0, 4);

    todayList.innerHTML = todays.length
      ? todays.map(function (x) { return NTF.eventHTML(x.ev); }).join("")
      : '<p class="today__empty">Nothing is scheduled for NamtanFilm today.</p>';

    agenda.innerHTML = later.length ? later.map(function (x) {
      var d = NTF.daysBetween(today, x.date);
      var rel = d === 1 ? "Tomorrow" : "In " + d + " days";
      return '<li><div class="agenda__when">' + NTF.formatDate(x.date, { weekday: "short", day: "numeric", month: "short" }) +
        '<small>' + rel + '</small></div>' + NTF.eventHTML(x.ev) + '</li>';
    }).join("") : '<li><p class="today__empty">No upcoming events have been added yet.</p></li>';
  }).catch(function () {
    todayList.innerHTML = '<p class="today__empty">The schedule couldn’t be loaded. Open the full schedule to try again.</p>';
  });

  /* ---------- Videos: thumbnail first, player loads on click ---------- */
  var videoList = document.getElementById("videos");
  if (videoList) {
    videoList.innerHTML = VIDEOS.map(function (v, i) {
      return '<li><div class="video__frame" id="video-' + i + '">' +
        '<img src="https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg" alt="" loading="lazy">' +
        '<button class="video__play" type="button" data-video="' + i + '" aria-label="Play ' + NTF.esc(v.title) + '"><span></span></button>' +
        '</div><div class="video__title">' + NTF.esc(v.title) + '</div></li>';
    }).join("");
    videoList.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-video]");
      if (!btn) return;
      var v = VIDEOS[Number(btn.getAttribute("data-video"))];
      var frame = btn.parentNode;
      frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id +
        '?autoplay=1&rel=0" title="' + NTF.esc(v.title) + '" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    });
  }

  /* ---------- Photo strip ---------- */
  var strip = document.getElementById("strip");
  var buttons = document.querySelectorAll("[data-strip]");
  function updateButtons() {
    var max = strip.scrollWidth - strip.clientWidth - 2;
    buttons[0].disabled = strip.scrollLeft <= 2;
    buttons[1].disabled = strip.scrollLeft >= max;
  }
  if (strip && buttons.length) {
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        strip.scrollBy({ left: Number(b.getAttribute("data-strip")) * strip.clientWidth * 0.9 });
      });
    });
    strip.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }
})();
