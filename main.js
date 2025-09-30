// Lenis + GSAP (parallax up, side reveals, LIGHTS, magnetic hovers)
window.addEventListener("DOMContentLoaded", () => {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* -------- GLOBAL CURSOR SPOTLIGHT LAYER -------- */
  const cursorLayer = document.createElement("div");
  cursorLayer.className = "cursor-light";
  document.body.appendChild(cursorLayer);
  const updateCursor = (e) => {
    cursorLayer.style.setProperty("--lx", e.clientX + "px");
    cursorLayer.style.setProperty("--ly", e.clientY + "px");
  };
  window.addEventListener("mousemove", updateCursor, { passive: true });

  /* -------- HERO LIGHT BEAMS -------- */
  const hero = document.querySelector(".hero");
  if (hero) {
    const beams = document.createElement("div");
    beams.className = "beams";
    const b1 = document.createElement("div");
    b1.className = "beam b1";
    const b2 = document.createElement("div");
    b2.className = "beam b2";
    beams.append(b1, b2);
    hero.prepend(beams);
  }

  /* ------------------- Lenis (smooth scroll) ------------------- */
  let lenis;
  if (!prefersReduced && window.Lenis) {
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => 1 - Math.pow(1 - t, 2),
      smoothWheel: true,
      smoothTouch: false,
    });
    const raf = (t) => (lenis.raf(t), requestAnimationFrame(raf));
    requestAnimationFrame(raf);
  }

  /* ------------------- GSAP ------------------- */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  if (lenis) {
    ScrollTrigger.scrollerProxy(document.body, {
      scrollTop(v) {
        return arguments.length
          ? lenis.scrollTo(v, { immediate: true })
          : lenis.scroll;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: innerWidth, height: innerHeight };
      },
    });
    lenis.on("scroll", ScrollTrigger.update);
    ScrollTrigger.addEventListener("refresh", () => lenis.update());
  }

  /* -------- Parallax Up (rise) -------- */
  if (!prefersReduced) {
    gsap.utils.toArray("[data-parallax]").forEach((el) => {
      const speed = parseFloat(el.getAttribute("data-speed") || "0.25");
      gsap.fromTo(
        el,
        { yPercent: speed * 20 },
        {
          yPercent: speed * -20,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    });
  }

  /* -------- Directional reveals -------- */
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    if (prefersReduced) {
      el.style.opacity = 1;
      el.style.transform = "none";
      return;
    }
    const dir = (el.getAttribute("data-reveal") || "up").toLowerCase();
    let from = { opacity: 0, y: 18, x: 0 };
    if (dir === "left") from = { opacity: 0, x: -32 };
    if (dir === "right") from = { opacity: 0, x: 32 };
    if (dir === "top") from = { opacity: 0, y: -18 };
    gsap.fromTo(el, from, {
      opacity: 1,
      x: 0,
      y: 0,
      duration: 0.7,
      ease: "power2.out",
      clearProps: "transform",
      scrollTrigger: { trigger: el, start: "top 82%", once: true },
    });
  });

  /* -------- Hero beams ambient breathing -------- */
  if (!prefersReduced) {
    gsap.utils.toArray(".beam").forEach((b, i) => {
      gsap.fromTo(
        b,
        { opacity: 0, yPercent: 10 },
        {
          opacity: 0.35,
          yPercent: -6,
          duration: 3 + i,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        }
      );
    });
  }

  /* -------- Magnetic hover (buttons/cards/tiles) -------- */
  if (!prefersReduced) {
    const magnets = document.querySelectorAll(
      ".btn-jet, .card, .tile, .btn-plain"
    );
    magnets.forEach((el) => {
      const qx = gsap.quickTo(el, "x", { duration: 0.25, ease: "power3.out" });
      const qy = gsap.quickTo(el, "y", { duration: 0.25, ease: "power3.out" });
      const max = 8;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        qx(gsap.utils.clamp(-1, 1, dx) * max);
        qy(gsap.utils.clamp(-1, 1, dy) * max);
      });
      el.addEventListener("mouseleave", () => {
        qx(0);
        qy(0);
      });
    });
  }

  /* -------- Tile ripple coords -------- */
  document.querySelectorAll(".tile").forEach((tile) => {
    tile.addEventListener("mousemove", (e) => {
      const r = tile.getBoundingClientRect();
      tile.style.setProperty("--x", `${e.clientX - r.left}px`);
      tile.style.setProperty("--y", `${e.clientY - r.top}px`);
    });
  });

  /* -------- Stage glows follow -------- */
  const stage = document.getElementById("stage");
  if (stage && !prefersReduced) {
    const glows = stage.querySelectorAll(".g");
    const anims = [...glows].map((g, i) => ({
      x: gsap.quickTo(g, "x", {
        duration: 0.25 + i * 0.05,
        ease: "power3.out",
      }),
      y: gsap.quickTo(g, "y", {
        duration: 0.25 + i * 0.05,
        ease: "power3.out",
      }),
    }));
    stage.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left - 210;
      const y = e.clientY - r.top - 210;
      glows.forEach((g, i) => {
        g.style.opacity = "1";
        anims[i].x(x * (0.5 + i * 0.2));
        anims[i].y(y * (0.5 + i * 0.2));
      });
    });
    stage.addEventListener("mouseleave", () =>
      glows.forEach((g) => (g.style.opacity = "0"))
    );
  }

  /* -------- Button micro-press -------- */
  document.querySelectorAll(".btn-jet, .btn-plain").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (prefersReduced) return;
      gsap.fromTo(
        btn,
        { y: 0, scale: 1 },
        {
          y: 2,
          scale: 0.995,
          yoyo: true,
          repeat: 1,
          duration: 0.1,
          ease: "power2.inOut",
        }
      );
    });
  });

  ScrollTrigger.refresh();
});
