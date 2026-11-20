"use strict";

const cards = [...document.querySelectorAll(".product")];
const products = new Map(cards.map((card) => [card.dataset.id, {
  name: card.querySelector("h3").textContent,
  price: Number(card.dataset.price),
}]));
const catalogueGroups = [...document.querySelectorAll("[data-catalogue-group]")];
const cardsById = new Map(cards.map((card) => [card.dataset.id, card]));

for (const section of document.querySelectorAll("[data-featured]")) {
  const grid = section.querySelector(".products");
  for (const id of section.dataset.featured.split(/\s+/)) {
    const card = cardsById.get(id);
    if (card) grid.append(card.cloneNode(true));
  }
  section.hidden = !grid.childElementCount;
}

const shoppingCards = document.querySelectorAll(".product");
const filters = [...document.querySelectorAll("[data-filter]")];
const search = document.querySelector("#search");
const results = document.querySelector("#results");
const emptyResults = document.querySelector("#empty-results");
const cart = document.querySelector("#cart");
const cartItems = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartStatus = document.querySelector("#cart-status");
const cartSummary = document.querySelector("#cart-summary");
const cartTotal = document.querySelector("#cart-total");
const startCheckout = document.querySelector("#start-checkout");
const storageKey = "namak-and-tide-bag";
const money = new Intl.NumberFormat("en-PK");
let category = "all";
const bag = loadBag();

function loadBag() {
  const saved = new Map();
  try {
    const data = JSON.parse(localStorage.getItem(storageKey)) || {};
    for (const id of products.keys()) {
      if (Number.isSafeInteger(data[id]) && data[id] > 0 && data[id] <= 99) {
        saved.set(id, data[id]);
      }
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

function quantityButton(id, product, delta, disabled) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.id = id;
  button.dataset.delta = delta;
  button.textContent = delta > 0 ? "+" : "−";
  button.setAttribute("aria-label", (delta > 0 ? "Add" : "Remove") + " 1 kg of " + product.name);
  button.disabled = disabled;
  return button;
}

function renderBag() {
  const focused = cartItems.contains(document.activeElement) ? document.activeElement.dataset : {};
  let focusTarget;
  let weight = 0;
  let subtotal = 0;
  cartItems.replaceChildren();

  for (const [id, quantity] of bag) {
    const product = products.get(id);
    weight += quantity;
    subtotal += product.price * quantity;

    const row = document.createElement("div");
    row.className = "cart-row";
    const title = document.createElement("strong");
    title.textContent = product.name;
    const info = document.createElement("div");
    const linePrice = document.createElement("p");
    linePrice.textContent = formatPrice(product.price * quantity);
    info.append(title, linePrice);
    const controls = document.createElement("div");
    controls.className = "cart-quantity";
    const minus = quantityButton(id, product, -1, false);
    const plus = quantityButton(id, product, 1, quantity === 99);
    controls.append(minus, quantity + " kg", plus);
    row.append(info, controls);
    cartItems.append(row);
    if (focused.id === id) {
      focusTarget = focused.delta === "1" && !plus.disabled ? plus : minus;
    }
  }

  if (!weight) cartItems.textContent = "Your bag is empty.";
  cartCount.textContent = weight;
  cartSummary.hidden = weight === 0;
  startCheckout.hidden = weight === 0;
  cartTotal.textContent = "Rs. " + money.format(subtotal);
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
  cartStatus.textContent = products.get(id).name + " in bag: " + quantity + " kg.";
}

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

for (const card of shoppingCards) {
  card.querySelector(".add").addEventListener("click", () => changeQuantity(card.dataset.id, 1));
}
document.querySelector("#open-cart").addEventListener("click", () => cart.showModal());
cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-id]");
  if (button) changeQuantity(button.dataset.id, Number(button.dataset.delta));
});
filterProducts();
renderBag();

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
const detailWeight = document.querySelector("#detail-weight");
let selectedProduct;

