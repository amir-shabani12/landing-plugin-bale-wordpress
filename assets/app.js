/* =========================================================
   بله‌فرم — تعاملات لندینگ
   منوی موبایل · چسبندگی ناوبری · آکاردئون سوالات · ریویل · شمارنده
   بدون وابستگی خارجی
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- منوی موبایل ---------- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("menu");

  function setMenu(open) {
    if (!menu || !burger) return;
    menu.classList.toggle("is-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  }

  if (burger && menu) {
    burger.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setMenu(false);
    });

    // با اسکرول صفحه، منو بسته می‌شود تا محتوای پشت آن دیده شود.
    // (اسکرول داخل خود پنل منو باعث بسته شدن نمی‌شود.)
    window.addEventListener("scroll", function () {
      if (menu.classList.contains("is-open")) setMenu(false);
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 940) setMenu(false);
    });
  }

  /* ---------- سایه ناوبری هنگام اسکرول ---------- */
  var nav = document.getElementById("nav");
  if (nav) {
    var ticking = false;
    var onScroll = function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        nav.classList.toggle("is-stuck", window.scrollY > 8);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- آکاردئون سوالات ---------- */
  var questions = Array.prototype.slice.call(document.querySelectorAll(".q"));

  questions.forEach(function (q) {
    var btn = q.querySelector(".q__btn");
    if (!btn) return;

    btn.addEventListener("click", function () {
      var isOpen = q.classList.contains("is-open");

      questions.forEach(function (other) {
        other.classList.remove("is-open");
        var b = other.querySelector(".q__btn");
        if (b) b.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        q.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- نمایش تدریجی هنگام اسکرول ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        var el = entry.target;
        var siblings = Array.prototype.slice.call(el.parentNode.children)
          .filter(function (n) { return n.hasAttribute && n.hasAttribute("data-reveal"); });
        var index = Math.max(0, siblings.indexOf(el));

        el.style.transitionDelay = Math.min(index, 5) * 80 + "ms";
        el.classList.add("is-in");
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealItems.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- شمارنده‌های آمار ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function faNum(value, decimals) {
    var n = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
    var parts = n.split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, "\u066C");
    return parts.join("\u066B").replace(/\d/g, function (d) {
      return "\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9"[d];
    });
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1400;
    var start = null;

    if (reduceMotion || isNaN(target)) {
      el.textContent = faNum(isNaN(target) ? 0 : target, decimals) + suffix;
      return;
    }

    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = faNum(target * eased, decimals) + suffix;
      if (p < 1) window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
  }

  if (counters.length) {
    if (!("IntersectionObserver" in window)) {
      counters.forEach(animateCounter);
    } else {
      var countObserver = new IntersectionObserver(function (entries, obs) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          obs.unobserve(entry.target);
        });
      }, { threshold: 0.5 });

      counters.forEach(function (el) { countObserver.observe(el); });
    }
  }

  /* ---------- اسکرول نرم با در نظر گرفتن ارتفاع ناوبری ---------- */
  document.addEventListener("click", function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link) return;

    var id = link.getAttribute("href");
    if (!id || id === "#") return;

    var target = document.querySelector(id);
    if (!target) return;

    e.preventDefault();

    if (history.replaceState) history.replaceState(null, "", id);

    // اسکرول را یک فریم عقب می‌اندازیم تا تغییرات چیدمان (مثلاً بسته شدن منو)
    // اعمال شده باشد و محل بخش مقصد درست محاسبه شود.
    window.requestAnimationFrame(function () {
      var navH = nav ? nav.offsetHeight : 0;
      var top = target.getBoundingClientRect().top + window.scrollY - navH - 12;

      window.scrollTo({ top: Math.max(top, 0), behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
})();
