/**
 * Fortuna Argatech - Main JavaScript
 * Modern, performant interactions for IoT industrial website
 */

(function () {
  "use strict";

  // ============================================
  // DOM Elements
  // ============================================
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");
  const siteHeader = document.querySelector("[data-site-header]");

  // ============================================
  // Header Scroll State
  // ============================================
  let lastScrollY = 0;
  let ticking = false;

  function updateHeaderState() {
    if (!siteHeader) return;

    const currentScrollY = window.scrollY;
    
    // Add scrolled state for background change
    siteHeader.classList.toggle("is-scrolled", currentScrollY > 8);
    
    // Optional: Hide header on scroll down, show on scroll up (for mobile)
    if (window.innerWidth < 1024) {
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        siteHeader.classList.add("is-hidden");
      } else {
        siteHeader.classList.remove("is-hidden");
      }
    } else {
      siteHeader.classList.remove("is-hidden");
    }
    
    lastScrollY = currentScrollY;
    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateHeaderState);
      ticking = true;
    }
  }

  updateHeaderState();
  window.addEventListener("scroll", onScroll, { passive: true });

  // ============================================
  // Mobile Navigation
  // ============================================
  if (mobileToggle && mobileNav) {
    const setMobileNavState = (isExpanded) => {
      mobileToggle.setAttribute("aria-expanded", String(isExpanded));
      mobileNav.classList.toggle("hidden", !isExpanded);
      
      // Prevent body scroll when nav is open
      document.body.classList.toggle("overflow-hidden", isExpanded);
      document.body.classList.toggle("lg:overflow-auto", isExpanded);
    };

    mobileToggle.addEventListener("click", () => {
      const isExpanded = mobileToggle.getAttribute("aria-expanded") === "true";
      setMobileNavState(!isExpanded);
    });

    // Close nav when clicking links
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileNavState(false));
    });

    // Close nav on escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        setMobileNavState(false);
      }
    });

    // Close nav on resize to desktop
    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1024) {
        setMobileNavState(false);
      }
    }, { passive: true });
  }

  // ============================================
  // Smooth Scroll for Anchor Links
  // ============================================
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#" || targetId === "#main-content") return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerHeight = siteHeader ? siteHeader.offsetHeight : 0;
        const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
        
        window.scrollTo({
          top: targetPosition,
          behavior: "smooth"
        });
        
        // Update URL without triggering scroll
        history.pushState(null, null, targetId);
      }
    });
  });

  // ============================================
  // Back to Top Button
  // ============================================
  const backToTopButton = document.createElement("button");
  backToTopButton.innerHTML = `
    <svg class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
    </svg>
  `;
  backToTopButton.className = "back-to-top";
  backToTopButton.setAttribute("aria-label", "Kembali ke atas");
  backToTopButton.setAttribute("type", "button");
  document.body.appendChild(backToTopButton);

  function toggleBackToTop() {
    backToTopButton.classList.toggle("is-visible", window.scrollY > 400);
  }

  toggleBackToTop();
  window.addEventListener("scroll", toggleBackToTop, { passive: true });

  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ============================================
  // Reveal Animations (Intersection Observer)
  // ============================================
  const revealTargets = [...document.querySelectorAll("[data-reveal]")];

  // Set staggered delays
  revealTargets.forEach((el, index) => {
    el.style.setProperty("--reveal-delay", `${Math.min(index * 45, 360)}ms`);
  });

  // Fallback for older browsers
  if (!("IntersectionObserver" in window)) {
    revealTargets.forEach((el) => el.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { 
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
      }
    );

    revealTargets.forEach((el) => revealObserver.observe(el));
  }

  // ============================================
  // Lazy Load Images
  // ============================================
  if ("loading" in HTMLImageElement.prototype) {
    // Native lazy loading supported
    document.querySelectorAll('img[data-src]').forEach((img) => {
      img.src = img.dataset.src;
      img.removeAttribute("data-src");
    });
  } else if ("IntersectionObserver" in window) {
    // Fallback to IntersectionObserver
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute("data-src");
          imageObserver.unobserve(img);
        }
      });
    });

    document.querySelectorAll('img[data-src]').forEach((img) => {
      imageObserver.observe(img);
    });
  }

  // ============================================
  // External Links - Open in New Tab
  // ============================================
  document.querySelectorAll('a[href^="http"]').forEach((link) => {
    if (!link.hostname.includes(window.location.hostname)) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });

  // ============================================
  // Focus Visible Polyfill (for keyboard navigation)
  // ============================================
  document.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      document.body.classList.add("user-is-tabbing");
    }
  });

  document.addEventListener("mousedown", () => {
    document.body.classList.remove("user-is-tabbing");
  });

  // ============================================
  // Copy Code Blocks (if any)
  // ============================================
  document.querySelectorAll("pre code").forEach((codeBlock) => {
    const copyButton = document.createElement("button");
    copyButton.className = "code-copy-btn";
    copyButton.textContent = "Copy";
    copyButton.setAttribute("type", "button");
    
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(codeBlock.textContent);
        copyButton.textContent = "Copied!";
        setTimeout(() => {
          copyButton.textContent = "Copy";
        }, 2000);
      } catch (err) {
        copyButton.textContent = "Failed";
      }
    });
    
    const pre = codeBlock.parentElement;
    pre.style.position = "relative";
    pre.appendChild(copyButton);
  });

  // ============================================
  // Print Optimization
  // ============================================
  window.addEventListener("beforeprint", () => {
    // Expand all collapsed sections before printing
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      el.classList.add("is-visible");
    });
  });

  // ============================================
  // Performance: Report Web Vitals (optional)
  // ============================================
  if ("PerformanceObserver" in window) {
    // Log Largest Contentful Paint
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log("[Performance] LCP:", Math.round(lastEntry.startTime), "ms");
      });
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
    } catch (e) {
      // Not supported
    }
  }

  // ============================================
  // Service Worker Registration
  // ============================================
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("[SW] Registered:", registration.scope);
          
          // Check for updates
          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                // New content available, show refresh prompt if needed
                console.log("[SW] New content available");
              }
            });
          });
        })
        .catch((error) => {
          console.log("[SW] Registration failed:", error);
        });
    });
  }

  // ============================================
  // Console Branding
  // ============================================
  console.log(
    "%c⚡ Fortuna Argatech",
    "font-size: 24px; font-weight: bold; color: #0284c7;"
  );
  console.log(
    "%cIndustrial IoT & Telemetry Solutions",
    "font-size: 12px; color: #64748b;"
  );
  console.log(
    "%chttps://fortunaargatech.com",
    "font-size: 11px; color: #0284c7;"
  );

})();
