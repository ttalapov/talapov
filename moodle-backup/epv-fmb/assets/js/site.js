/* Офлайн-копія курсу: кнопка «Нагору» і підсвічування поточного розділу в змісті. Без залежностей. */
(function () {
  "use strict";

  // Кнопка «Нагору»
  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    var onScroll = function () {
      var show = window.scrollY > 600;
      toTop.classList.toggle("hidden", !show);
      toTop.classList.toggle("inline-flex", show);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function () { window.scrollTo({ top: 0 }); });
  }

  // Поточний розділ у змісті курсу
  var toc = document.querySelector("[data-toc]");
  if (toc && "IntersectionObserver" in window) {
    var links = {};
    toc.querySelectorAll("a[href^='#']").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    var active = null;
    var setActive = function (id) {
      if (active === id || !links[id]) return;
      if (active && links[active]) {
        links[active].classList.remove("border-accent", "text-accent", "font-medium");
        links[active].removeAttribute("aria-current");
      }
      active = id;
      links[id].classList.add("border-accent", "text-accent", "font-medium");
      links[id].setAttribute("aria-current", "true");
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(links).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  // Мобільний зміст: закривати після вибору розділу
  document.querySelectorAll("details a[href^='#']").forEach(function (a) {
    a.addEventListener("click", function () {
      var d = a.closest("details");
      if (d) d.removeAttribute("open");
    });
  });
})();
