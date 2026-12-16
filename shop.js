"use strict";

const WHATSAPP_NUMBER = "923XXXXXXXXX"; // TODO: client's WhatsApp number, format 92XXXXXXXXXX, no + or spaces
const WHATSAPP_GREETING = "Assalam-o-Alaikum Tawakkal! I would like to ask about your fresh seafood and combo deals.";

if (!/^92\d{10}$/.test(WHATSAPP_NUMBER)) {
  console.warn("WHATSAPP_NUMBER in shop.js is not set to a real number, so WhatsApp links will not reach the shop.");
}

// The catalogue lives in data.js. Everything here looks items up by id.
const products = new Map(CATALOGUE.map((item) => [item.id, item.type === "deal" ? {
  ...item,
  shortName: "Deal No. " + item.number,
  name: "Deal No. " + item.number + " – " + item.title,
  contents: item.items.map(({ quantity, name }) => quantity + " " + name).join(", "),
} : item]));
const money = new Intl.NumberFormat("en-PK");

function escapeHtml(text) {
  return String(text).replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]);
}

function productCard(product) {
  const name = escapeHtml(product.name);
  return `<article class="product" data-id="${product.id}" data-category="${product.category}">
    <div class="product-media"><img src="${product.image}" alt="${escapeHtml(product.alt)}" width="800" height="800" loading="lazy"><span class="fresh-badge">Fresh Catch</span></div>
    <div class="product-body"><p class="product-type">${escapeHtml(product.label)}</p><h3><button type="button" class="product-link">${name}</button></h3><p>${escapeHtml(product.description)}</p>
    <div class="product-bottom"><p><strong>${formatPrice(product.price)}</strong> / kg</p><button type="button" class="add" data-add aria-label="Add 1 kg of ${name} to bag">+</button></div></div>
  </article>`;
}

function dealItems(deal) {
  return deal.items.map((item) => (
    `<li><span><strong>${escapeHtml(item.quantity + " " + item.name)}</strong> (${escapeHtml(item.note)})</span></li>`
  )).join("");
}

function dealPrice(deal) {
  return `<strong>${formatPrice(deal.price)}</strong>`
    + (deal.oldPrice ? ` <s><span class="sr-only">Was </span>${formatPrice(deal.oldPrice)}</s>` : "")
    + (deal.priceTag ? ` <span class="price-tag">${escapeHtml(deal.priceTag)}</span>` : "");
}

function dealCard(deal, large) {
  const thumbnails = deal.items.map((item) => `<img src="${item.image}" alt="" width="80" height="80" loading="lazy">`).join("");
  return `<article class="deal${deal.featured ? " deal-featured" : ""}" data-id="${deal.id}">
    ${deal.featured ? '<p class="deal-ribbon"><span aria-hidden="true">★</span> MOST POPULAR <span aria-hidden="true">★</span></p>' : ""}
    <div class="deal-media">
      <img class="deal-photo" src="${deal.image}" alt="${escapeHtml(deal.alt)}" width="1200" height="900" loading="lazy">
      <span class="deal-number">DEAL NO. ${deal.number}</span>
      ${deal.badge ? `<span class="deal-badge">${escapeHtml(deal.badge)}</span>` : ""}
      <div class="deal-thumbnails">${thumbnails}</div>
      <span class="deal-delivery">Free Karachi Delivery</span>
    </div>
    <div class="deal-body">
      <h3><button type="button" class="product-link">${escapeHtml(deal.title)}</button></h3>
      ${large ? `<p class="deal-audience">${escapeHtml(deal.audience)}</p>` : ""}
      <p class="deal-bundle">${escapeHtml(deal.bundle)}</p>
      <p class="deal-price">${dealPrice(deal)}</p>
      <ul class="checklist">${dealItems(deal)}</ul>
      <button type="button" class="button button-dark deal-add" data-add>+ Add Deal No. ${deal.number} to Bag</button>
    </div>
  </article>`;
}

