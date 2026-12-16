"use strict";

const newsletter = document.querySelector("#newsletter-form");
if (newsletter) {
  const newsletterStatus = document.querySelector("#newsletter-status");
  newsletter.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = newsletter.elements.email.value.trim();
    try {
      localStorage.setItem("namak-and-tide-newsletter", email);
      newsletterStatus.textContent = "Signup saved on this device.";
      newsletter.reset();
    } catch {
      newsletterStatus.textContent = "This browser could not save your signup.";
    }
  });
}

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const contactSummary = document.querySelector("#contact-summary");
  const contactStatus = document.querySelector("#contact-status");
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = new FormData(contactForm);
    const name = fields.get("name").trim();
    const message = fields.get("message").trim();
    if (!name || !message) {
      contactStatus.textContent = "Enter your name and a message.";
      contactForm.elements[name ? "message" : "name"].focus();
      return;
    }
    contactSummary.value = ["From: " + name, "Email: " + fields.get("email").trim(), "Phone: " + (fields.get("phone").trim() || "Not provided"), "", message].join("\n");
    document.querySelector("#contact-result").hidden = false;
    contactStatus.textContent = "Your message is ready to copy.";
    contactSummary.focus();
  });

  document.querySelector("#copy-contact").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(contactSummary.value);
      contactStatus.textContent = "Message copied.";
    } catch {
      contactSummary.focus();
      contactSummary.select();
      contactStatus.textContent = "Message selected. Use your device’s copy command.";
    }
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("section-arrive");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(
    ".usp-strip li, .why > *, .kitchen h2, .categories h2, .category-grid > a, .shop-heading, .catalogue-group > h3, .catalogue-group .product, .featured-group, .about-inner > *, .kitchen-grid article, .faq-inner > *, .newsletter-inner > *, .contact-inner > *, .footer-grid > *"
  ).forEach((element) => observer.observe(element));
}



const bagBadge = document.querySelector("a.bag #cart-count");
if (bagBadge) {
  function updateBagCount() {
    try {
      const bag = JSON.parse(localStorage.getItem("namak-and-tide-bag")) || {};
      const weight = Object.values(bag).reduce((total, quantity) => (
        Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99 ? total + quantity : total
      ), 0);
      bagBadge.textContent = weight;
    } catch {
      // Keep the bag link available when browser storage is unavailable.
    }
  }
  updateBagCount();
  window.addEventListener("pageshow", updateBagCount);
  window.addEventListener("storage", updateBagCount);
}


// Sticky header: compact once the page is scrolled.
const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  let fullHeight = 0;
  let scrollThreshold = 80;

  // Keep the space the header takes in the page constant, so shrinking it never moves the content.
  function holdHeaderSpace() {
    const gap = fullHeight - siteHeader.getBoundingClientRect().height;
    siteHeader.style.marginBottom = siteHeader.classList.contains("scrolled") && gap > 0 ? gap + "px" : "";
  }

  function updateHeader() {
    siteHeader.classList.toggle("scrolled", window.scrollY > scrollThreshold);
    holdHeaderSpace();
  }

  function measureHeader() {
    siteHeader.classList.add("measuring");
    siteHeader.classList.add("scrolled");
    const compactHeight = siteHeader.getBoundingClientRect().height;
    siteHeader.classList.remove("scrolled");
    fullHeight = siteHeader.getBoundingClientRect().height;
    // Wait until the compact header covers the space left by the full one.
    const topBar = document.querySelector(".market-bar");
    scrollThreshold = Math.max(80, (topBar ? topBar.offsetHeight : 0) + fullHeight - compactHeight);
    document.documentElement.style.setProperty("--header-height", compactHeight + "px");
    updateHeader();
    void siteHeader.offsetHeight;
    siteHeader.classList.remove("measuring");
  }

  measureHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("resize", measureHeader);
  window.addEventListener("load", measureHeader);
  document.fonts?.ready.then(measureHeader);
  new ResizeObserver(holdHeaderSpace).observe(siteHeader);
}


