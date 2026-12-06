/* =========================================================
   Inner-page behaviour. Loaded after JS/site.js on every page
   except the homepage and schedule.

   Lists:   <div data-list data-per-page="12" data-noun="award|awards">
              <article data-item data-cat="namtan film">…</article>
            </div>
            <div class="filters"><button data-filter="namtan">…</button></div>
            <p data-count></p>  <nav data-pager></nav>
   Video:   <button class="yt__play" data-yt="VIDEO_ID">  (player loads on click)
   Embeds:  <blockquote class="lazy-embed" data-kind="x|instagram|tiktok">
            (the X / Instagram / TikTok script loads only when a post scrolls into view)
   Tabs:    <div data-tabs> <button role="tab" aria-controls="id"> … </div>
   ========================================================= */
(function () {
  "use strict";

  /* ---------- social embeds, loaded when they scroll into view ---------- */
  var SCRIPTS = {
    x: "https://platform.twitter.com/widgets.js",
    instagram: "https://www.instagram.com/embed.js",
    tiktok: "https://www.tiktok.com/embed.js"
  };
  var CLASSES = { x: "twitter-tweet", instagram: "instagram-media", tiktok: "tiktok-embed" };
  var loaded = {};

  function loadScript(kind, cb) {
    if (kind === "tiktok") {
      // TikTok has no "process again" call, so the script is re-added each time
      var old = document.querySelector('script[data-embed="tiktok"]');
      if (old) old.remove();
      var t = document.createElement("script");
      t.src = SCRIPTS.tiktok; t.async = true; t.setAttribute("data-embed", "tiktok");
      document.body.appendChild(t);
      return;
    }
    if (loaded[kind] === true) return cb();
    if (loaded[kind]) return loaded[kind].push(cb);
    loaded[kind] = [cb];
    var sc = document.createElement("script");
    sc.src = SCRIPTS[kind]; sc.async = true; sc.charset = "utf-8";
    sc.onload = function () { var q = loaded[kind]; loaded[kind] = true; q.forEach(function (f) { f(); }); };
    document.body.appendChild(sc);
  }

  function activate(bq) {
    var kind = bq.getAttribute("data-kind");
    if (!CLASSES[kind] || bq.getAttribute("data-done")) return;
    bq.setAttribute("data-done", "1");
    bq.className = CLASSES[kind];
    loadScript(kind, function () {
      if (kind === "x" && window.twttr && window.twttr.widgets) window.twttr.widgets.load(bq.parentNode);
      if (kind === "instagram" && window.instgrm) window.instgrm.Embeds.process();
    });
  }

  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { io.unobserve(en.target); activate(en.target); }
    });
  }, { rootMargin: "600px 0px" }) : null;

  function observeEmbeds(root) {
    (root || document).querySelectorAll("blockquote.lazy-embed:not([data-done])").forEach(function (bq) {
      if (io) io.observe(bq); else activate(bq);
    });
  }
  observeEmbeds(document);
  // embeds inside a closed <details> start loading once it is opened
  document.addEventListener("toggle", function (e) {
    if (e.target.tagName === "DETAILS" && e.target.open) observeEmbeds(e.target);
  }, true);

  /* ---------- YouTube: thumbnail first, player on click ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".yt__play");
    if (!b) return;
    var id = b.getAttribute("data-yt");
    var frame = document.createElement("iframe");
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
    frame.title = b.getAttribute("data-title") || "YouTube video";
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    var box = b.parentNode;
    box.innerHTML = "";
    box.appendChild(frame);
    frame.focus();
  });

  /* ---------- lists: filter + pagination ---------- */
  document.querySelectorAll("[data-list]").forEach(function (list) {
    var scope = list.closest(".block") || list.closest(".page-body") || document;
    var items = Array.prototype.slice.call(list.querySelectorAll("[data-item]"));
    var per = Number(list.getAttribute("data-per-page")) || 12;
    var nouns = (list.getAttribute("data-noun") || "item|items").split("|");
    var pager = scope.querySelector("[data-pager]");
    var count = scope.querySelector("[data-count]");
    var buttons = scope.querySelectorAll("[data-filter]");
    var filter = "all";
    var page = 1;

    function matching() {
      if (filter === "all") return items;
      return items.filter(function (it) {
        return (" " + (it.getAttribute("data-cat") || "") + " ").indexOf(" " + filter + " ") > -1;
      });
    }

    function render(scroll) {
      var shown = matching();
      var pages = Math.max(1, Math.ceil(shown.length / per));
      if (page > pages) page = pages;
      var start = (page - 1) * per;
      items.forEach(function (it) { it.hidden = true; });
      shown.slice(start, start + per).forEach(function (it) { it.hidden = false; });

      if (count) {
        count.textContent = shown.length === 0 ? "Nothing here yet for this filter."
          : shown.length <= per ? shown.length + " " + (shown.length === 1 ? nouns[0] : nouns[1])
          : "Showing " + (start + 1) + "–" + Math.min(start + per, shown.length) + " of " + shown.length + " " + nouns[1];
      }
      if (pager) {
        if (pages < 2) { pager.innerHTML = ""; }
        else {
          var html = '<button type="button" data-page="' + (page - 1) + '"' + (page === 1 ? " disabled" : "") + '>Previous</button><ol>';
          for (var i = 1; i <= pages; i++) {
            // keep the pager short: first, last, and two either side of the current page
            if (i === 1 || i === pages || Math.abs(i - page) <= 2) {
              html += '<li><button type="button" data-page="' + i + '"' + (i === page ? ' aria-current="page"' : "") + ">" + i + "</button></li>";
            } else if (Math.abs(i - page) === 3) {
              html += '<li class="pager__gap" aria-hidden="true">…</li>';
            }
          }
          html += '</ol><button type="button" data-page="' + (page + 1) + '"' + (page === pages ? " disabled" : "") + ">Next</button>";
          pager.innerHTML = html;
        }
      }
      if (scroll) list.scrollIntoView({ behavior: "smooth", block: "start" });
      observeEmbeds(list);
    }

    if (pager) pager.addEventListener("click", function (e) {
      var b = e.target.closest("[data-page]");
      if (!b || b.disabled) return;
      page = Number(b.getAttribute("data-page"));
      render(true);
    });
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        filter = b.getAttribute("data-filter");
        buttons.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        page = 1;
        render(false);
      });
    });
    render(false);
  });

  /* ---------- tabs ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));
    function select(tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d) return;
        var n = tabs[(i + d + tabs.length) % tabs.length];
        n.focus(); select(n);
      });
    });
    var fromHash = tabs.find(function (t) { return "#" + t.getAttribute("aria-controls") === location.hash; });
    if (fromHash) select(fromHash);
  });
})();