for (const grid of document.querySelectorAll("[data-products]")) {
  grid.innerHTML = [...products.values()].filter((item) => item.category === grid.dataset.products).map(productCard).join("");
}
for (const grid of document.querySelectorAll("[data-deals]")) {
  const large = grid.dataset.deals === "large";
  grid.innerHTML = [...products.values()].filter((item) => item.type === "deal").map((deal) => dealCard(deal, large)).join("");
}
const cards = [...document.querySelectorAll("[data-products] .product")];
const catalogueGroups = [...document.querySelectorAll("[data-catalogue-group]")];

for (const section of document.querySelectorAll("[data-featured]")) {
  const featured = section.dataset.featured.split(/\s+/).filter((id) => products.has(id));
  section.querySelector(".products").innerHTML = featured.map((id) => productCard(products.get(id))).join("");
  section.hidden = !featured.length;
}

const filters = [...document.querySelectorAll("[data-filter]")];
const search = document.querySelector("#search");
const results = document.querySelector("#results");
const emptyResults = document.querySelector("#empty-results");
const cart = document.querySelector("#cart");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartStatus = document.querySelector("#cart-status");
const cartBody = document.querySelector("#cart-body");
const orderForm = document.querySelector("#order-form");
const orderSuccess = document.querySelector("#order-success");
const cartEmpty = document.querySelector("#cart-empty");
const cartNotice = document.querySelector("#cart-notice");
const cartThumbnails = new Map();
const storageKey = "namak-and-tide-bag";
let category = "all";
const bag = loadBag();

function loadBag() {
  const saved = new Map();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey)) || {};
    for (const [id, quantity] of Object.entries(data)) {
      if (products.has(id) && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 99) saved.set(id, quantity);
    }
  } catch {
    // Keep the bag usable if storage is unavailable.
  }
  return saved;
}

function filterProducts() {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  let count = 0;
  for (const card of cards) {
    const matchesCategory = category === "all" || card.dataset.category === category;
    const description = card.querySelector(".product-body").textContent.toLowerCase();
    card.hidden = !matchesCategory || !terms.every((term) => description.includes(term));
    if (!card.hidden) count += 1;
  }
  for (const group of catalogueGroups) {
    group.hidden = !group.querySelector(".product:not([hidden])");
  }
  emptyResults.hidden = count !== 0;
  results.textContent = count === 1 ? "1 product found" : count + " products found";
}

function formatQuantity(product, quantity) {
  if (product.type === "deal") return quantity + (quantity === 1 ? " deal" : " deals");
  return quantity + " kg";
}

function quantityButton(id, product, delta, disabled) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.id = id;
  button.dataset.delta = delta;
  button.textContent = delta > 0 ? "+" : "−";
  button.setAttribute("aria-label", (delta > 0 ? "Add" : "Remove") + " " + (product.type === "deal" ? "one " : "1 kg of ") + product.name);
  button.disabled = disabled;
  return button;
}

function productThumbnail(id, alt) {
  const image = document.createElement("img");
  image.className = "thumbnail";
  image.src = products.get(id).image;
  image.alt = alt;
  return image;
}

function removeButton(id, product) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "cart-remove";
  button.dataset.id = id;
  button.dataset.remove = "";
  button.setAttribute("aria-label", "Remove " + product.name + " from bag");
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5 7.3 20h9.400l.8-13.5M10 10.5v6M14 10.5v6"/></svg>';
  return button;
}

