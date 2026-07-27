(() => {
  const WA = "5563974002355";
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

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

  // Active nav by filename
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav__menu a").forEach((link) => {
    const href = (link.getAttribute("href") || "").toLowerCase();
    if (href === page || (page === "" && href === "index.html")) {
      link.classList.add("is-active");
    }
  });

  // Catalog filters
  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const products = Array.from(document.querySelectorAll("[data-category]"));
  if (filterBtns.length && products.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        products.forEach((product) => {
          const cats = (product.getAttribute("data-category") || "").split(/\s+/);
          const show = filter === "todos" || cats.includes(filter);
          product.hidden = !show;
        });
      });
    });
  }

  // WhatsApp helper for catalog buttons with data-wa-text
  document.querySelectorAll("[data-wa-text]").forEach((btn) => {
    const text = btn.getAttribute("data-wa-text") || "";
    btn.setAttribute("href", `https://wa.me/${WA}?text=${encodeURIComponent(text)}`);
    btn.setAttribute("target", "_blank");
    btn.setAttribute("rel", "noopener noreferrer");
  });

  // Carousel
  const root = document.querySelector("[data-carousel]");
  if (root) {
    const slides = Array.from(root.querySelectorAll(".carousel__slide"));
    const dotsWrap = root.querySelector("[data-dots]");
    let index = 0;
    let timer;

    slides.forEach((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Ir para slide ${i + 1}`);
      if (i === 0) dot.classList.add("is-active");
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
      timer = setInterval(() => goTo(index + 1), 5000);
    }

    root.querySelectorAll("[data-dir]").forEach((btn) => {
      btn.addEventListener("click", () => {
        goTo(index + (btn.getAttribute("data-dir") === "next" ? 1 : -1));
      });
    });

    let touchX = 0;
    root.addEventListener("touchstart", (e) => {
      touchX = e.changedTouches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
    }, { passive: true });

    restart();
  }

  // Videos
  const videoCards = Array.from(document.querySelectorAll("[data-video]"));
  videoCards.forEach((card) => {
    const playBtn = card.querySelector(".video-card__play");
    const video = card.querySelector("video");
    if (!playBtn || !video) return;

    playBtn.addEventListener("click", async () => {
      videoCards.forEach((other) => {
        if (other === card) return;
        other.classList.remove("is-playing");
        other.querySelector("video")?.pause();
      });
      card.classList.add("is-playing");
      try { await video.play(); } catch (_) {}
    });

    video.addEventListener("ended", () => card.classList.remove("is-playing"));
  });
})();
