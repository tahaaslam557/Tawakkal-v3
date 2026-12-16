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