function renderBag() {
  const focused = cartItems.contains(document.activeElement) ? document.activeElement.dataset : {};
  let focusTarget;
  let count = 0;
  let subtotal = 0;
  cartItems.replaceChildren();

  for (const [id, quantity] of bag) {
    const product = products.get(id);
    count += quantity;
    subtotal += product.price * quantity;

    const row = document.createElement("div");
    row.className = "cart-row";
    row.dataset.row = id;
    // Reuse the image element so it doesn't flicker when the quantity changes.
    if (!cartThumbnails.has(id)) cartThumbnails.set(id, productThumbnail(id, product.name));
    const title = document.createElement("strong");
    title.textContent = product.name;
    const info = document.createElement("div");
    info.className = "cart-info";
    info.append(title);
    if (product.contents || product.englishName) {
      const subtitle = document.createElement("small");
      subtitle.textContent = product.contents || product.englishName;
      info.append(subtitle);
    }
    const unitPrice = document.createElement("p");
    unitPrice.className = "cart-unit-price";
    unitPrice.textContent = formatPrice(product.price) + (product.type === "deal" ? " / deal" : " / kg");
    const linePrice = document.createElement("p");
    linePrice.className = "cart-line-price";
    linePrice.textContent = formatPrice(product.price * quantity);
    info.append(unitPrice, linePrice);
    const controls = document.createElement("div");
    controls.className = "cart-quantity";
    const minus = quantityButton(id, product, -1, false);
    const plus = quantityButton(id, product, 1, quantity === 99);
    const amount = document.createElement("span");
    amount.textContent = formatQuantity(product, quantity);
    controls.append(minus, amount, plus);
    row.append(cartThumbnails.get(id), info, controls, removeButton(id, product));
    cartItems.append(row);
    if (focused.id === id) {
      focusTarget = focused.delta === "1" && !plus.disabled ? plus : minus;
    }
  }

  cartCount.textContent = count;
  orderForm.hidden = count === 0;
  cartEmpty.hidden = count !== 0;
  cart.classList.remove("is-removing");
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#cart-total").textContent = formatPrice(subtotal);
  if (focused.id) (focusTarget || cartItems.querySelector("button") || cart.querySelector(".close")).focus();
}

function formatPrice(value) {
  return "Rs. " + money.format(value);
}

function saveBag() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(bag)));
  } catch {
    // The current page can still use the in-memory bag.
  }
}

function changeQuantity(id, amount) {
  const previous = bag.get(id) || 0;
  const quantity = Math.max(0, Math.min(99, previous + amount));
  if (quantity) bag.set(id, quantity);
  else bag.delete(id);

  saveBag();
  renderBag();
  cartStatus.textContent = products.get(id).name + " in bag: " + formatQuantity(products.get(id), quantity) + ".";
}

let noticeTimer;

function clearNotice() {
  clearTimeout(noticeTimer);
  if (cartNotice.contains(document.activeElement)) cart.querySelector(".close").focus();
  cartNotice.replaceChildren();
}

function scheduleNotice() {
  clearTimeout(noticeTimer);
  if (cartNotice.firstElementChild) noticeTimer = setTimeout(clearNotice, 5000);
}

function removeFromBag(id) {
  const row = [...cartItems.children].find((item) => item.dataset.row === id);
  const order = [...bag.keys()];
  const quantity = bag.get(id);
  const index = order.indexOf(id);
  const hadFocus = row.contains(document.activeElement);
  const leaving = row.cloneNode(true);

  changeQuantity(id, -quantity);

  const message = document.createElement("p");
  const text = document.createElement("span");
  text.textContent = products.get(id).name + " removed.";
  const undo = document.createElement("button");
  undo.type = "button";
  undo.textContent = "Undo";
  undo.addEventListener("click", () => {
    const entries = [...bag].filter(([key]) => key !== id);
    entries.splice(index, 0, [id, Math.min(99, quantity + (bag.get(id) || 0))]);
    bag.clear();
    for (const [key, value] of entries) bag.set(key, value);
    saveBag();
    renderBag();
    cartStatus.textContent = products.get(id).name + " in bag: " + formatQuantity(products.get(id), bag.get(id)) + ".";
    cartItems.querySelector('[data-row="' + id + '"] .cart-remove').focus();
    clearNotice();
  });
  message.append(text, undo);
  cartNotice.replaceChildren(message);
  scheduleNotice();
  if (hadFocus) cartNotice.focus();

  // The bag is already up to date; a copy of the old row plays the exit animation.
  if (motionPreference.matches) return;
  leaving.inert = true;
  leaving.classList.add("is-leaving");
  delete leaving.dataset.row;
  cartItems.insertBefore(leaving, cartItems.children[index] || null);
  cart.classList.add("is-removing");
  const { height } = leaving.getBoundingClientRect();
  leaving.animate([
    { height: height + "px", opacity: 1, transform: "none" },
    { height: height + "px", opacity: 0, transform: "translateX(3rem)", offset: .6 },
    { height: 0, paddingBlock: 0, opacity: 0, transform: "translateX(3rem)" },
  ], { duration: 250, easing: "ease-out" }).finished.catch(() => {}).then(() => {
    leaving.remove();
    if (!cartItems.querySelector(".is-leaving")) cart.classList.remove("is-removing");
  });
}

