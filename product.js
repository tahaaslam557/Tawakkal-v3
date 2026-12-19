"use strict";

// Product page: product.html?id=<id from data.js>. Shows one product or deal, photos only.
(() => {
  const page = document.querySelector("#product-page");
  const requestedId = new URLSearchParams(location.search).get("id") || "";
  const product = products.get(RENAMED_IDS[requestedId] || requestedId);
  const CATEGORY_NAMES = { fish: "Fish", prawns: "Prawns", other: "Other seafood" };

  if (!product) {
    document.title = "Product not found | Tawakkal Seafood Karachi";
    document.head.insertAdjacentHTML("beforeend", '<meta name="robots" content="noindex">');
    page.innerHTML = `<div class="product-missing"><h1>Product not found</h1><p>We couldn't find that item. It may have been renamed or sold out.</p><a class="button button-dark" href="shop.html">Back to Shop</a></div>`;
    return;
  }

  const isDeal = product.type === "deal";
  const title = isDeal ? product.title : product.name;
  const included = isDeal ? product.items.map((item) => products.get(item.product)) : [];
  const photoList = product.gallery || [
    { src: product.image, alt: product.alt },
    ...included.map(({ image, alt }) => ({ src: image, alt })),
  ];
  const many = photoList.length > 1;

  function videoLink() {
    const own = VIDEOS.find((video) => video.product === product.id);
    const match = own || VIDEOS.find((video) => video.category === product.category);
    return "videos.html" + (match ? "?cat=" + match.category : "");
  }

  function relatedProducts() {
    const others = [...products.values()].filter((item) => item.type === "product" && item !== product);
    const sameCategory = others.filter((item) => item.category === product.category);
    return [...new Set([...included, ...sameCategory, ...others])].slice(0, 4);
  }

  // Two items from the categories this one doesn't cover, so they rarely repeat "You may also like".
  function extraProducts() {
    const covered = new Set([product.category, ...included.map((item) => item.category)]);
    const others = [...products.values()].filter((item) => item.type === "product" && item !== product && !included.includes(item));
    const firstPerCategory = others.filter((item, index) => others.findIndex(({ category }) => category === item.category) === index);
    return [...new Set([...firstPerCategory.filter((item) => !covered.has(item.category)), ...firstPerCategory])].slice(0, 2);
  }

  function priceMarkup() {
    const saving = (product.oldPrice || 0) - product.price;
    return `<strong>${formatPrice(product.price)}</strong>${isDeal ? "" : " / kg"}`
      + (saving > 0 ? ` <s><span class="sr-only">Was </span>${formatPrice(product.oldPrice)}</s> <span class="price-save">Save ${formatPrice(saving)} (${Math.round(saving / product.oldPrice * 100)}% off)</span>` : "");
  }

  function miniCard(item) {
    const name = escapeHtml(item.shortName || item.name);
    return `<li class="mini-card" data-id="${item.id}">
      <img src="${item.image}" alt="" width="56" height="56" loading="lazy">
      <div><a href="${productUrl(item.id)}">${name}</a><p class="mini-price">${formatPrice(item.price)}${item.type === "deal" ? "" : " / kg"}</p></div>
      <button type="button" class="mini-add" data-add aria-label="Add ${item.type === "deal" ? "" : "1 kg of "}${name} to bag">+ Add</button>
      ${item.contents ? `<p class="mini-contents">${escapeHtml(item.contents)}</p>` : ""}
    </li>`;
  }

  function arrow(step, label) {
    return `<button type="button" class="gallery-arrow" data-step="${step}" aria-label="${label}"><span aria-hidden="true">${step < 0 ? "&lsaquo;" : "&rsaquo;"}</span></button>`;
  }

  const separator = '<span aria-hidden="true">›</span>';
  const breadcrumb = [
    '<a href="index.html">Home</a>',
    ...(isDeal
      ? ['<a href="deals.html">Combo Deals</a>']
      : ['<a href="shop.html">Shop</a>', `<a href="shop.html?category=${product.category}#shop">${CATEGORY_NAMES[product.category]}</a>`]),
    `<span aria-current="page">${escapeHtml(title)}</span>`,
  ].join(separator);
  const names = [product.localName, product.englishName].filter(Boolean).join(" · ");
  const otherDeals = [...products.values()].filter((item) => item.type === "deal" && item !== product);
  const bullets = [...(product.highlight ? [product.highlight] : []), isDeal ? "Cleaned and packed hygienically" : "Cleaned on request", "Delivered fresh across Karachi", "Weighed before dispatch"];
  const slideMarkup = photoList.map((photo, index) => (
    `<div class="gallery-slide"><img data-src="${photo.src}" alt="${escapeHtml(photo.alt)}"${index ? "" : ' fetchpriority="high"'}></div>`
  )).join("");
  const thumbMarkup = photoList.map((photo, index) => (
    `<button type="button" data-photo="${index}" aria-label="Show photo ${index + 1}"><img src="${photo.src}" alt="" width="96" height="72" loading="lazy"></button>`
  )).join("");

  page.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">${breadcrumb}</nav>
    <div class="product-layout" data-id="${product.id}">
      <div class="gallery${many ? "" : " gallery-single"}" role="group" aria-label="Photos of ${escapeHtml(title)}">
        <div class="gallery-main">
          <div class="gallery-track" id="gallery-track" tabindex="-1">${slideMarkup}</div>
          ${many ? arrow(-1, "Previous photo") + arrow(1, "Next photo") : ""}
          <button type="button" class="gallery-zoom" id="gallery-zoom" aria-label="View photo full screen"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg></button>
          ${many ? '<p class="gallery-count" id="gallery-count" aria-live="polite"></p>' : ""}
        </div>
        ${many ? `<div class="gallery-thumbs">${thumbMarkup}</div>` : ""}
        <p class="gallery-videos"><a href="${videoLink()}"><span aria-hidden="true">▶</span> Watch our fresh catch videos</a></p>
      </div>
      <div class="product-info">
        <p class="product-type">${isDeal ? "COMBO DEAL NO. " + product.number : escapeHtml(product.label)}</p>
        <h1>${escapeHtml(title)}</h1>
        ${names ? `<p class="product-names">${escapeHtml(names)}</p>` : ""}
        <p class="product-badges"><span class="delivery-badge">Free Karachi Delivery</span><span class="fresh-badge">Fresh Catch</span></p>
        <p class="product-price">${priceMarkup()}</p>
        <p>${escapeHtml(isDeal ? product.audience : product.description + ", selected fresh for Karachi kitchens.")}</p>
        ${isDeal ? `<h2>${escapeHtml(product.bundle)}</h2><ul class="checklist">${dealItems(product)}</ul>` : ""}
        <ul class="${isDeal ? "product-notes" : "checklist"}">${bullets.map((text) => `<li>${text}</li>`).join("")}</ul>
        <div class="product-order">
          <p class="quantity-label">Select quantity</p>
          <div class="quantity-presets" role="group" aria-label="Quick quantity">${[1, 2, 3].map((value) => `<button type="button" data-preset="${value}">${formatQuantity(product, value)}</button>`).join("")}</div>
          <div class="product-quantity" role="group" aria-label="${isDeal ? "Number of bundles" : "Weight in kg"}">
            <button type="button" data-change="-1" aria-label="${isDeal ? "One bundle less" : "1 kg less"}">−</button>
            <output id="product-quantity"></output>
            <button type="button" data-change="1" aria-label="${isDeal ? "One bundle more" : "1 kg more"}">+</button>
          </div>
          <p class="product-total">Total: <strong id="product-total" aria-live="polite"></strong></p>
        </div>
        <div class="product-actions">
          <button type="button" class="button button-dark product-add" data-add>Add to Bag</button>
          <a class="button button-whatsapp product-whatsapp" id="product-whatsapp" target="_blank" rel="noopener noreferrer">${WHATSAPP_ICON}Order on WhatsApp</a>
        </div>
        <ul class="product-trust"><li>Free Karachi Delivery</li><li>Cash on Delivery</li><li>Fresh Catch</li></ul>
        <div class="product-extras">
          <h2>${isDeal ? "More combo deals" : "Popular combo deals"}</h2>
          <ul class="mini-deals">${otherDeals.map(miniCard).join("")}</ul>
          <h2>Complete your order</h2>
          <ul class="mini-products">${extraProducts().map(miniCard).join("")}</ul>
        </div>
      </div>
    </div>
    <section class="related" aria-labelledby="related-title">
      <h2 id="related-title">You may also like</h2>
      <div class="products">${relatedProducts().map(productCard).join("")}</div>
    </section>`;
  watchFloat();
  setWhatsappLinks(`Assalam-o-Alaikum! I'd like to ask about ${product.name} (${formatPrice(product.price)}${isDeal ? "" : "/kg"}).`);

  // Quantity, total and WhatsApp order. The bag stores whole kilograms, so the step is 1 kg.
  let quantity = 1;
  const addButton = page.querySelector(".product-add");
  const presetButtons = [...page.querySelectorAll("[data-preset]")];
  const quantityButtons = [...page.querySelectorAll("[data-change]")];

  function updateQuantity() {
    const total = formatPrice(product.price * quantity);
    const ordered = isDeal ? quantity + " × " + product.name : quantity + " kg " + product.name;
    page.querySelector("#product-quantity").textContent = formatQuantity(product, quantity);
    page.querySelector("#product-total").textContent = total;
    page.querySelector("#product-whatsapp").href = whatsappLink(`Hi, I want to order ${ordered} (${total})`);
    addButton.dataset.quantity = quantity;
    for (const button of presetButtons) button.setAttribute("aria-pressed", String(Number(button.dataset.preset) === quantity));
    quantityButtons[0].disabled = quantity === 1;
    quantityButtons[1].disabled = quantity === 99;
  }
  for (const button of quantityButtons) {
    button.addEventListener("click", () => {
      quantity = Math.max(1, Math.min(99, quantity + Number(button.dataset.change)));
      updateQuantity();
    });
  }
  for (const button of presetButtons) {
    button.addEventListener("click", () => {
      quantity = Number(button.dataset.preset);
      updateQuantity();
    });
  }
  updateQuantity();

  // Gallery. Swiping is native scrolling; photos load when they are next in line.
  const track = page.querySelector("#gallery-track");
  const slides = [...track.querySelectorAll("img")];
  const thumbs = [...page.querySelectorAll("[data-photo]")];
  const count = page.querySelector("#gallery-count");
  let current = -1;
  let scrollTarget = null; // Set while an arrow or thumbnail is scrolling the track.

  function loadSlide(index) {
    const image = slides[index];
    if (image && !image.hasAttribute("src")) image.src = image.dataset.src;
  }

  function setCurrent(index) {
    if (index === current) return;
    current = index;
    loadSlide(index);
    const loadNeighbours = () => {
      loadSlide(index - 1);
      loadSlide(index + 1);
    };
    if (slides[index].complete) loadNeighbours();
    else slides[index].addEventListener("load", loadNeighbours, { once: true });
    slides.forEach((image, position) => image.toggleAttribute("data-fly", position === index));
    if (count) count.textContent = index + 1 + " / " + slides.length;
    thumbs.forEach((thumb, position) => {
      if (position === index) thumb.setAttribute("aria-current", "true");
      else thumb.removeAttribute("aria-current");
    });
    const thumb = thumbs[index];
    if (!thumb) return;
    const strip = thumb.parentElement;
    strip.scrollTo({
      left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2,
      behavior: motionPreference.matches ? "instant" : "smooth",
    });
  }

  function showPhoto(index, instant) {
    const next = (index + slides.length) % slides.length;
    const far = Math.abs(next - current) > 1;
    setCurrent(next);
    const left = next * track.clientWidth;
    if (Math.abs(track.scrollLeft - left) < 2) return;
    scrollTarget = left;
    track.scrollTo({ left, behavior: instant || far || motionPreference.matches ? "instant" : "smooth" });
  }

  track.addEventListener("scroll", () => {
    if (scrollTarget !== null) {
      if (Math.abs(track.scrollLeft - scrollTarget) < 2) scrollTarget = null;
      return;
    }
    setCurrent(Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / track.clientWidth))));
  }, { passive: true });
  for (const type of ["pointerdown", "touchstart", "wheel"]) {
    track.addEventListener(type, () => { scrollTarget = null; }, { passive: true });
  }
  new ResizeObserver(() => {
    scrollTarget = null;
    track.scrollTo({ left: current * track.clientWidth, behavior: "instant" });
  }).observe(track);
  for (const button of page.querySelectorAll(".gallery-arrow")) {
    button.addEventListener("click", () => showPhoto(current + Number(button.dataset.step)));
  }
  thumbs.forEach((thumb, index) => thumb.addEventListener("click", () => showPhoto(index)));
  setCurrent(0);

  // Full-screen viewer: click or double-tap to zoom, pinch, drag to pan, swipe to change photo.
  const viewer = document.querySelector("#photo-viewer");
  const stage = viewer.querySelector("#photo-stage");
  const large = viewer.querySelector("#photo-large");
  const pointers = new Map();
  const MAX_ZOOM = 4;
  let zoom = { scale: 1, x: 0, y: 0 };
  let gesture = null;
  let lastTap = null;

  function applyZoom() {
    const limitX = Math.max(0, (large.offsetWidth * zoom.scale - stage.clientWidth) / 2);
    const limitY = Math.max(0, (large.offsetHeight * zoom.scale - stage.clientHeight) / 2);
    zoom.x = Math.max(-limitX, Math.min(limitX, zoom.x));
    zoom.y = Math.max(-limitY, Math.min(limitY, zoom.y));
    large.style.transform = `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})`;
    stage.classList.toggle("is-zoomed", zoom.scale > 1);
  }

  // Moves the photo point that was under "start" to "end" at the new scale.
  function zoomAt(from, scale, end, start = end) {
    const box = stage.getBoundingClientRect();
    const centreX = box.left + box.width / 2;
    const centreY = box.top + box.height / 2;
    const ratio = scale / from.scale;
    zoom = {
      scale,
      x: end.x - centreX - (start.x - centreX - from.x) * ratio,
      y: end.y - centreY - (start.y - centreY - from.y) * ratio,
    };
    applyZoom();
  }

  function toggleZoom(event) {
    zoomAt(zoom, zoom.scale > 1 ? 1 : 2.5, { x: event.clientX, y: event.clientY });
  }

  function showLarge() {
    const photo = photoList[current];
    large.src = photo.src;
    large.alt = photo.alt;
    viewer.querySelector("#photo-count").textContent = current + 1 + " / " + slides.length;
    zoom = { scale: 1, x: 0, y: 0 };
    applyZoom();
  }

  function stepLarge(step) {
    if (!many) return;
    showPhoto(current + step, true);
    showLarge();
  }

  function openViewer() {
    viewer.showModal();
    showLarge();
  }

  function readPointers() {
    const points = [...pointers.values()];
    return {
      middle: {
        x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
        y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
      },
      distance: points.length > 1 ? Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y) : 0,
      zoom: { ...zoom },
    };
  }

  stage.addEventListener("pointerdown", (event) => {
    if (event.button) return;
    stage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    gesture = { ...readPointers(), pinched: pointers.size > 1 };
  });
  stage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const now = readPointers();
    if (pointers.size > 1) {
      const scale = Math.max(1, Math.min(MAX_ZOOM, gesture.zoom.scale * now.distance / gesture.distance));
      zoomAt(gesture.zoom, scale, now.middle, gesture.middle);
    } else if (zoom.scale > 1) {
      zoom.x = gesture.zoom.x + now.middle.x - gesture.middle.x;
      zoom.y = gesture.zoom.y + now.middle.y - gesture.middle.y;
      applyZoom();
    }
  });
  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) {
      gesture = { ...readPointers(), pinched: true };
      return;
    }
    const { middle, pinched, zoom: before } = gesture;
    gesture = null;
    if (pinched || event.type === "pointercancel") return;
    const moveX = event.clientX - middle.x;
    const moveY = event.clientY - middle.y;
    if (Math.hypot(moveX, moveY) < 8) {
      const doubleTap = lastTap && event.timeStamp - lastTap.time < 350
        && Math.hypot(event.clientX - lastTap.x, event.clientY - lastTap.y) < 40;
      lastTap = doubleTap ? null : { time: event.timeStamp, x: event.clientX, y: event.clientY };
      if (event.pointerType === "mouse" || doubleTap) toggleZoom(event);
    } else if (before.scale === 1 && Math.abs(moveX) > 45 && Math.abs(moveX) > Math.abs(moveY)) {
      stepLarge(moveX < 0 ? 1 : -1);
    }
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);
  window.addEventListener("resize", applyZoom);

  track.addEventListener("click", openViewer);
  page.querySelector("#gallery-zoom").addEventListener("click", openViewer);
  for (const button of viewer.querySelectorAll(".viewer-arrow")) {
    button.hidden = !many;
    button.addEventListener("click", () => stepLarge(Number(button.dataset.step)));
  }
  viewer.addEventListener("close", () => {
    pointers.clear();
    gesture = null;
  });

  document.addEventListener("keydown", (event) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || !many || event.altKey || event.ctrlKey || event.metaKey) return;
    if (viewer.open) stepLarge(step);
    else if (document.querySelector("dialog[open]")) return;
    else showPhoto(current + step);
    event.preventDefault();
  });

  // Title, sharing tags and structured data.
  const absolute = (path) => new URL(path, location.href).href;
  const pageTitle = title + " | Tawakkal Seafood Karachi";
  const summary = isDeal
    ? `${product.name}: ${product.contents} for ${formatPrice(product.price)}. Free delivery across Karachi, cash on delivery.`
    : `Order fresh ${product.name}${names ? " (" + names + ")" : ""} in Karachi at ${formatPrice(product.price)} per kg. Free delivery, cash on delivery.`;
  document.title = pageTitle;
  for (const [selector, content] of [
    ['meta[name="description"]', summary],
    ['meta[property="og:title"]', pageTitle],
    ['meta[property="og:description"]', summary],
    ['meta[property="og:image"]', absolute(photoList[0].src)],
  ]) document.querySelector(selector).content = content;
  const structured = document.createElement("script");
  structured.type = "application/ld+json";
  structured.textContent = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: summary,
    sku: product.id,
    image: photoList.map((photo) => absolute(photo.src)),
    brand: { "@type": "Brand", name: "Tawakkal" },
    offers: {
      "@type": "Offer",
      url: absolute(productUrl(product.id)),
      price: product.price,
      priceCurrency: "PKR",
      availability: "https://schema.org/InStock",
    },
  });
  document.head.append(structured);
})();