for (const card of shoppingCards) {
  const heading = card.querySelector("h3");
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "product-link";
  trigger.textContent = heading.textContent;
  heading.replaceChildren(trigger);
  trigger.addEventListener("click", () => {
    selectedProduct = card.dataset.id;
    const product = products.get(selectedProduct);
    const image = document.querySelector("#detail-image");
    const source = card.querySelector("img");
    image.src = source.src;
    image.alt = source.alt;
    document.querySelector("#detail-title").textContent = product.name;
    document.querySelector("#detail-description").textContent = heading.nextElementSibling.textContent;
    document.querySelector("#detail-price").textContent = formatPrice(product.price) + " / kg";
    detailForm.reset();
    detail.showModal();
  });
}

detailForm.addEventListener("submit", (event) => {
  event.preventDefault();
  changeQuantity(selectedProduct, detailWeight.valueAsNumber);
  detail.close();
  cart.showModal();
});

const checkout = document.querySelector("#checkout");
const checkoutForm = document.querySelector("#checkout-form");
const addressFields = document.querySelector("#address-fields");
const confirmation = document.querySelector("#confirmation");
const phone = checkoutForm.elements.phone;

function orderSummary() {
  const pickup = checkoutForm.elements.fulfilment.value === "pickup";
  const items = [...bag].map(([id, weight]) => ({
    name: products.get(id).name,
    weight,
    total: products.get(id).price * weight,
  }));
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const delivery = pickup ? 0 : 250;
  const payment = pickup ? "Cash at pickup" : "Cash on delivery";
  return { pickup, items, subtotal, delivery, payment };
}

function renderSummary(order, items, totals) {
  items.replaceChildren(...order.items.map((item) => {
    const line = document.createElement("li");
    line.textContent = item.name + " × " + item.weight + " kg · " + formatPrice(item.total);
    return line;
  }));
  totals.replaceChildren();
  for (const [label, amount] of [
    ["Subtotal", order.subtotal],
    [order.pickup ? "Pickup" : "Delivery", order.delivery],
    ["Total", order.subtotal + order.delivery],
  ]) {
    const term = document.createElement("dt");
    const value = document.createElement("dd");
    term.textContent = label;
    value.textContent = formatPrice(amount);
    totals.append(term, value);
  }
}

function renderCheckout() {
  const order = orderSummary();
  addressFields.disabled = order.pickup;
  addressFields.hidden = order.pickup;
  document.querySelector("#payment-label").textContent = order.payment;
  renderSummary(order, document.querySelector("#checkout-items"), document.querySelector("#checkout-totals"));
}

startCheckout.addEventListener("click", () => {
  if (!bag.size) return;
  renderCheckout();
  cart.close();
  checkout.showModal();
});
document.querySelector("#back-to-bag").addEventListener("click", () => {
  checkout.close();
  cart.showModal();
});
checkoutForm.elements.fulfilment.addEventListener("change", renderCheckout);

for (const field of [checkoutForm.elements.name, phone, checkoutForm.elements.address, checkoutForm.elements.area]) {
  field.addEventListener("input", () => field.setCustomValidity(""));
}

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!bag.size) return;

  const order = orderSummary();
  const requiredFields = [checkoutForm.elements.name];
  if (!order.pickup) requiredFields.push(checkoutForm.elements.address, checkoutForm.elements.area);
  for (const field of requiredFields) {
    field.setCustomValidity(field.value.trim() ? "" : "Enter a value for this field.");
  }
  const number = phone.value.trim().replace(/[\s()-]/g, "");
  phone.setCustomValidity(/^(?:0|\+92)3\d{9}$/.test(number) ? "" : "Enter a Pakistani mobile number.");
  if (!checkoutForm.reportValidity()) return;

  document.querySelector("#order-reference").textContent = "NT-" + Array.from(crypto.getRandomValues(new Uint8Array(4)), (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();
  document.querySelector("#order-fulfilment").textContent = (order.pickup ? "Karachi pickup" : "Karachi delivery") + " · " + order.payment;
  renderSummary(order, document.querySelector("#receipt-items"), document.querySelector("#receipt-totals"));
  checkoutForm.reset();
  bag.clear();
  saveBag();
  renderBag();
  checkout.close();
  confirmation.showModal();
});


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