for (const type of ["pointerenter", "focusin"]) {
  cartNotice.addEventListener(type, (event) => {
    if (event.target !== cartNotice || type === "pointerenter") clearTimeout(noticeTimer);
  });
}
for (const type of ["pointerleave", "focusout"]) cartNotice.addEventListener(type, scheduleNotice);
document.querySelector("#cart-shop").addEventListener("click", () => cart.close());

if (search) {
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      category = filter.dataset.filter;
      filters.forEach((button) => button.setAttribute("aria-pressed", String(button === filter)));
      filterProducts();
    });
  }
  search.addEventListener("input", filterProducts);
  const requestedCategory = new URLSearchParams(location.search).get("category");
  filters.find((button) => button.dataset.filter === requestedCategory)?.click();
  filterProducts();
}

for (const button of document.querySelectorAll("[data-add]")) {
  button.addEventListener("click", () => changeQuantity(button.closest("[data-id]").dataset.id, 1));
}
document.querySelector("#open-cart").addEventListener("click", () => cart.showModal());
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;
  const { id } = button.dataset;
  const delta = Number(button.dataset.delta);
  if ("remove" in button.dataset || bag.get(id) + delta < 1) removeFromBag(id);
  else changeQuantity(id, delta);
});
renderBag();

// Pick up changes made in another tab, or on another page before using the Back button.
function reloadBag() {
  const saved = loadBag();
  bag.clear();
  for (const [id, quantity] of saved) bag.set(id, quantity);
  renderBag();
}
window.addEventListener("storage", (event) => {
  if (event.key === storageKey || event.key === null) reloadBag();
});
window.addEventListener("pageshow", (event) => {
  if (event.persisted) reloadBag();
});

for (const link of document.querySelectorAll("[data-category-link]")) {
  link.addEventListener("click", () => {
    search.value = "";
    filters.find((button) => button.dataset.filter === link.dataset.categoryLink).click();
  });
}

const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const heroVideo = document.querySelector("#hero-video");
if (heroVideo) {
  const videoToggle = document.querySelector("#video-toggle");

  function playHero() {
    if (!heroVideo.hasAttribute("src")) heroVideo.src = heroVideo.dataset.src;
    heroVideo.play().catch(() => {
      videoToggle.textContent = "Play video";
    });
  }

  videoToggle.hidden = false;
  videoToggle.addEventListener("click", () => {
    if (heroVideo.paused) playHero();
    else heroVideo.pause();
  });
  heroVideo.addEventListener("play", () => { videoToggle.textContent = "Pause video"; });
  heroVideo.addEventListener("pause", () => { videoToggle.textContent = "Play video"; });
  heroVideo.addEventListener("error", () => { videoToggle.hidden = true; });
  motionPreference.addEventListener("change", () => {
    if (motionPreference.matches) heroVideo.pause();
  });
  if (!motionPreference.matches) playHero();
}

const detail = document.querySelector("#product-detail");
const detailForm = document.querySelector("#detail-form");
const detailQuantity = document.querySelector("#detail-quantity");
let selectedProduct;

function openDetail(card) {
  selectedProduct = card.dataset.id;
  const product = products.get(selectedProduct);
  const isDeal = product.type === "deal";
  const image = document.querySelector("#detail-image");
  image.src = product.image;
  image.alt = product.alt;
  document.querySelector("#detail-title").textContent = product.name;
  document.querySelector("#detail-description").textContent = isDeal ? product.bundle + " · Free Karachi delivery" : product.description;
  const items = document.querySelector("#detail-items");
  items.hidden = !isDeal;
  items.innerHTML = isDeal ? dealItems(product) : "";
  document.querySelector("#detail-price").innerHTML = isDeal ? dealPrice(product) : formatPrice(product.price) + " / kg";
  document.querySelector("#detail-unit").textContent = isDeal ? "Bundles" : "Weight (kg)";
  detailForm.reset();
  detail.showModal();
}

