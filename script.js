document.addEventListener("DOMContentLoaded", () => {
  const heroCanvas = document.getElementById("heroCanvas");
  const heroProgressBar = document.getElementById("heroProgressBar");
  const heroSection = document.getElementById("hero");

  const frameTimeStamps = [
    "0.00s",
    "0.25s",
    "0.50s",
    "0.75s",
    "1.00s",
    "1.25s",
    "1.50s",
    "1.75s",
    "2.00s",
    "2.25s",
    "2.50s",
    "2.75s",
    "3.00s",
    "3.25s",
    "3.50s",
    "3.75s",
    "4.00s",
    "4.25s",
    "4.50s",
    "4.75s",
    "5.00s",
    "5.25s",
    "5.50s",
    "5.75s",
    "6.00s",
    "6.25s",
    "6.50s",
    "6.75s",
    "7.00s",
    "7.25s",
    "7.50s",
    "7.75s",
  ];

  const HERO_TOTAL_FRAMES = 32;

  function getFrameSrc(index) {
    const i = Math.min(Math.max(index, 0), HERO_TOTAL_FRAMES - 1);
    const frameNumber = (i + 1).toString().padStart(4, "0");
    const ts = frameTimeStamps[i];
    return `frames/frame_${frameNumber}_${ts}.png`;
  }

  function isHeroScrubEnabled() {
    return Boolean(heroCanvas && heroSection);
  }

  function clamp(n, min, max) {
    return Math.min(Math.max(n, min), max);
  }

  function setupHeroScrub() {
    if (!isHeroScrubEnabled()) return;

    const ctx = heroCanvas.getContext("2d", {
      alpha: false,
      desynchronized: true,
    });
    const images = new Array(HERO_TOTAL_FRAMES);
    let readyCount = 0;
    let lastRendered = -1;
    let rafId = 0;

    function preload() {
      for (let i = 0; i < HERO_TOTAL_FRAMES; i++) {
        const img = new Image();
        img.decoding = "async";
        img.loading = "eager";
        img.src = getFrameSrc(i);
        img.onload = () => {
          readyCount++;
          if (readyCount === 1) {
            render(0);
          }
        };
        images[i] = img;
      }
    }

    function resizeCanvasToDisplaySize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = heroCanvas.getBoundingClientRect();
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      if (heroCanvas.width !== w || heroCanvas.height !== h) {
        heroCanvas.width = w;
        heroCanvas.height = h;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    function drawCover(img) {
      const cw = heroCanvas.width;
      const ch = heroCanvas.height;
      const iw = img.naturalWidth || img.width;
      const ih = img.naturalHeight || img.height;
      if (!iw || !ih) return;

      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      const dx = (cw - dw) / 2;
      const dy = (ch - dh) / 2;

      ctx.drawImage(img, dx, dy, dw, dh);
    }

    function render(frameIndex) {
      const i = clamp(frameIndex, 0, HERO_TOTAL_FRAMES - 1);
      if (i === lastRendered) return;
      const img = images[i];
      if (!img || !img.complete) return;
      lastRendered = i;

      resizeCanvasToDisplaySize();
      ctx.fillStyle = "#060b08";
      ctx.fillRect(0, 0, heroCanvas.width, heroCanvas.height);
      drawCover(img);

      if (heroProgressBar) {
        heroProgressBar.style.width = `${((i + 1) / HERO_TOTAL_FRAMES) * 100}%`;
      }
    }

    function getHeroProgress() {
      const rect = heroSection.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) return 0;
      return clamp(-rect.top / scrollable, 0, 1);
    }

    function tick() {
      rafId = 0;
      const p = getHeroProgress();
      const targetFrame = Math.round(p * (HERO_TOTAL_FRAMES - 1));
      render(targetFrame);
    }

    function requestTick() {
      if (rafId) return;
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("scroll", requestTick, { passive: true });
    window.addEventListener("resize", () => {
      lastRendered = -1;
      requestTick();
    });

    preload();
    requestTick();
  }

  setupHeroScrub();

  // Navbar Scroll Effect
  const navbar = document.getElementById("navbar");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  // Mobile Menu Toggle (Simple implementation)
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");

  // Note: In a real implementation we would toggle a class to show/hide the menu
  // For now, let's just log it or add a simple toggle if CSS supported it
  // Adding a 'active' class to navbar to potentially show mobile menu
  hamburger.addEventListener("click", () => {
    // Simple toggle for demonstration - typically this would toggle a mobile specific menu container
    alert("Mobile menu would open here! (Responsive design implementation)");
  });

  // Add to Cart Interaction
  const addToCartButtons = document.querySelectorAll(".btn-add");
  const cartCount = document.querySelector(".cart-count");
  let count = 0;

  addToCartButtons.forEach((button) => {
    button.addEventListener("click", function () {
      // Animation feedback
      const originalText = this.innerText;
      this.innerText = "Added!";
      this.style.backgroundColor = "var(--color-secondary)";
      this.style.color = "var(--color-primary)";

      count++;
      cartCount.innerText = count;

      // Reset button after 2 seconds
      setTimeout(() => {
        this.innerText = originalText;
        this.style.backgroundColor = "";
        this.style.color = "";
      }, 2000);
    });
  });

  // Smooth Scroll for Anchors
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
        });
      }
    });
  });

  // Scroll Animation Observer
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target); // Only animate once
      }
    });
  }, observerOptions);

  // Elements to animate
  const animateElements = document.querySelectorAll(
    ".promise-card, .product-card, .seasonal-content, .about-content, .about-image, .testimonial-card, .section-header",
  );

  animateElements.forEach((el) => {
    el.classList.add("fade-in-section");
    observer.observe(el);
  });

  // Newsletter Form
  const newsletterForm = document.querySelector(".newsletter-form");
  newsletterForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector("input").value;
    if (email) {
      alert(`Thank you for subscribing with ${email}!`);
      newsletterForm.reset();
    }
  });
});