// Hamburger menu, shown below 960px.
const menuToggle = document.querySelector("#menu-toggle");
if (siteHeader && menuToggle) {
  const menu = document.querySelector("#main-nav");

  const backdrop = document.createElement("div");
  backdrop.className = "menu-backdrop";
  siteHeader.after(backdrop);

  function setMenu(open, returnFocus = true) {
    if (open === siteHeader.classList.contains("menu-open")) return;
    siteHeader.classList.toggle("menu-open", open);
    document.documentElement.classList.toggle("menu-locked", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    if (!open && returnFocus) menuToggle.focus({ preventScroll: true });
  }

  backdrop.addEventListener("click", () => setMenu(false));

  menuToggle.addEventListener("click", () => setMenu(!siteHeader.classList.contains("menu-open")));
  document.addEventListener("click", (event) => {
    if (event.target.closest("#main-nav a") || !event.target.closest("#main-nav, #menu-toggle")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });
  menu.addEventListener("focusout", (event) => {
    if (event.relatedTarget && !siteHeader.contains(event.relatedTarget)) setMenu(false, false);
  });
  matchMedia("(min-width: 960px)").addEventListener("change", () => setMenu(false, false));
  window.addEventListener("pageshow", () => setMenu(false, false));
}


// Visual add-to-bag feedback. The bag itself is handled in shop.js.
const bagButton = document.querySelector("#open-cart");
if (bagButton) {
  const bagCount = bagButton.querySelector("#cart-count");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const addedTimers = new WeakMap();
  const toastRegion = document.createElement("div");
  toastRegion.className = "toast-region";
  toastRegion.setAttribute("aria-live", "polite");
  document.body.append(toastRegion);
  let countBeforeClick = 0;
  let inFlight = 0;
  let toastTimer;

  // #cart-count always holds the real total; data-shown delays the visible number until an image lands.
  function showCount() {
    if (inFlight) bagCount.dataset.shown = Math.max(0, Number(bagCount.textContent) - inFlight);
    else delete bagCount.dataset.shown;
  }

  function bumpBag() {
    showCount();
    bagButton.animate([
      { scale: 1, boxShadow: "0 0 0 0 rgb(127 208 75 / 90%)" },
      { scale: 1.2, boxShadow: "0 0 0 6px rgb(127 208 75 / 55%)", offset: .4 },
      { scale: .95, boxShadow: "0 0 14px 8px rgb(127 208 75 / 25%)", offset: .75 },
      { scale: 1, boxShadow: "0 0 0 12px rgb(127 208 75 / 0%)" },
    ], { duration: 400, easing: "ease-out" });
    bagCount.animate([
      { scale: .3, opacity: 0 },
      { scale: 1.35, opacity: 1, offset: .6 },
      { scale: 1, opacity: 1 },
    ], { duration: 400, easing: "ease-out" });
  }

  function flyToBag(image) {
    const from = image.getBoundingClientRect();
    const to = bagButton.getBoundingClientRect();
    const x = to.left + to.width / 2 - (from.left + from.width / 2);
    const y = to.top + to.height / 2 - (from.top + from.height / 2);
    const endScale = 30 / from.width;
    const clone = image.cloneNode();
    clone.className = "fly-image";
    clone.alt = "";
    clone.setAttribute("aria-hidden", "true");
    Object.assign(clone.style, {
      left: from.left + "px",
      top: from.top + "px",
      width: from.width + "px",
      height: from.height + "px",
    });
    document.body.append(clone);

    // Points along a quadratic curve that rises first, then swings across to the bag.
    const steps = 24;
    const frames = Array.from({ length: steps + 1 }, (_, step) => {
      const t = step / steps;
      const curveX = 2 * (1 - t) * t * x * .2 + t * t * x;
      const curveY = 2 * (1 - t) * t * y + t * t * y;
      return {
        transform: `translate(${curveX}px, ${curveY}px) scale(${endScale + (1 - endScale) * (1 - t) ** 2})`,
        opacity: 1 - .4 * t,
      };
    });
    inFlight += 1;
    showCount();
    const land = () => {
      clone.remove();
      inFlight -= 1;
      bumpBag();
    };
    clone.animate(frames, { duration: 700, easing: "ease-in-out", fill: "forwards" }).finished.then(land, land);
  }

  function markAdded(button, name) {
    const previous = addedTimers.get(button);
    if (previous) clearTimeout(previous.timer);
    const label = previous ? previous.label : button.getAttribute("aria-label");
    button.textContent = "✓";
    button.classList.add("is-added");
    button.setAttribute("aria-label", name + " added to bag");
    addedTimers.set(button, {
      label,
      timer: setTimeout(() => {
        button.textContent = "+";
        button.classList.remove("is-added");
        button.setAttribute("aria-label", label);
        addedTimers.delete(button);
      }, 1200),
    });
  }

  function hideToast() {
    const toast = toastRegion.firstElementChild;
    if (!toast) return;
    toast.classList.add("is-leaving");
    toastTimer = setTimeout(() => toast.remove(), 250);
  }

  function scheduleToast() {
    clearTimeout(toastTimer);
    toastRegion.firstElementChild?.classList.remove("is-leaving");
    toastTimer = setTimeout(hideToast, 2500);
  }

  function showToast(image, title, details) {
    const toast = document.createElement("div");
    toast.className = "toast";
    const thumbnail = document.createElement("img");
    thumbnail.src = image.currentSrc || image.src;
    thumbnail.alt = "";
    const text = document.createElement("div");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const line = document.createElement("span");
    line.textContent = details;
    text.append(heading, line);
    const view = document.createElement("button");
    view.type = "button";
    view.textContent = "View bag";
    view.addEventListener("click", () => {
      clearTimeout(toastTimer);
      toast.remove();
      bagButton.click();
    });
    toast.append(thumbnail, text, view);
    toastRegion.replaceChildren(toast);
    scheduleToast();
  }

  // Keep the toast open while someone is reaching for "View bag".
  for (const type of ["pointerenter", "focusin"]) toastRegion.addEventListener(type, () => {
    clearTimeout(toastTimer);
    toastRegion.firstElementChild?.classList.remove("is-leaving");
  });
  for (const type of ["pointerleave", "focusout"]) toastRegion.addEventListener(type, scheduleToast);

  document.addEventListener("click", (event) => {
    if (event.target.closest(".product .add")) countBeforeClick = Number(bagCount.textContent);
  }, true);

  // Runs after shop.js has updated the bag, so the count shows whether the item was added.
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".product .add");
    if (!button) return;
    const card = button.closest(".product");
    const image = card.querySelector("img");
    const name = card.querySelector("h3").textContent;
    if (Number(bagCount.textContent) === countBeforeClick) {
      showToast(image, name, "Maximum of 99 kg already in bag");
      return;
    }
    markAdded(button, name);
    showToast(image, name + " added to bag", "1 kg · " + card.querySelector(".product-bottom strong").textContent);
    if (reducedMotion.matches) bumpBag();
    else flyToBag(image);
  });
}
