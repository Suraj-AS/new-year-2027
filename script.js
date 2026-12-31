/* ==========================================================================
   HAPPY NEW YEAR, LOVE — 2027
   --------------------------------------------------------------------------
   ✏️  EDIT ONLY THIS BLOCK to personalise the site.
       Everything else below is animations and interaction.
   ========================================================================== */

const SETTINGS = {
  name: "Yojana",            // her name  → appears as "Yojana" / "Yojana"
  sender: "Suraj",      // your name or nickname → "FROM FAV PERSON", "— Fav Person"
  year: "2027",              // the year you're welcoming
  prevYear: "2026",          // the year you're leaving behind
  photos: [                  // replace these files, or change the paths
    "photos/photo-1.jpg",
    "photos/photo-2.jpg",
    "photos/photo-3.jpg",
  ],
};

/* ==========================================================================
   You shouldn't need to edit anything below this line.
   ========================================================================== */

(() => {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const rand = (min, max) => min + Math.random() * (max - min);
  const TAU = Math.PI * 2;

  const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = reduceMotionQuery.matches;

  /* ========================================================================
     1 · Fill in names, years + photos from SETTINGS
     ======================================================================== */

  function applySettings() {
    // simple text bindings: <span data-bind="name">Yojana</span>
    $$("[data-bind]").forEach((el) => {
      const value = SETTINGS[el.dataset.bind];
      if (value !== undefined) el.textContent = value;
    });

    // template bindings: data-template="is to you, {name}."
    $$("[data-template]").forEach((el) => {
      el.textContent = el.dataset.template.replace(/\{(\w+)\}/g, (_, key) => {
        return SETTINGS[key] !== undefined ? SETTINGS[key] : "";
      });
    });

    // browser tab title
    document.title = `Happy New Year, ${SETTINGS.name} — ${SETTINGS.year}`;
    const meta = $('meta[name="description"]');
    if (meta) meta.content = `A little New Year surprise for ${SETTINGS.name}.`;

    // photos
    $$("[data-photo]").forEach((img) => {
      const index = Number(img.dataset.photo);
      const holder = img.closest(".polaroid");
      const src = (SETTINGS.photos && SETTINGS.photos[index]) || img.getAttribute("src");

      if (!src) return;

      if (holder) {
        const fallbackName = $(".polaroid__fallback strong", holder);
        if (fallbackName) fallbackName.textContent = src.split("/").pop();
      }

      const showPhoto = () => holder && holder.classList.remove("is-missing");
      const showFallback = () => holder && holder.classList.add("is-missing");

      img.addEventListener("load", showPhoto);
      img.addEventListener("error", showFallback);

      img.setAttribute("src", src);

      if (img.complete) {
        if (img.naturalWidth > 0) showPhoto();
        else showFallback();
      }
    });
  }

  /* ========================================================================
     2 · Twinkling starfield
     ======================================================================== */

  class Starfield {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.stars = [];
      this.shootingStar = null;
      this.nextShootingStar = rand(5, 10);
      this.time = 0;
      this.lastFrame = performance.now();
      this.width = 0;
      this.height = 0;
      this.colors = ["#ffffff", "#fff8ea", "#efe6ff", "#ffe9bd", "#dcd2ff"];
      this.resize();
      this.init();
      this.bind();
    }

    bind() {
      let t;
      window.addEventListener("resize", () => {
        clearTimeout(t);
        t = setTimeout(() => {
          this.resize();
          this.init();
          if (reduceMotion) this.drawStatic();
        }, 140);
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    init() {
      const count = clamp(Math.round((this.width * this.height) / 6200), 85, 250);
      this.stars = Array.from({ length: count }, () => {
        const isCross = Math.random() < 0.14;
        return {
          x: Math.random() * this.width,
          y: Math.random() * this.height,
          r: isCross ? rand(0.9, 1.7) : rand(0.45, 1.5),
          alpha: rand(0.35, 0.95),
          phase: Math.random() * TAU,
          speed: rand(0.35, 1.3),
          color: this.colors[Math.floor(Math.random() * this.colors.length)],
          cross: isCross,
          crossLen: rand(4.5, 11),
        };
      });
      // a few brighter "hero" stars
      const heroCount = this.width < 600 ? 3 : 6;
      for (let i = 0; i < heroCount; i++) {
        this.stars.push({
          x: Math.random() * this.width,
          y: Math.random() * this.height * 0.85,
          r: rand(1.2, 1.8),
          alpha: rand(0.8, 1),
          phase: Math.random() * TAU,
          speed: rand(0.3, 0.75),
          color: "#fff6df",
          cross: true,
          crossLen: rand(9, 15),
        });
      }
    }

    drawStar(star, time) {
      const { ctx } = this;
      const twinkle = Math.pow(0.5 + 0.5 * Math.sin(time * star.speed + star.phase), 1.8);
      const alpha = star.alpha * (0.32 + 0.68 * twinkle);

      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;

      if (star.cross) {
        const len = star.crossLen * (0.78 + 0.22 * twinkle);
        const glowRadius = len * 2.2;
        const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, glowRadius);
        glow.addColorStop(0, `rgba(255, 247, 225, ${0.34 * alpha})`);
        glow.addColorStop(0.35, `rgba(236, 220, 255, ${0.12 * alpha})`);
        glow.addColorStop(1, "rgba(236, 220, 255, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(star.x, star.y, glowRadius, 0, TAU);
        ctx.fill();

        ctx.globalAlpha = alpha;
        ctx.strokeStyle = star.color;
        ctx.lineWidth = Math.max(0.7, star.r * 0.8);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(star.x - len, star.y);
        ctx.lineTo(star.x + len, star.y);
        ctx.moveTo(star.x, star.y - len * 0.92);
        ctx.lineTo(star.x, star.y + len * 0.92);
        ctx.stroke();

        // small diagonal rays make it read as a soft sparkle
        ctx.globalAlpha = alpha * 0.5;
        ctx.lineWidth = Math.max(0.55, star.r * 0.5);
        const diag = len * 0.42;
        ctx.beginPath();
        ctx.moveTo(star.x - diag, star.y - diag);
        ctx.lineTo(star.x + diag, star.y + diag);
        ctx.moveTo(star.x + diag, star.y - diag);
        ctx.lineTo(star.x - diag, star.y + diag);
        ctx.stroke();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, TAU);
      ctx.fill();
    }

    drawShootingStar() {
      const s = this.shootingStar;
      if (!s) return;
      const { ctx } = this;
      const progress = s.age / s.life;
      const fade = Math.sin(Math.PI * progress);
      const x = s.x + s.vx * s.age;
      const y = s.y + s.vy * s.age;
      const tailX = x - s.vx * 12;
      const tailY = y - s.vy * 12;
      const gradient = ctx.createLinearGradient(tailX, tailY, x, y);
      gradient.addColorStop(0, "rgba(255,255,255,0)");
      gradient.addColorStop(1, `rgba(255,246,220,${0.85 * fade})`);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    drawStatic() {
      const { ctx } = this;
      ctx.clearRect(0, 0, this.width, this.height);
      this.stars.forEach((star) => this.drawStar(star, 0.8));
      ctx.globalAlpha = 1;
    }

    frame(now) {
      const dt = Math.min((now - this.lastFrame) / 1000, 0.05);
      this.lastFrame = now;
      this.time += dt;

      const { ctx } = this;
      ctx.clearRect(0, 0, this.width, this.height);
      this.stars.forEach((star) => this.drawStar(star, this.time));

      // occasional gentle shooting star
      if (this.time > this.nextShootingStar && !this.shootingStar) {
        this.shootingStar = {
          x: rand(this.width * 0.15, this.width * 0.8),
          y: rand(this.height * 0.05, this.height * 0.35),
          vx: rand(5.5, 8.5),
          vy: rand(2.4, 4),
          age: 0,
          life: rand(34, 52),
        };
        this.nextShootingStar = this.time + rand(7, 15);
      }

      if (this.shootingStar) {
        this.shootingStar.age += dt * 60;
        this.drawShootingStar();
        if (this.shootingStar.age >= this.shootingStar.life) this.shootingStar = null;
      }

      ctx.globalAlpha = 1;
      requestAnimationFrame((t) => this.frame(t));
    }

    start() {
      if (reduceMotion) {
        this.drawStatic();
        return;
      }
      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this.frame(t));
    }
  }

  /* ========================================================================
     3 · Fireworks overlay (used at the finale)
     ======================================================================== */

  class Fireworks {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.particles = [];
      this.running = false;
      this.width = 0;
      this.height = 0;
      this.resize();
      window.addEventListener("resize", () => {
        this.resize();
        if (this.running) {
          this.particles = [];
          this.ctx.clearRect(0, 0, this.width, this.height);
        }
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    burst(xRatio = 0.5, yRatio = 0.32, options = {}) {
      if (reduceMotion) return;
      const palette = [
        "#ffe9a8", "#fff7dd", "#ffb0d4", "#d3b6ff", "#ffd078", "#ff9ec7",
      ];
      const count = options.count || 96;
      const cx = this.width * xRatio;
      const cy = this.height * yRatio;
      const power = Math.min(this.width, this.height) / 700;
      const seed = rand(0, TAU);

      // bright central flash
      this.particles.push({
        x: cx, y: cy, px: cx, py: cy, vx: 0, vy: 0,
        color: "#fffbe8", size: 5.5 * Math.max(0.8, power),
        life: 0, maxLife: 13, gravity: 0, drag: 1, sparkle: false, flash: true,
      });

      for (let i = 0; i < count; i++) {
        // ring-biased angles so the burst reads as a flower, not a blob
        const ring = Math.random() < 0.55;
        const angle = ring
          ? seed + (i / count) * TAU + rand(-0.09, 0.09)
          : Math.random() * TAU;
        const speed = (ring ? rand(3.4, 6.2) : rand(1.0, 5.4)) * power * (Math.random() < 0.16 ? 1.25 : 1);
        this.particles.push({
          x: cx, y: cy, px: cx, py: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - rand(0.1, 0.5),
          color: palette[Math.floor(Math.random() * palette.length)],
          size: rand(1.5, 3.3) * Math.max(0.8, power),
          life: 0,
          maxLife: rand(64, 128),
          gravity: rand(0.016, 0.036),
          drag: rand(0.968, 0.986),
          sparkle: Math.random() < 0.2,
        });
      }
      this.start();
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.last = performance.now();
      requestAnimationFrame((t) => this.frame(t));
    }

    frame(now) {
      const dt = clamp((now - this.last) / 16.67, 0.2, 2.2);
      this.last = now;
      const { ctx } = this;
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.lineCap = "round";

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        p.px = p.x;
        p.py = p.y;
        p.vx *= Math.pow(p.drag, dt);
        p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        const k = 1 - p.life / p.maxLife;
        if (k <= 0) {
          this.particles.splice(i, 1);
          continue;
        }

        const flicker = p.sparkle ? 0.55 + 0.45 * Math.sin(p.life * 0.9 + i) : 1;
        const alpha = clamp(k * 1.35, 0, 1) * flicker;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;

        if (p.flash) {
          const flashGradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 9 * k + 4);
          flashGradient.addColorStop(0, `rgba(255, 250, 230, ${0.9 * alpha})`);
          flashGradient.addColorStop(0.4, `rgba(255, 220, 170, ${0.34 * alpha})`);
          flashGradient.addColorStop(1, "rgba(255, 220, 170, 0)");
          ctx.fillStyle = flashGradient;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 9 * k + 4, 0, TAU);
          ctx.fill();
          continue;
        }

        // glowing trail: short streak from previous position to current
        ctx.lineWidth = p.size * (0.5 + 0.6 * k);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 10 * k;
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        // bright head
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.52, 0, TAU);
        ctx.fill();

        if (p.sparkle) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 0.95, 0, TAU);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;

      if (this.particles.length > 0) {
        requestAnimationFrame((t) => this.frame(t));
      } else {
        this.running = false;
      }
    }
  }

  /* ========================================================================
     4 · Hero typewriter
     ======================================================================== */

  function initTypewriter() {
    const el = $("[data-typewriter]");
    const hero = $("#hero");
    if (!el || !hero) return;

    const fullText = el.textContent.replace(/\s+/g, " ").trim();

    if (reduceMotion) {
      hero.classList.add("is-typed");
      return;
    }

    el.setAttribute("aria-label", fullText);
    el.textContent = "";
    el.classList.add("is-typing");

    let i = 0;
    const typeNext = () => {
      if (i >= fullText.length) {
        el.classList.remove("is-typing");
        hero.classList.add("is-typed");
        return;
      }
      const ch = fullText[i];
      el.textContent += ch;
      i += 1;
      let wait = 21;
      if (ch === "," || ch === ".") wait = 130;
      else if (ch === " ") wait = 26;
      window.setTimeout(typeNext, wait);
    };

    window.setTimeout(typeNext, 850);
  }

  /* ========================================================================
     5 · Reveal scenes on scroll
     ======================================================================== */

  function initReveals() {
    const targets = $$("[data-reveal-scene]");

    if (!("IntersectionObserver" in window)) {
      targets.forEach((t) => t.classList.add("is-inview"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-inview");
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" }
    );

    targets.forEach((t) => observer.observe(t));
  }

  /* ========================================================================
     6 · Smooth-scroll buttons
     ======================================================================== */

  function initScrollButtons() {
    $$("[data-scroll]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = $(btn.dataset.scroll);
        if (!target) return;
        target.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });
  }

  /* ========================================================================
     7 · Three wishes (rockets launch one by one)
     ======================================================================== */

  function initWishes() {
    const section = $("#wishes");
    if (!section) return;

    const rockets = [
      $(".rocket--peace", section),
      $(".rocket--success", section),
      $(".rocket--joy", section),
    ];
    const titles = $$(".wish-title", section);
    const bow = $(".rocket-bow", section);
    const sparks = [
      $(".wish-spark--1", section),
      $(".wish-spark--2", section),
      $(".wish-spark--3", section),
    ];

    let timers = [];
    let played = false;

    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    };

    const reset = () => {
      clearTimers();
      played = false;
      rockets.forEach((rocket) => rocket && rocket.classList.remove("is-launched"));
      $$(".rocket-string", section).forEach((s) => s.classList.remove("is-gone"));
      titles.forEach((t) => t.classList.remove("is-active"));
      sparks.forEach((s) => s && s.classList.remove("is-on"));
      if (bow) bow.classList.remove("is-gone");
    };

    const launch = (i) => {
      const rocket = rockets[i];
      if (rocket) {
        rocket.classList.remove("is-launched");
        // restart the CSS animation reliably
        void rocket.getBoundingClientRect();
        rocket.classList.add("is-launched");
      }

      $$(".rocket-string--" + i, section).forEach((s) => s.classList.add("is-gone"));

      titles.forEach((t, index) => t.classList.toggle("is-active", index === i));

      const spark = sparks[i];
      if (spark) {
        spark.classList.remove("is-on");
        void spark.offsetWidth;
        spark.classList.add("is-on");
      }

      if (i === 2 && bow) {
        timers.push(window.setTimeout(() => bow.classList.add("is-gone"), 320));
      }
    };

    const play = () => {
      if (played || reduceMotion) return;
      played = true;
      timers.push(window.setTimeout(() => launch(0), 520));
      timers.push(window.setTimeout(() => launch(1), 2300));
      timers.push(window.setTimeout(() => launch(2), 4050));
    };

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
          play();
        } else if (!entry.isIntersecting) {
          window.setTimeout(() => {
            // only reset if we've actually scrolled away from the section
            const rect = section.getBoundingClientRect();
            if (rect.bottom <= 0 || rect.top >= window.innerHeight) reset();
          }, 650);
        }
      },
      { threshold: [0, 0.2, 0.55, 0.7] }
    );

    observer.observe(section);
  }

  /* ========================================================================
     8 · Promise cards (auto-cycling)
     ======================================================================== */

  function initPromises() {
    const section = $("#promises");
    const cards = $$(".promise-card", section);
    if (!section || cards.length < 2) return;

    let current = 0;
    let interval = null;
    let leavingTimer = null;

    const show = (next) => {
      if (next === current) return;
      const previous = cards[current];
      previous.classList.remove("is-active");
      previous.classList.add("is-leaving");
      clearTimeout(leavingTimer);
      leavingTimer = window.setTimeout(() => previous.classList.remove("is-leaving"), 650);

      current = next;
      cards[current].classList.remove("is-leaving");
      cards[current].classList.add("is-active");
    };

    const start = () => {
      if (interval || reduceMotion) return;
      interval = window.setInterval(() => {
        show((current + 1) % cards.length);
      }, 2200);
    };

    const stop = () => {
      clearInterval(interval);
      interval = null;
    };

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.25) start();
          else if (!entry.isIntersecting) stop();
        });
      },
      { threshold: [0, 0.25, 0.5] }
    );

    observer.observe(section);
  }

  /* ========================================================================
     9 · Memories — scroll-driven polaroid story
     ======================================================================== */

  function initMemories() {
    const section = $("#memories");
    const sticky = $(".memories__sticky", section);
    const stage = $("#memory-stage", section);
    const polaroids = $$(".polaroid", stage);
    if (!section || !sticky || !stage || polaroids.length === 0) return;

    const WINDOWS = [
      [0.04, 0.37],
      [0.37, 0.68],
      [0.68, 1.0001],
    ];

    let geometry = null;
    let ticking = false;

    const measure = () => {
      const stageH = stage.clientHeight || 420;
      const viewW = window.innerWidth;
      const baseW = polaroids[0].offsetWidth || 116;
      const baseH = polaroids[0].offsetHeight || 137;
      const unit = baseW / 116; // 1 on phones, grows on wider screens
      const zoom = Math.max(1.65, Math.min(2.45, (viewW - 42) / baseW, (stageH * 0.82) / baseH));
      const compact = viewW < 700 || stageH < 430;
      const stackY = compact
        ? stageH < 430
          ? clamp(stageH * 0.26, 46, 118)
          : 118
        : clamp(stageH * 0.3, 128, 190);
      const gapX = viewW < 390 ? 52 : 62 * unit;
      const fan = 14 * unit;

      geometry = { stageH, zoom, stackY, gapX, bigY: 6, fan, baseW, baseH };
    };

    const apply = (progress) => {
      if (!geometry) measure();
      const { zoom, stackY, gapX, bigY, fan } = geometry;
      const p = clamp(progress, 0, 1);

      // Which polaroid is currently "on stage"?
      let active = -1;
      for (let i = 0; i < WINDOWS.length; i++) {
        if (p >= WINDOWS[i][0] && p < WINDOWS[i][1]) {
          active = i;
          break;
        }
      }

      let hide = 0;
      let zoomAmount = 0;
      let t = 0;

      if (active >= 0) {
        const [start, end] = WINDOWS[active];
        t = clamp((p - start) / (end - start), 0, 1);
        zoomAmount = smoothstep(0.18, 0.42, t) * (1 - smoothstep(0.68, 0.88, t));
        hide = smoothstep(0.17, 0.42, t) * (1 - smoothstep(0.7, 0.9, t));
      }

      sticky.style.setProperty("--mem-hide", hide.toFixed(3));

      polaroids.forEach((card, i) => {
        // In the small stack, photos fan around the centre for the number visible so far.
        const visibleCount = active < 0 ? 0 : active + 1;
        const slot = visibleCount > 1 ? i - (visibleCount - 1) / 2 : 0;
        const xSmall = slot * gapX;
        const ySmall = stackY - Math.abs(slot) * fan;
        let rotSmall = slot * 12;
        if (active === 2 && i === 1) rotSmall = 2; // tiny imperfect tilt for the middle photo

        let x = xSmall;
        let y = ySmall;
        let rot = rotSmall;
        let scale = 1;
        let opacity = 0;

        if (i === active) {
          x = lerp(xSmall, 0, zoomAmount);
          y = lerp(ySmall, bigY, zoomAmount);
          rot = lerp(rotSmall, 0, zoomAmount);
          scale = lerp(1, zoom, zoomAmount);
          opacity = 1;
        } else if (i < active) {
          opacity = 1 - hide;
        }

        card.style.opacity = opacity.toFixed(3);
        card.style.transform =
          `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) ` +
          `rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        card.style.zIndex = i === active ? (zoomAmount > 0.04 ? "7" : "4") : String(2 + i);
        card.classList.toggle("is-big", i === active && zoomAmount > 0.32);
      });
    };

    const getProgress = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return 1;
      return clamp(-rect.top / total, 0, 1);
    };

    const update = () => {
      ticking = false;
      apply(getProgress());
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    measure();
    apply(reduceMotion ? 1 : getProgress());

    if (reduceMotion) {
      // Static final stack; re-measure if the viewport changes.
      let resizeTimer;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          measure();
          apply(1);
        }, 150);
      });
      return;
    }

    window.addEventListener("scroll", onScroll, { passive: true });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        update();
      }, 120);
    });

    // If fonts or images settle after load, re-measure once.
    window.addEventListener("load", () => {
      measure();
      update();
    });
  }

  /* ========================================================================
     10 · Finale — timed poem, message + fireworks
     ======================================================================== */

  let fireworks = null;

  function initFinale() {
    const section = $("#finale");
    if (!section) return;

    let timers = [];
    let played = false;
    let resetTimer = null;

    const clearTimers = () => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
    };

    const reset = () => {
      clearTimers();
      played = false;
      section.classList.remove("is-playing", "is-poem-out", "is-stack-in");
    };

    const play = () => {
      if (played || reduceMotion) return;
      played = true;
      section.classList.add("is-playing");

      // poem lines finish around 2.5s, then float away
      timers.push(
        window.setTimeout(() => {
          section.classList.add("is-poem-out");
        }, 3050)
      );

      // final message starts appearing, plus celebratory fireworks
      timers.push(
        window.setTimeout(() => {
          section.classList.add("is-stack-in");
          if (fireworks) {
            fireworks.burst(0.26, 0.3, { count: 104, palette: ["#ffe9a8", "#fff7dd", "#ffc2dd", "#e6d1ff"] });
            fireworks.burst(0.74, 0.26, { count: 92, palette: ["#ffcf7c", "#fff3d0", "#ffb0d4", "#d7b8ff"] });
          }
        }, 3280)
      );

      timers.push(
        window.setTimeout(() => {
          if (fireworks) {
            fireworks.burst(0.5, 0.19, { count: 116, palette: ["#ffe3a1", "#ffd0e4", "#fff4dc", "#c8adff", "#ffd078"] });
          }
        }, 4500)
      );

      timers.push(
        window.setTimeout(() => {
          if (fireworks) {
            fireworks.burst(0.16, 0.2, { count: 78, palette: ["#ffd8ec", "#fff1c9", "#cdb4ff"] });
          }
        }, 5700)
      );

      timers.push(
        window.setTimeout(() => {
          if (fireworks) {
            fireworks.burst(0.84, 0.19, { count: 78, palette: ["#ffe9a8", "#ffbfdc", "#e0c8ff"] });
          }
        }, 6900)
      );
    };

    if (reduceMotion || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            clearTimeout(resetTimer);
            play();
          } else if (!entry.isIntersecting) {
            // Replay the moment if she scrolls all the way back up and returns later.
            resetTimer = window.setTimeout(() => {
              const rect = section.getBoundingClientRect();
              if (rect.top >= window.innerHeight || rect.bottom <= 0) reset();
            }, 700);
          }
        });
      },
      { threshold: [0, 0.25, 0.55] }
    );

    observer.observe(section);
  }

  /* ========================================================================
     Boot
     ======================================================================== */

  function boot() {
    applySettings();

    const starCanvas = $("#starfield");
    if (starCanvas) {
      const starfield = new Starfield(starCanvas);
      starfield.start();
    }

    const fireworkCanvas = $("#fireworks");
    if (fireworkCanvas) {
      fireworks = new Fireworks(fireworkCanvas);
    }

    initReveals();
    initScrollButtons();
    initTypewriter();
    initWishes();
    initPromises();
    initMemories();
    initFinale();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  // If the visitor changes their reduced-motion setting, a reload keeps everything consistent.
  reduceMotionQuery.addEventListener?.("change", () => {
    reduceMotion = reduceMotionQuery.matches;
  });
})();
