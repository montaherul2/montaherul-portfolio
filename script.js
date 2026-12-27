/* Montaherul Islam — portfolio interactions. Vanilla JS, no dependencies. */
(function () {
  "use strict";
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Embedded images from assets.js */
  var assets = window.PORTFOLIO_ASSETS || {};
  document.querySelectorAll("img[data-asset]").forEach(function (img) {
    var src = assets[img.getAttribute("data-asset")];
    if (src) img.src = src;
  });

  /* Footer year */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Mobile nav */
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Active nav link on scroll */
  var navAnchors = Array.prototype.slice.call(document.querySelectorAll(".nav-links a"));
  var sections = navAnchors
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navAnchors.forEach(function (a) {
            a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Rotating role text */
  var roles = [
    "Full Stack Web Developer",
    "ASP.NET Core & C# Developer",
    "React & JavaScript Developer",
    "IIUC CSE Student",
    "Security-Minded Builder"
  ];
  var roleEl = document.getElementById("roleRotator");
  if (roleEl && !reducedMotion) {
    var roleIndex = 0, charIndex = roles[0].length, deleting = false;
    (function tick() {
      var word = roles[roleIndex];
      if (!deleting && charIndex === word.length) {
        deleting = true;
        setTimeout(tick, 2100);
        return;
      }
      if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        word = roles[roleIndex];
      }
      charIndex += deleting ? -1 : 1;
      roleEl.textContent = word.slice(0, charIndex) || "\u00A0";
      setTimeout(tick, deleting ? 34 : 62);
    })();
  }

  /* 3D badge tilt + shine */
  var scene = document.getElementById("badgeScene");
  var badge = document.getElementById("badge");
  if (scene && badge && !reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    var raf = null;
    scene.addEventListener("mousemove", function (e) {
      var rect = badge.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        badge.style.transform =
          "rotateY(" + ((px - 0.5) * 22).toFixed(2) + "deg)" +
          " rotateX(" + ((0.5 - py) * 16).toFixed(2) + "deg)";
        badge.style.setProperty("--shine-x", (px * 100).toFixed(1) + "%");
        badge.style.setProperty("--shine-y", (py * 100).toFixed(1) + "%");
      });
    });
    scene.addEventListener("mouseleave", function () {
      badge.style.transition = "transform .6s ease";
      badge.style.transform = "rotateY(0deg) rotateX(0deg)";
      setTimeout(function () { badge.style.transition = ""; }, 620);
    });
  }

  /* Project filters */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      var filter = btn.getAttribute("data-filter");
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(" ");
        var show = filter === "all" || cats.indexOf(filter) !== -1;
        card.classList.toggle("hide", !show);
        if (show) card.classList.add("in");
      });
    });
  });

  /* Certificate lightbox */
  var dialog = document.getElementById("lightbox");
  var dialogImg = document.getElementById("lightboxImg");
  var dialogTitle = document.getElementById("lightboxTitle");
  var dialogClose = document.getElementById("lightboxClose");
  if (dialog && dialogImg && typeof dialog.showModal === "function") {
    document.querySelectorAll(".cert-thumb").forEach(function (thumb) {
      thumb.addEventListener("click", function () {
        var key = thumb.getAttribute("data-cert");
        var title = thumb.getAttribute("data-title") || "Certificate";
        if (assets[key]) dialogImg.src = assets[key];
        dialogImg.alt = title;
        if (dialogTitle) dialogTitle.textContent = title;
        dialog.showModal();
      });
    });
    if (dialogClose) dialogClose.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  /* Copy email */
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = "islammontaherul@gmail.com";
      function done() {
        copyBtn.textContent = "Copied!";
        setTimeout(function () { copyBtn.textContent = "Copy email"; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () {
          window.location.href = "mailto:" + email;
        });
      } else {
        window.location.href = "mailto:" + email;
      }
    });
  }
})();
