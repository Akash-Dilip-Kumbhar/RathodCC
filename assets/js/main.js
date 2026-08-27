/* ================================================================
   RathodCC — main.js  v3
   Reliable GSAP ScrollTrigger animations.
   Uses gsap.fromTo() everywhere so initial state is ALWAYS explicit
   and never depends on computed CSS — prevents stuck/invisible elements.
   ================================================================ */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- UTILS */
  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }
  function qs(parent, sel) {
    try { return parent.querySelector(sel); } catch (e) { return null; }
  }

  /* ----------------------------------------------------------------
     FALLBACK: if GSAP fails, show everything
  ---------------------------------------------------------------- */
  window.addEventListener("load", function () {
    if (typeof gsap === "undefined") {
      document.querySelectorAll(".reveal").forEach(function (el) {
        el.style.opacity = "1";
        el.style.transform = "none";
      });
    }
  });

  ready(function () {

    /* ============================================================
       1. PRELOADER
    ============================================================ */
    var preloader = document.getElementById("rccPreloader");
    function hidePreloader() { if (preloader) preloader.classList.add("loaded"); }
    window.addEventListener("load", hidePreloader);
    setTimeout(hidePreloader, 2000);

    /* ============================================================
       2. STICKY NAVBAR
    ============================================================ */
    var navbar = document.getElementById("rccNavbar");
    if (navbar) {
      window.addEventListener("scroll", function () {
        navbar.classList.toggle("is-sticky", window.scrollY > 80);
      }, { passive: true });
    }

    /* ============================================================
       3. BACK TO TOP
    ============================================================ */
    var backTop = document.getElementById("backTop");
    if (backTop) {
      window.addEventListener("scroll", function () {
        backTop.classList.toggle("show", window.scrollY > 500);
      }, { passive: true });
      backTop.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    /* ============================================================
       4. .reveal CLASS — IntersectionObserver
    ============================================================ */
    if ("IntersectionObserver" in window) {
      var revealObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
      document.querySelectorAll(".reveal").forEach(function (el) { revealObs.observe(el); });
    } else {
      document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
    }

    /* ============================================================
       5. HERO SLIDER
    ============================================================ */
    var heroSlides = document.querySelectorAll(".hero-bg-slides .hero-slide");
    var heroDots   = document.querySelectorAll(".hero-dot");
    var heroPrev   = document.getElementById("heroPrev");
    var heroNext   = document.getElementById("heroNext");
    if (heroSlides.length) {
      var cur = 0, heroTimer;
      function goTo(n) {
        heroSlides[cur].classList.remove("active");
        if (heroDots[cur]) heroDots[cur].classList.remove("active");
        cur = (n + heroSlides.length) % heroSlides.length;
        heroSlides[cur].classList.add("active");
        if (heroDots[cur]) heroDots[cur].classList.add("active");
      }
      function startTimer() { clearInterval(heroTimer); heroTimer = setInterval(function () { goTo(cur + 1); }, 5500); }
      startTimer();
      if (heroPrev) heroPrev.addEventListener("click", function () { goTo(cur - 1); startTimer(); });
      if (heroNext) heroNext.addEventListener("click", function () { goTo(cur + 1); startTimer(); });
      heroDots.forEach(function (dot) {
        dot.addEventListener("click", function () { goTo(parseInt(this.dataset.slide, 10) || 0); startTimer(); });
      });
    }

    /* ============================================================
       6. FORMS
    ============================================================ */
    function setupForm(formId, statusId) {
      var form = document.getElementById(formId);
      var statusEl = document.getElementById(statusId);
      if (!form) return;
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (!form.checkValidity()) { form.classList.add("was-validated"); return; }
        var btn = form.querySelector("[type=submit]");
        var orig = btn ? btn.innerHTML : "";
        if (btn) { btn.disabled = true; btn.innerHTML = '<i class="bi bi-hourglass-split me-2"></i>Sending…'; }
        if (statusEl) { statusEl.className = "form-status-msg"; statusEl.textContent = ""; }
        setTimeout(function () {
          if (statusEl) {
            statusEl.className = "form-status-msg success";
            statusEl.textContent = "✓ Thank you! Your enquiry has been received. We will respond within 24 business hours.";
          }
          form.reset();
          form.classList.remove("was-validated");
          if (btn) { btn.disabled = false; btn.innerHTML = orig; }
        }, 1200);
      });
    }
    setupForm("leadForm",    "leadFormStatus");
    setupForm("contactForm", "contactFormStatus");
    setupForm("careerForm",  "careerFormStatus");
    setupForm("footerForm",  "footerFormStatus");

    var resumeInput = document.getElementById("cfResume");
    var resumeLabel = document.getElementById("resumeLabel");
    if (resumeInput && resumeLabel) {
      resumeInput.addEventListener("change", function () {
        if (this.files && this.files[0]) resumeLabel.innerHTML = "<strong>" + this.files[0].name + "</strong> selected ✓";
      });
    }

    /* ============================================================
       7. PROJECT FILTER
    ============================================================ */
    var filterBtns   = document.querySelectorAll("[data-filter]");
    var projectItems = document.querySelectorAll(".project-item");
    var projectCount = document.getElementById("projectCount");
    if (filterBtns.length && projectItems.length) {
      var activeFilters = { status: "all", sector: "all", scope: "all" };
      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var ft = this.dataset.filter, fv = this.dataset.value;
          document.querySelectorAll('[data-filter="' + ft + '"]').forEach(function (b) { b.classList.remove("active"); });
          this.classList.add("active");
          activeFilters[ft] = fv;
          var count = 0;
          projectItems.forEach(function (item) {
            var ok = (activeFilters.status === "all" || item.dataset.status === activeFilters.status) &&
                     (activeFilters.sector === "all" || item.dataset.sector === activeFilters.sector) &&
                     (activeFilters.scope  === "all" || item.dataset.scope  === activeFilters.scope);
            if (ok) {
              count++;
              item.classList.remove("hidden");
              if (typeof gsap !== "undefined") gsap.fromTo(item, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out", delay: count * 0.04 });
            } else { item.classList.add("hidden"); }
          });
          if (projectCount) projectCount.textContent = count;
        });
      });
    }

    var jobFilterBtns = document.querySelectorAll("[data-job-filter]");
    var jobItems = document.querySelectorAll(".job-card-wrap");
    if (jobFilterBtns.length && jobItems.length) {
      jobFilterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          document.querySelectorAll("[data-job-filter]").forEach(function (b) { b.classList.remove("active"); });
          this.classList.add("active");
          var val = this.dataset.value;
          jobItems.forEach(function (item) {
            var match = val === "all" || item.dataset.jobDept === val;
            if (match) { item.classList.remove("hidden"); if (typeof gsap !== "undefined") gsap.fromTo(item, { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.35 }); }
            else { item.classList.add("hidden"); }
          });
        });
      });
    }

    /* ============================================================
       8. PROJECT MODAL
    ============================================================ */
    var projectData = {
      1: buildPD("Maruti Suzuki Tier-1 Supplier Plant","Subros Ltd.","Manesar, Haryana","4.2 Lakh Sq.Ft.","EPC Turnkey","Completed 2023","Greenfield HVAC components manufacturing plant. Included PEB structure, ISO Class 8 cleanrooms, MEP infrastructure, and rainwater harvesting.","Zero LTI across 8 lakh man-hours. Delivered 3 weeks ahead of schedule.","\"The plant passed Maruti's Stage 1 & Stage 2 audits on the first attempt.\"","Aditya Varma, VP Projects"),
      2: buildPD("Torrent Pharma WHO-GMP Facility","Torrent Pharmaceuticals","Baddi, HP","1.8 Lakh Sq.Ft.","EPC Turnkey","Completed 2023","WHO-GMP compliant oral solid dosage plant with cleanrooms, HVAC VAV control, purified water, and sterile utilities.","Zero NCRs on WHO-GMP audits. Zero LTI across 3.5 lakh man-hours.","\"The facility passed USFDA pre-inspection within 6 months of commissioning.\"","Dr. Priya Reddy, Head of Projects"),
      3: buildPD("Mahindra Grade-A Logistics Park","Mahindra Logistics","Pune, Maharashtra","8.0 Lakh Sq.Ft.","EPC Turnkey","Ongoing – 72% Complete","Multi-tenant Grade-A logistics park with 72 truck bays, solar carports, LED lighting, fire suppression, and LEED features.","2.8 lakh+ safe man-hours. Safety rated 'Excellent' by independent auditor.","\"RathodCC's project management discipline and safety culture set them apart.\"","Sanjay Kumar, Director Real Estate"),
      4: buildPD("ITC FMCG Manufacturing Unit","ITC Limited","Haridwar, Uttarakhand","3.5 Lakh Sq.Ft.","Civil Construction","Completed 2022","Food-grade packaging facility with antistatic epoxy flooring and FSSAI-compliant positive-pressure ventilation.","Zero LTI across 5 lakh man-hours. On-time with zero cost overrun.","\"The facility was operational within our planned go-live timeline.\"","Rajiv Menon, Head of Projects"),
      5: buildPD("Tata Motors EV Assembly Plant Extension","Tata Motors Ltd.","Sanand, Gujarat","12.0 Lakh Sq.Ft.","EPC Expansion","Ongoing – 35% Complete","EV plant extension: body shop civil works, paint shop infra, EV battery utilities, and integrated fire suppression.","4.5 lakh+ safe man-hours YTD. Zero LTI across all work zones.","\"RathodCC's team has delivered on every milestone so far.\"","Shreya Bhat, GM Projects"),
      6: buildPD("Petrochemical Plant Structural Retrofit","ONGC Petro Additions Ltd.","Dahej, Gujarat","2.2 Lakh Sq.Ft.","Structural Retrofit","Completed 2023","Seismic upgrade via column jacketing, CFRP laminates, utility rerouting, explosion-proof electrical upgrades.","Executed in live plant with zero process shutdowns and zero LTI.","\"RathodCC's safety management on this high-risk project was first-class.\"","P.K. Sharma, GM Engineering")
    };
    function buildPD(title, client, loc, area, scope, status, desc, safety, quote, author) {
      return {
        title: title,
        body: '<div class="modal-project-grid">' +
          '<div class="modal-project-meta-row">' +
            '<div class="modal-meta-item"><i class="bi bi-building me-2"></i><div><small>Client</small><strong>' + client + '</strong></div></div>' +
            '<div class="modal-meta-item"><i class="bi bi-geo-alt-fill me-2"></i><div><small>Location</small><strong>' + loc + '</strong></div></div>' +
            '<div class="modal-meta-item"><i class="bi bi-rulers me-2"></i><div><small>Area</small><strong>' + area + '</strong></div></div>' +
            '<div class="modal-meta-item"><i class="bi bi-diagram-3-fill me-2"></i><div><small>Scope</small><strong>' + scope + '</strong></div></div>' +
            '<div class="modal-meta-item"><i class="bi bi-activity me-2"></i><div><small>Status</small><strong>' + status + '</strong></div></div>' +
          '</div>' +
          '<div class="modal-project-body">' +
            '<h6>Project Overview</h6><p>' + desc + '</p>' +
            '<h6>Safety & Delivery</h6><div class="modal-safety-badge"><i class="bi bi-shield-fill-check"></i>' + safety + '</div>' +
            '<h6>Client Testimonial</h6><blockquote class="modal-quote">' + quote + '<footer>— ' + author + '</footer></blockquote>' +
          '</div></div>'
      };
    }
    window.openProjectModal = function (id) {
      var data = projectData[id]; if (!data) return;
      var titleEl = document.getElementById("modalProjectTitle");
      var bodyEl  = document.getElementById("modalProjectBody");
      if (titleEl) titleEl.textContent = data.title;
      if (bodyEl)  bodyEl.innerHTML   = data.body;
      var modalEl = document.getElementById("projectModal");
      if (modalEl && window.bootstrap) bootstrap.Modal.getOrCreateInstance(modalEl).show();
    };

    /* ============================================================
       9. YEAR FILL
    ============================================================ */
    document.querySelectorAll("#rccYear").forEach(function (el) { el.textContent = new Date().getFullYear(); });

    /* ============================================================
       10. GSAP — init
    ============================================================ */
    if (typeof gsap === "undefined") return;
    if (typeof ScrollTrigger !== "undefined") gsap.registerPlugin(ScrollTrigger);

    /* ------ Strip .reveal from GSAP targets to prevent CSS opacity:0 conflict ------ */
    [".section-label",".section-title",".section-sub",".section-para",
     ".metric-col",".service-pillar-card",".sector-card",".why-item",
     ".testimonial-card",".cert-badge",".lead-info-item",".lead-form-card",
     ".mvv-card",".value-item",".leader-card",".ehs-stat-card",".ehs-policy-card",
     ".iso-badge",".csr-card",".award-card",".project-card",".expertise-card",
     ".culture-stat",".job-card",".culture-item",".office-card",".vendor-reg-card",
     ".vendor-step",".cstrip-item"
    ].forEach(function(sel) {
      document.querySelectorAll(sel).forEach(function(el) {
        el.classList.remove("reveal");
        if (el.parentElement && el.parentElement.classList.contains("reveal"))
          el.parentElement.classList.remove("reveal");
      });
    });

    /* ------ Scroll Progress Bar ------ */
    var progressBar = document.createElement("div");
    progressBar.className = "rcc-scroll-progress";
    document.body.prepend(progressBar);
    if (typeof ScrollTrigger !== "undefined") {
      gsap.to(progressBar, { scaleX: 1, ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.1 }
      });
    }

    /* ------ Navbar entrance ------ */
    gsap.fromTo(".rcc-navbar", { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", delay: 0.1 });
    gsap.fromTo(".rcc-topbar", { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power2.out", delay: 0.05 });

    /* ------ HERO entrance ------ */
    if (document.querySelector(".rcc-hero")) {
      /* Force all hero text fully visible before GSAP runs, then animate */
      gsap.set(".hero-eyebrow, .hero-headline, .hero-sub, .hero-actions, .hero-stats, .hero-controls", { opacity: 1, y: 0, clearProps: "animation" });

      var heroTL = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.25 });
      heroTL
        .fromTo(".hero-eyebrow",      { y: -28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6 })
        .fromTo(".hero-headline",     { y: 50,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, "-=0.4")
        .fromTo(".hero-sub",          { y: 30,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, "-=0.55")
        .fromTo(".hero-actions .btn", { y: 20,  opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, stagger: 0.12 }, "-=0.45")
        .fromTo(".hero-stats",        { y: 20,  opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 0.5 }, "-=0.4")
        .fromTo(".hero-controls",     { opacity: 0 }, { opacity: 1, duration: 0.4 }, "-=0.25");

      /* Mouse parallax */
      document.addEventListener("mousemove", function (e) {
        var xp = (e.clientX / window.innerWidth  - 0.5) * 16;
        var yp = (e.clientY / window.innerHeight - 0.5) * 16;
        gsap.to(".hero-grid-overlay", { x: xp, y: yp, duration: 1.2, ease: "power1.out", overwrite: "auto" });
      });
    }

    /* ------ Page Banner (inner pages) ------ */
    if (document.querySelector(".page-banner")) {
      gsap.fromTo(".page-banner-breadcrumb", { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, delay: 0.45 });
      gsap.fromTo(".page-banner-title",      { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.85, delay: 0.6, ease: "power3.out" });
      gsap.fromTo(".page-banner-sub",        { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, delay: 0.8 });
    }

    /* ------ Remaining animations need ScrollTrigger ------ */
    if (typeof ScrollTrigger === "undefined") return;

    /* Helper: creates a simple fromTo ScrollTrigger animation */
    function st(el, from, to, extra) {
      var tween = Object.assign({ scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" } }, to, extra || {});
      gsap.fromTo(el, from, tween);
    }

    /* === SECTION HEADERS === */
    gsap.utils.toArray(".section-label").forEach(function (el) {
      st(el, { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power2.out" });
    });
    gsap.utils.toArray(".section-title").forEach(function (el) {
      st(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" });
    });
    gsap.utils.toArray(".section-sub, .section-para").forEach(function (el) {
      st(el, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.65, ease: "power2.out" });
    });

    /* === METRICS === */
    var metricCols = gsap.utils.toArray(".metric-col");
    if (metricCols.length) {
      gsap.fromTo(metricCols,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.14, ease: "back.out(1.3)",
          scrollTrigger: { trigger: ".metrics-grid", start: "top 88%", toggleActions: "play none none none" }
        }
      );
      gsap.fromTo(".metric-icon",
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.5, stagger: 0.14, ease: "back.out(2)", delay: 0.2,
          scrollTrigger: { trigger: ".metrics-grid", start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }
    gsap.utils.toArray(".counter").forEach(function (el) {
      var target = parseInt(el.dataset.target, 10) || 0;
      var suffix = el.dataset.suffix || "";
      var obj = { val: 0 };
      ScrollTrigger.create({
        trigger: el, start: "top 90%", once: true,
        onEnter: function () {
          gsap.to(obj, { val: target, duration: 2.0, ease: "power2.out",
            onUpdate: function () { el.textContent = Math.round(obj.val) + suffix; }
          });
        }
      });
    });

    /* === SERVICE PILLARS === */
    var pillars = gsap.utils.toArray(".service-pillar-card");
    if (pillars.length) {
      gsap.fromTo(pillars,
        { y: 60, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.65, stagger: { amount: 0.6 }, ease: "power3.out",
          scrollTrigger: { trigger: ".services-grid", start: "top 88%", toggleActions: "play none none none" }
        }
      );
      pillars.forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
          var r = card.getBoundingClientRect();
          var rx = ((e.clientY - r.top)  / r.height - 0.5) * -10;
          var ry = ((e.clientX - r.left) / r.width  - 0.5) *  10;
          gsap.to(card, { rotateX: rx, rotateY: ry, transformPerspective: 800, duration: 0.3, ease: "power2.out", overwrite: "auto" });
        });
        card.addEventListener("mouseleave", function () {
          gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.55, ease: "elastic.out(1, 0.6)", overwrite: "auto" });
        });
      });
    }

    /* === SECTOR CARDS === */
    var sectors = gsap.utils.toArray(".sector-card");
    if (sectors.length) {
      gsap.fromTo(sectors,
        { y: 45, opacity: 0, scale: 0.92 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: { amount: 0.7, from: "start" }, ease: "power2.out",
          scrollTrigger: { trigger: ".sectors-grid", start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }

    /* === WHY CHOOSE US === */
    gsap.utils.toArray(".why-item").forEach(function (el, i) {
      gsap.fromTo(el, { x: -35, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, delay: i * 0.08, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
    });
    if (document.querySelector(".why-img-main img")) {
      gsap.to(".why-img-main img", {
        y: -50, ease: "none",
        scrollTrigger: { trigger: ".rcc-why-us", start: "top bottom", end: "bottom top", scrub: 1.5 }
      });
    }

    /* === TESTIMONIALS === */
    var testis = gsap.utils.toArray(".testimonial-card");
    if (testis.length) {
      gsap.fromTo(testis,
        { y: 55, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.16, ease: "power3.out",
          scrollTrigger: { trigger: testis[0].closest(".row") || testis[0].parentElement, start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }

    /* === CERT BADGES === */
    if (document.querySelector(".cert-badges")) {
      gsap.fromTo(".cert-badge",
        { y: 22, opacity: 0, scale: 0.88 },
        { y: 0, opacity: 1, scale: 1, duration: 0.45, stagger: 0.08, ease: "back.out(1.5)",
          scrollTrigger: { trigger: ".cert-badges", start: "top 90%", toggleActions: "play none none none" }
        }
      );
    }

    /* === LEAD FORM === */
    if (document.querySelector(".lead-form-wrap")) {
      gsap.fromTo(".lead-info-item",
        { x: -35, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.55, stagger: 0.1, ease: "power2.out",
          scrollTrigger: { trigger: ".lead-form-wrap", start: "top 88%", toggleActions: "play none none none" }
        }
      );
      gsap.fromTo(".lead-form-card",
        { x: 45, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: ".lead-form-wrap", start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }

    /* === ABOUT PAGE === */
    if (document.querySelector(".about-img-collage")) {
      gsap.fromTo(".about-img-collage .main-img", { x: -55, opacity: 0 }, { x: 0, opacity: 1, duration: 0.85, ease: "power3.out",
        scrollTrigger: { trigger: ".about-img-collage", start: "top 88%" }
      });
      gsap.fromTo(".collage-badge-box", { y: 28, opacity: 0, scale: 0.85 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, delay: 0.2, ease: "back.out(1.5)",
        scrollTrigger: { trigger: ".about-img-collage", start: "top 88%" }
      });
    }
    gsap.utils.toArray(".mvv-card").forEach(function (el, i) {
      gsap.fromTo(el, { y: 38, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, delay: i * 0.1, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
    });

    if (document.querySelector(".values-strip")) {
      gsap.utils.toArray(".value-item").forEach(function (el, i) {
        gsap.fromTo(el, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: i * 0.08, ease: "power2.out",
          scrollTrigger: { trigger: ".values-strip", start: "top 88%", toggleActions: "play none none none" }
        });
        var icon = qs(el, "i");
        if (icon) {
          gsap.fromTo(icon, { scale: 0 }, { scale: 1, duration: 0.4, delay: 0.15 + i * 0.08, ease: "back.out(2)",
            scrollTrigger: { trigger: ".values-strip", start: "top 88%", toggleActions: "play none none none" }
          });
        }
      });
    }

    var leaders = gsap.utils.toArray(".leader-card");
    if (leaders.length) {
      gsap.fromTo(leaders,
        { y: 60, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: { amount: 0.65 }, ease: "power3.out",
          scrollTrigger: { trigger: leaders[0].closest(".row") || leaders[0].parentElement, start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }

    var ehsStats = gsap.utils.toArray(".ehs-stat-card");
    if (ehsStats.length) {
      gsap.fromTo(ehsStats,
        { y: 45, opacity: 0, scale: 0.88 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: 0.11, ease: "back.out(1.6)",
          scrollTrigger: { trigger: ehsStats[0].parentElement, start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }
    gsap.utils.toArray(".ehs-policy-card").forEach(function (el, i) {
      gsap.fromTo(el,
        { x: i === 0 ? -45 : 45, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.7, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" }
        }
      );
    });
    gsap.utils.toArray(".iso-badge").forEach(function (el, i) {
      gsap.fromTo(el,
        { y: 25, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.4, delay: i * 0.07, ease: "back.out(1.5)",
          scrollTrigger: { trigger: ".iso-badges-grid", start: "top 90%", toggleActions: "play none none none" }
        }
      );
    });

    gsap.utils.toArray(".csr-card").forEach(function (el, i) {
      gsap.fromTo(el, { y: 42, opacity: 0 }, { y: 0, opacity: 1, duration: 0.55, delay: i * 0.09, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
      var icon = qs(el, ".csr-icon");
      if (icon) {
        gsap.fromTo(icon, { scale: 0, rotate: -20 }, { scale: 1, rotate: 0, duration: 0.4, delay: 0.14 + i * 0.09, ease: "back.out(2)",
          scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
        });
      }
    });

    gsap.utils.toArray(".award-card").forEach(function (el, i) {
      gsap.fromTo(el, { y: 36, opacity: 0, scale: 0.94 }, { y: 0, opacity: 1, scale: 1, duration: 0.5, delay: i * 0.07, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
    });

    /* === PROJECTS PAGE === */
    var projCards = gsap.utils.toArray(".project-card");
    if (projCards.length) {
      gsap.fromTo(projCards,
        { y: 60, opacity: 0, scale: 0.94 },
        { y: 0, opacity: 1, scale: 1, duration: 0.6, stagger: { amount: 0.85 }, ease: "power3.out",
          scrollTrigger: { trigger: projCards[0].closest("#projects-grid") || projCards[0].parentElement, start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }
    gsap.utils.toArray(".expertise-card").forEach(function (el, i) {
      gsap.fromTo(el, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, delay: i * 0.08, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
    });

    /* === CAREERS PAGE === */
    if (document.querySelector(".culture-stats-grid")) {
      gsap.fromTo(".culture-stat",
        { y: 36, opacity: 0, scale: 0.9 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5, stagger: 0.09, ease: "back.out(1.4)",
          scrollTrigger: { trigger: ".culture-stats-grid", start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }
    if (document.querySelector(".job-accordion")) {
      gsap.fromTo(".job-card",
        { x: -28, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: "power2.out",
          scrollTrigger: { trigger: ".job-accordion", start: "top 88%", toggleActions: "play none none none" }
        }
      );
    }
    gsap.utils.toArray(".culture-item").forEach(function (el, i) {
      gsap.fromTo(el, { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, delay: i * 0.05, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 92%", toggleActions: "play none none none" }
      });
    });
    if (document.querySelector(".dept-tags")) {
      gsap.fromTo(".dept-tags span",
        { y: 14, opacity: 0, scale: 0.85 },
        { y: 0, opacity: 1, scale: 1, duration: 0.32, stagger: 0.04, ease: "back.out(1.5)",
          scrollTrigger: { trigger: ".dept-tags", start: "top 90%", toggleActions: "play none none none" }
        }
      );
    }

    /* === CONTACT PAGE === */
    gsap.utils.toArray(".office-card").forEach(function (el, i) {
      gsap.fromTo(el, { y: 42, opacity: 0, scale: 0.95 }, { y: 0, opacity: 1, scale: 1, duration: 0.55, delay: i * 0.09, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%", toggleActions: "play none none none" }
      });
    });
    if (document.querySelector(".vendor-reg-card")) {
      gsap.fromTo(".vendor-reg-card", { y: 36, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: "power3.out",
        scrollTrigger: { trigger: ".vendor-reg-card", start: "top 88%", toggleActions: "play none none none" }
      });
      gsap.fromTo(".vendor-step", { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: 0.4, stagger: 0.09, ease: "power2.out",
        scrollTrigger: { trigger: ".vendor-reg-steps", start: "top 90%", toggleActions: "play none none none" }
      });
    }
    gsap.utils.toArray(".cstrip-item").forEach(function (el, i) {
      gsap.fromTo(el, { y: 28, opacity: 0, scale: 0.9 }, { y: 0, opacity: 1, scale: 1, duration: 0.45, delay: i * 0.12, ease: "back.out(1.5)",
        scrollTrigger: { trigger: ".contact-strip-rcc", start: "top 90%", toggleActions: "play none none none" }
      });
    });

    /* === CTA BAND === */
    if (document.querySelector(".rcc-cta-band")) {
      gsap.fromTo(".rcc-cta-band h3", { x: -36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, ease: "power3.out",
        scrollTrigger: { trigger: ".rcc-cta-band", start: "top 88%", toggleActions: "play none none none" }
      });
      gsap.fromTo(".rcc-cta-band p", { x: -28, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5, delay: 0.1, ease: "power2.out",
        scrollTrigger: { trigger: ".rcc-cta-band", start: "top 88%", toggleActions: "play none none none" }
      });
      gsap.fromTo(".rcc-cta-band .btn", { x: 36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.55, stagger: 0.1, delay: 0.1, ease: "power3.out",
        scrollTrigger: { trigger: ".rcc-cta-band", start: "top 88%", toggleActions: "play none none none" }
      });
    }

    /* === FOOTER === */
    gsap.fromTo(".footer-top .col-lg-4, .footer-top .col-lg-2",
      { y: 36, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.1, ease: "power2.out",
        scrollTrigger: { trigger: ".footer-top", start: "top 92%", toggleActions: "play none none none" }
      }
    );

    /* === PARALLAX === */
    if (document.querySelector(".hero-bg-slides")) {
      gsap.to(".hero-bg-slides", { y: 110, ease: "none",
        scrollTrigger: { trigger: ".rcc-hero", start: "top top", end: "bottom top", scrub: 1 }
      });
    }
    if (document.querySelector(".page-banner-bg")) {
      gsap.to(".page-banner-bg", { y: 70, ease: "none",
        scrollTrigger: { trigger: ".page-banner", start: "top top", end: "bottom top", scrub: 1.5 }
      });
    }

    /* === MAGNETIC BUTTONS === */
    document.querySelectorAll(".rcc-btn-primary, .rcc-btn-outline").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.2, y: (e.clientY - r.top - r.height / 2) * 0.2, duration: 0.28, ease: "power2.out", overwrite: "auto" });
      });
      btn.addEventListener("mouseleave", function () {
        gsap.to(btn, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)", overwrite: "auto" });
      });
    });

    /* === REFRESH after images load === */
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });

  }); // ready()
})(); // IIFE
