(() => {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Promo bar
  const promoBar = document.getElementById("promo-bar");
  const promoClose = document.getElementById("promo-bar-close");
  if (promoBar && promoClose) {
    if (sessionStorage.getItem("fivebio-promo-closed") === "1") {
      promoBar.classList.add("is-hidden");
    }
    promoClose.addEventListener("click", () => {
      promoBar.classList.add("is-hidden");
      sessionStorage.setItem("fivebio-promo-closed", "1");
    });
  }

  // Mobile nav
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      menu.classList.toggle("is-open", !open);
    });

    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        toggle.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      });
    });
  }

  // Sticky header offset helper for hash links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const id = anchor.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      const header = document.querySelector(".site-header");
      const offset = (header?.offsetHeight || 0) + 8;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: "smooth" });
    });
  });

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 5, 4) * 80}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  // Carousel
  function initCarousel(name) {
    const root = document.querySelector(`[data-carousel="${name}"]`);
    if (!root) return;

    const slides = Array.from(root.querySelectorAll(".carousel__slide"));
    const dotsWrap = root.querySelector("[data-dots]");
    const controls = document.querySelector(`[data-carousel-controls="${name}"]`);
    let index = slides.findIndex((s) => s.classList.contains("is-active"));
    if (index < 0) index = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir para slide ${i + 1}`);
      if (i === index) dot.classList.add("is-active");
      dot.addEventListener("click", () => goTo(i));
      dotsWrap?.appendChild(dot);
    });

    const dots = Array.from(dotsWrap?.querySelectorAll("button") || []);

    function goTo(next) {
      slides[index]?.classList.remove("is-active");
      dots[index]?.classList.remove("is-active");
      index = (next + slides.length) % slides.length;
      slides[index]?.classList.add("is-active");
      dots[index]?.classList.add("is-active");
      restart();
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => goTo(index + 1), 5200);
    }

    controls?.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = btn.getAttribute("data-dir") === "next" ? 1 : -1;
        goTo(index + dir);
      });
    });

    root.addEventListener("mouseenter", () => clearInterval(timer));
    root.addEventListener("mouseleave", restart);

    let touchX = 0;
    root.addEventListener(
      "touchstart",
      (e) => {
        touchX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    root.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
      },
      { passive: true }
    );

    restart();
  }

  initCarousel("apresentacao");

  // Campanhas tabs
  const tabs = Array.from(document.querySelectorAll(".campanha-tab"));
  const panels = Array.from(document.querySelectorAll(".campanha-panel"));

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-campanha");
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((panel) => {
        const active = panel.getAttribute("data-panel") === key;
        panel.classList.toggle("is-active", active);
        panel.hidden = !active;
      });
    });
  });

  // Videos: play on demand, pause others
  const videoCards = Array.from(document.querySelectorAll("[data-video]"));

  videoCards.forEach((card) => {
    const playBtn = card.querySelector(".video-card__play");
    const video = card.querySelector("video");
    if (!playBtn || !video) return;

    playBtn.addEventListener("click", async () => {
      videoCards.forEach((other) => {
        if (other === card) return;
        const otherVideo = other.querySelector("video");
        other.classList.remove("is-playing");
        if (otherVideo) {
          otherVideo.pause();
        }
      });

      card.classList.add("is-playing");
      try {
        await video.play();
      } catch (_) {
        // user gesture / autoplay policies
      }
    });

    video.addEventListener("ended", () => {
      card.classList.remove("is-playing");
    });
  });
})();