for (const trigger of document.querySelectorAll(".product-link")) {
  trigger.addEventListener("click", () => openDetail(trigger.closest("[data-id]")));
}

// Clicking anywhere else on a card opens the same popup. The name button stays the keyboard control.
let pressStart = null;
document.addEventListener("pointerdown", (event) => {
  pressStart = { x: event.clientX, y: event.clientY };
}, { passive: true });
document.addEventListener("touchstart", () => {}, { passive: true }); // Lets iOS show the :active state.
document.addEventListener("click", (event) => {
  const start = pressStart;
  pressStart = null;
  const card = event.target.closest(".product, .deal");
  if (!card || event.target.closest("button, a, input, select, textarea, label")) return;
  if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) return;
  const selection = getSelection();
  if (!selection.isCollapsed && selection.containsNode(card, true)) return;
  openDetail(card);
});

detailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  changeQuantity(selectedProduct, detailQuantity.valueAsNumber);
  detail.close();
  cart.showModal();
});

// WhatsApp orders
const customerKey = "tawakkal-customer";
const rememberedFields = ["name", "phone", "area", "address"];

function whatsappLink(text) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
}

function fieldValue(name) {
  return orderForm.elements[name].value.trim().replace(/\s+/g, " ");
}

function phoneNumber() {
  return fieldValue("phone").replace(/[\s()-]/g, "");
}

const orderChecks = {
  name: () => (fieldValue("name") ? "" : "Please enter your name."),
  phone: () => {
    if (!phoneNumber()) return "Please enter your phone number.";
    return /^(?:0|\+92)3\d{9}$/.test(phoneNumber()) ? "" : "Enter a mobile number like 03XXXXXXXXX or +923XXXXXXXXX.";
  },
  area: () => (fieldValue("area") ? "" : "Please select your area."),
  address: () => (fieldValue("address") ? "" : "Please enter your full address."),
};

function showFieldError(name, message) {
  const field = orderForm.elements[name];
  if (message) field.setAttribute("aria-invalid", "true");
  else field.removeAttribute("aria-invalid");
  document.querySelector("#order-" + name + "-error").textContent = message;
}

function orderIsReady() {
  if (!bag.size) {
    showToast(null, "Your bag is empty", "Add some seafood or a deal first");
    return false;
  }
  const invalid = Object.keys(orderChecks).filter((name) => {
    const message = orderChecks[name]();
    showFieldError(name, message);
    return message;
  });
  if (invalid.length) orderForm.elements[invalid[0]].focus();
  return !invalid.length;
}

function orderLines() {
  return [...bag].map(([id, quantity]) => {
    const product = products.get(id);
    const total = product.price * quantity;
    const text = product.type === "deal"
      ? product.name + " × " + quantity
      : product.name + " – " + quantity + " kg × " + formatPrice(product.price);
    return { text: text + " = " + formatPrice(total), total };
  });
}

function orderMessage() {
  const lines = orderLines();
  const total = formatPrice(lines.reduce((sum, line) => sum + line.total, 0));
  const divider = "----------------------------------";
  return [
    "*NEW ORDER — TAWAKKAL SEAFOOD (KARACHI)* 🐟",
    divider,
    "*Customer:* " + fieldValue("name"),
    "*Phone:* " + phoneNumber(),
    "*Area:* " + fieldValue("area"),
    "*Address:* " + fieldValue("address"),
    "*Delivery Time:* " + fieldValue("time"),
    "",
    "*Order Items:*",
    ...lines.map((line, index) => (index + 1) + ". " + line.text),
    "",
    "*Subtotal:* " + total,
    "*Delivery:* FREE (All Karachi)",
    "*Total Payable:* " + total,
    "*Payment:* Cash on Delivery",
    "*Notes:* " + (fieldValue("notes") || "-"),
    divider,
    "Please confirm my order!",
  ].join("\n");
}

function showSuccess(visible) {
  cartBody.hidden = visible;
  orderSuccess.hidden = !visible;
  if (!visible) return;
  clearNotice();
  cart.querySelector(".toast")?.remove();
}

