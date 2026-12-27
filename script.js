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
        badge.style.setProperty("--shadow-x", ((0.5 - px) * 44).toFixed(1) + "px");
      });
    });
    scene.addEventListener("mouseleave", function () {
      badge.style.transition = "transform .6s ease";
      badge.style.transform = "rotateY(0deg) rotateX(0deg)";
      badge.style.setProperty("--shadow-x", "0px");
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


  /* Hero 3D wireframe sphere (vanilla canvas, 2D projection) */
  var hero = document.querySelector(".hero");
  var canvas = document.getElementById("heroCanvas");
  if (hero && canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var N = 170, pts = [], pairs = [], golden = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) {
      var y = 1 - (i / (N - 1)) * 2, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = golden * i;
      pts.push([Math.cos(th) * rad, y, Math.sin(th) * rad]);
    }
    for (var a = 0; a < N; a++) for (var b = a + 1; b < N; b++) {
      var dot = pts[a][0] * pts[b][0] + pts[a][1] * pts[b][1] + pts[a][2] * pts[b][2];
      if (dot > 0.875) pairs.push([a, b]);
    }
    var cw = 0, ch = 0, angle = 0.6, mouseTX = 0, mouseTY = 0, mouseX = 0, mouseY = 0;
    var heroVisible = true, rafId = null;
    function sizeCanvas() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cw = hero.clientWidth; ch = hero.clientHeight;
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function drawSphere() {
      if (!cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);
      var cx = cw > 920 ? cw * 0.75 : cw * 0.5, cy = ch * 0.52;
      var R = Math.min(cw, ch) * (cw > 920 ? 0.37 : 0.44);
      var ay = angle + mouseX * 0.55, ax = 0.42 + mouseY * 0.3;
      var sy = Math.sin(ay), cyaw = Math.cos(ay), sx = Math.sin(ax), cxp = Math.cos(ax);
      var proj = pts.map(function (p) {
        var x1 = p[0] * cyaw + p[2] * sy, z1 = -p[0] * sy + p[2] * cyaw;
        var y2 = p[1] * cxp - z1 * sx, z2 = p[1] * sx + z1 * cxp;
        var s = 2.7 / (2.7 - z2);
        return [cx + x1 * R * s, cy + y2 * R * s, z2, s];
      });
      ctx.lineWidth = 1;
      pairs.forEach(function (pr) {
        var p1 = proj[pr[0]], p2 = proj[pr[1]];
        var depth = ((p1[2] + p2[2]) / 2 + 1) / 2;
        ctx.strokeStyle = "rgba(163,230,53," + (0.03 + depth * 0.20).toFixed(3) + ")";
        ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
      });
      proj.forEach(function (p) {
        var depth = (p[2] + 1) / 2;
        ctx.fillStyle = "rgba(190,242,100," + (0.15 + depth * 0.75).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(p[0], p[1], (0.7 + depth * 1.9) * p[3], 0, 6.2832); ctx.fill();
      });
    }
    function loop() {
      rafId = null;
      if (!heroVisible || document.hidden || reducedMotion) return;
      angle += 0.0028;
      mouseX += (mouseTX - mouseX) * 0.045;
      mouseY += (mouseTY - mouseY) * 0.045;
      drawSphere();
      rafId = requestAnimationFrame(loop);
    }
    function startLoop() { if (!rafId && !reducedMotion) rafId = requestAnimationFrame(loop); }
    sizeCanvas();
    if (reducedMotion) { drawSphere(); } else { startLoop(); }
    window.addEventListener("resize", function () {
      sizeCanvas();
      if (reducedMotion) drawSphere();
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible) startLoop();
      }, { threshold: 0.02 }).observe(hero);
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) startLoop();
    });
    if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        mouseTX = ((e.clientX - r.left) / r.width - 0.5) * 2;
        mouseTY = ((e.clientY - r.top) / r.height - 0.5) * 2;
      }, { passive: true });
    }
  }

  /* 3D card tilt + glare (pointer-fine only) */
  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".project-card,.cert-card,.skill-card,.focus-cards article")
      .forEach(function (card) {
        card.classList.add("tilt-card");
        card.addEventListener("pointerenter", function () { card.classList.add("tilting"); });
        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          card.style.transform =
            "perspective(920px) rotateY(" + ((px - 0.5) * 11).toFixed(2) + "deg)" +
            " rotateX(" + ((0.5 - py) * 9).toFixed(2) + "deg) translateY(-4px)";
          card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
          card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
          card.style.setProperty("--glare", "1");
        }, { passive: true });
        card.addEventListener("pointerleave", function () {
          card.classList.remove("tilting");
          card.style.transform = "";
          card.style.setProperty("--glare", "0");
        });
      });
  }

  /* Subtle hero parallax: copy and badge drift at different depths */
  var heroCopy = document.querySelector(".hero-copy");
  if (hero && heroCopy && scene && !reducedMotion) {
    var parMX = 0, parMY = 0, parRaf = null;
    function updateParallax() {
      parRaf = null;
      var progress = Math.min(Math.max(window.scrollY / Math.max(hero.offsetHeight, 1), 0), 1);
      if (heroCopy.classList.contains("in")) {
        heroCopy.style.transition = "none";
        heroCopy.style.transform = "translate3d(" + (parMX * -9).toFixed(1) + "px," +
          (progress * 38 + parMY * -6).toFixed(1) + "px,0)";
      }
      if (scene.classList.contains("in")) {
        scene.style.transition = "none";
        scene.style.transform = "translate3d(" + (parMX * 13).toFixed(1) + "px," +
          (progress * -24 + parMY * 9).toFixed(1) + "px,0)";
      }
    }
    function queueParallax() { if (!parRaf) parRaf = requestAnimationFrame(updateParallax); }
    window.addEventListener("scroll", queueParallax, { passive: true });
    if (window.matchMedia("(pointer: fine)").matches) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        parMX = (e.clientX - r.left) / r.width - 0.5;
        parMY = (e.clientY - r.top) / r.height - 0.5;
        queueParallax();
      }, { passive: true });
      hero.addEventListener("pointerleave", function () { parMX = 0; parMY = 0; queueParallax(); });
    }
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
