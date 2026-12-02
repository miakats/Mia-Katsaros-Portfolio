// ===== Mia Katsaros — site behavior =====

// Email and Formspree ID come from Site settings (content/settings.json), via <body data-...>.
// If the Formspree ID is empty, the contact form opens the visitor's email app instead.

document.addEventListener("DOMContentLoaded", () => {
  const FORMSPREE_ID = document.body.dataset.formspree || "";
  const CONTACT_EMAIL = document.body.dataset.email || "";

  // Footer year
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        document.body.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Home: solid header after scrolling past the top of the hero
  const header = document.querySelector(".site-header");
  if (document.body.classList.contains("home") && header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Home: hero video pause/play (also respects reduced-motion)
  const video = document.querySelector(".hero video");
  const vToggle = document.querySelector(".video-toggle");
  if (video) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Choose 1080p only for large screens (desktop/laptop) on a fast connection; phones get 720p
    if (video.dataset.srcSd) {
      const conn = navigator.connection || {};
      const screenPx = Math.max(screen.width || 0, screen.height || 0, window.innerWidth) * (window.devicePixelRatio || 1);
      const bigScreen = window.innerWidth >= 1024 && screenPx >= 1700;
      const fastNet = !conn.saveData && !/(^|-)(2g|3g)$/.test(conn.effectiveType || "");
      video.src = bigScreen && fastNet ? video.dataset.srcHd : video.dataset.srcSd;
      if (!reduce) video.play().catch(() => {}); // muted autoplay; ignore if the browser blocks it
    }

    const setIcon = () => {
      if (!vToggle) return;
      vToggle.innerHTML = video.paused
        ? '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'
        : '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z"/></svg>';
      vToggle.setAttribute("aria-label", video.paused ? "Play background video" : "Pause background video");
    };
    if (reduce) video.pause();
    video.addEventListener("play", setIcon);
    video.addEventListener("pause", setIcon);
    if (vToggle) vToggle.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
    setIcon();
  }

  // Fade-in on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }),
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Photo lightbox
  const lb = document.querySelector(".lightbox");
  const triggers = [...document.querySelectorAll("[data-full]")];
  if (lb && triggers.length && typeof lb.showModal === "function") {
    const img = lb.querySelector("img");
    let i = 0;
    const show = (n) => {
      i = (n + triggers.length) % triggers.length;
      img.src = triggers[i].dataset.full;
      img.alt = triggers[i].querySelector("img")?.alt || "";
    };
    triggers.forEach((t, n) => t.addEventListener("click", () => { show(n); lb.showModal(); }));
    lb.querySelector(".lb-close").addEventListener("click", () => lb.close());
    lb.querySelector(".lb-prev").addEventListener("click", () => show(i - 1));
    lb.querySelector(".lb-next").addEventListener("click", () => show(i + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(i - 1);
      if (e.key === "ArrowRight") show(i + 1);
    });
  }

  // Copy email button
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        const old = btn.textContent;
        btn.textContent = btn.dataset.copied || "Copied";
        setTimeout(() => (btn.textContent = old), 1600);
      } catch { /* clipboard unavailable; the email link still works */ }
    });
  });

  // Contact form
  const form = document.querySelector("#contact-form");
  if (form) {
    const status = form.querySelector(".form-status");
    const btn = form.querySelector("button[type=submit]");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (form._gotcha && form._gotcha.value) return; // spam trap
      const data = new FormData(form);

      if (!FORMSPREE_ID) {
        // Fallback: open the visitor's email app with the message filled in
        const subject = `Website inquiry from ${data.get("name")}`;
        const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
        window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        return;
      }

      btn.disabled = true;
      status.className = "form-status";
      status.textContent = form.dataset.sending || "Sending…";
      try {
        const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
          method: "POST",
          body: data,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        status.classList.add("ok");
        status.textContent = form.dataset.thanks || "Thank you! Your message was sent.";
      } catch {
        status.classList.add("err");
        status.textContent = (form.dataset.error || "Something went wrong. Please email me directly at") + " ";
        const a = document.createElement("a");
        a.href = `mailto:${CONTACT_EMAIL}`;
        a.textContent = CONTACT_EMAIL;
        status.append(a);
      } finally {
        btn.disabled = false;
      }
    });
  }
});