function saveCustomer() {
  try {
    localStorage.setItem(customerKey, JSON.stringify(Object.fromEntries(
      rememberedFields.map((name) => [name, orderForm.elements[name].value]),
    )));
  } catch {
    // Ordering still works without remembered details.
  }
}

try {
  const customer = JSON.parse(localStorage.getItem(customerKey)) || {};
  for (const name of rememberedFields) {
    if (typeof customer[name] === "string") orderForm.elements[name].value = customer[name];
  }
} catch {
  // Start with an empty form.
}

orderForm.addEventListener("input", (event) => {
  if (event.target.name in orderChecks) showFieldError(event.target.name, "");
});
orderForm.addEventListener("change", saveCustomer);

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!orderIsReady()) return;
  saveCustomer();
  window.open(whatsappLink(orderMessage()), "_blank", "noopener,noreferrer");

  document.querySelector("#success-items").replaceChildren(...orderLines().map((line) => {
    const item = document.createElement("li");
    item.textContent = line.text;
    return item;
  }));
  document.querySelector("#success-total").textContent = document.querySelector("#cart-total").textContent;
  showSuccess(true);
  document.querySelector("#order-success-title").focus();
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Must sit inside the open dialog: the rest of the page cannot take focus.
    const area = document.createElement("textarea");
    area.className = "sr-only";
    area.value = text;
    cart.append(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    return copied;
  }
}

const copyOrder = document.querySelector("#copy-order");
copyOrder.addEventListener("click", async () => {
  if (!orderIsReady()) return;
  const copied = await copyText(orderMessage());
  copyOrder.focus();
  showToast(null, copied ? "Order details copied" : "Could not copy the order details");
});

document.querySelector("#continue-shopping").addEventListener("click", () => cart.close());
document.querySelector("#back-to-bag").addEventListener("click", () => {
  showSuccess(false);
  cart.querySelector(".close").focus();
});
document.querySelector("#clear-bag").addEventListener("click", () => {
  bag.clear();
  saveBag();
  renderBag();
  orderForm.elements.notes.value = "";
  orderForm.elements.time.selectedIndex = 0;
  cart.close();
});
cart.addEventListener("close", () => showSuccess(false));

// Floating WhatsApp button. It steps aside while one of these controls is underneath it.
const whatsappFloat = document.querySelector("#whatsapp-float");
whatsappFloat.href = whatsappLink(WHATSAPP_GREETING);
const floatObstacles = document.querySelectorAll("[data-add], #video-toggle, .home-form button, .wholesale-form button");
let floatObserver;

function watchFloat() {
  floatObserver?.disconnect();
  const covered = new Set();
  const { offsetLeft: left, offsetTop: top, offsetWidth, offsetHeight } = whatsappFloat;
  const margins = [
    -top,
    left + offsetWidth - document.documentElement.clientWidth,
    top + offsetHeight - window.innerHeight,
    -left,
  ];
  floatObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) covered.add(entry.target);
      else covered.delete(entry.target);
    }
    whatsappFloat.classList.toggle("is-aside", covered.size > 0);
  }, { rootMargin: margins.map((value) => Math.round(value) + "px").join(" ") });
  for (const obstacle of floatObstacles) floatObserver.observe(obstacle);
}
watchFloat();
window.addEventListener("resize", watchFloat);

for (const carousel of document.querySelectorAll("[data-featured]:not([hidden])")) {
  const track = carousel.querySelector(".products");
  const [previous, next] = carousel.querySelectorAll("[data-slide]");

  function updateControls() {
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  }

  for (const button of [previous, next]) {
    button.addEventListener("click", () => {
      const [first, second] = track.children;
      if (!second) return;
      const step = second.offsetLeft - first.offsetLeft;
      track.scrollBy({
        left: Number(button.dataset.slide) * step,
        behavior: motionPreference.matches ? "instant" : "smooth",
      });
    });
  }

  track.addEventListener("scroll", updateControls, { passive: true });
  new ResizeObserver(updateControls).observe(track);
  updateControls();
}


function openBagFromLink() {
  if (location.hash === "#cart" && !cart.open) cart.showModal();
}
window.addEventListener("hashchange", openBagFromLink);
openBagFromLink();
