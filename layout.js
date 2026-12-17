"use strict";

// Header, navigation, footer, bag and WhatsApp button shared by every page.
// Loaded without defer so the header is in place before the page first paints.
const NAV_LINKS = [
  ["index", "Home"],
  ["about", "About Us"],
  ["shop", "Shop"],
  ["deals", "Combo Deals"],
  ["videos", "Videos"],
  ["faq", "FAQ"],
  ["contact", "Contact Us"],
  ["wholesale", "Wholesale Orders"],
];
const currentPage = location.pathname.split("/").pop().replace(/\.html$/, "") || "index";

const KARACHI_AREAS = [
  "DHA / Clifton",
  "PECHS / Bahadurabad / Tariq Road",
  "Gulshan-e-Iqbal / Gulistan-e-Johar",
  "North Nazimabad / Federal B Area",
  "Malir / Shah Faisal / Korangi",
  "Saddar / Garden / Nazimabad",
  "Other Karachi Area",
];
const DELIVERY_TIMES = [
  "As soon as possible",
  "Morning (10am–1pm)",
  "Afternoon (1pm–5pm)",
  "Evening (5pm–9pm)",
];
const WHATSAPP_ICON = '<svg class="whatsapp-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.030-.967-.273-.099-.471-.148-.67.150-.197.297-.767.966-.940 1.164-.173.199-.347.223-.644.075-.297-.150-1.255-.463-2.390-1.475-.883-.788-1.480-1.761-1.653-2.059-.173-.297-.018-.458.130-.606.134-.133.298-.347.446-.520.149-.174.198-.298.298-.497.099-.198.050-.371-.025-.520-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.500-.669-.510-.173-.008-.371-.010-.570-.010-.198 0-.520.074-.792.372-.272.297-1.040 1.016-1.040 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.200 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.360.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.570-.347m-5.421 7.403h-.004a9.870 9.870 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.860 9.860 0 0 1-1.510-5.260c.001-5.450 4.436-9.884 9.888-9.884 2.640 0 5.122 1.030 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.450-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.050 0C5.495 0 .160 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893a11.821 11.821 0 0 0-3.480-8.413Z"/></svg>';

function insertHere(markup) {
  document.currentScript.insertAdjacentHTML("beforebegin", markup);
}

// Every link with data-whatsapp gets its address from setWhatsappLinks() in shop.js.
function whatsappButton(className, text) {
  return `<a class="${className}" data-whatsapp target="_blank" rel="noopener noreferrer" aria-label="Chat with Tawakkal Seafood on WhatsApp">${WHATSAPP_ICON}<span>${text}</span></a>`;
}

function renderHeader() {
  const links = NAV_LINKS.map(([page, label]) => (
    `<a href="${page}.html"${page === currentPage ? ' aria-current="page"' : ""}>${label}</a>`
  )).join("");
  insertHere(`
  <div class="market-bar"><span>SEAFOOD MARKET</span><span class="market-delivery">✓ Free delivery across Karachi</span><span>KARACHI, PAKISTAN</span></div>
  <header class="site-header">
    <div class="wrap nav">
      <button class="menu-toggle" id="menu-toggle" type="button" aria-label="Menu" aria-expanded="false" aria-controls="main-nav"><span aria-hidden="true"></span></button>
      <a class="brand" href="index.html"><img src="assets/Logo.jpeg" alt="Tawakkal" width="640" height="640"></a>
      <nav id="main-nav" aria-label="Main navigation">${links}${whatsappButton("button button-whatsapp menu-whatsapp", "WhatsApp Us")}</nav>
      <div class="nav-actions">
        ${whatsappButton("header-whatsapp", "WhatsApp Us")}
        <button class="bag" id="open-cart" type="button">Bag <span id="cart-count">0</span></button>
      </div>
    </div>
  </header>`);
}

function renderWellness() {
  const dealsLink = ["index", "deals"].includes(currentPage) ? "#deals" : "deals.html";
  insertHere(`
  <section class="wrap wellness" aria-labelledby="wellness-title">
    <div class="wellness-inner">
      <div class="wellness-copy">
        <p class="wellness-label">WELLNESS &amp; NUTRITION</p>
        <h2 id="wellness-title">Why Fresh, Unfrozen Seafood Matters for Your Family</h2>
        <p>Unlike stale market fish that loses nutrients over days, freshly caught Arabian Sea seafood keeps more of its <strong>Omega-3 fatty acids, lean protein, iodine and heart-healthy vitamins</strong> — with clean taste and no fishy smell.</p>
        <ul class="wellness-tags">
          <li><span aria-hidden="true">♥</span> Heart &amp; Brain Health (Omega-3)</li>
          <li><span aria-hidden="true">💪</span> High Lean Protein</li>
          <li><span aria-hidden="true">❄️</span> Hygienic Cold-Chain Delivery</li>
        </ul>
      </div>
      <div class="wellness-actions">
        <a class="button wellness-deals" href="${dealsLink}">Claim Free Karachi Delivery</a>
        ${whatsappButton("button wellness-whatsapp", "Chat With Us on WhatsApp")}
      </div>
    </div>
  </section>`);
}

function renderFooter() {
  const options = (values) => values.map((value) => `<option>${value}</option>`).join("");
  const shopLink = ["index", "shop"].includes(currentPage) ? "#shop" : "shop.html";
  insertHere(`
  <footer class="site-footer">
    <section class="newsletter" aria-labelledby="newsletter-title">
      <div class="wrap newsletter-inner">
        <div><h2 id="newsletter-title">Catch the next update</h2><p>Sign up for seasonal seafood, cooking ideas, and shop updates.</p></div>
        <form id="newsletter-form" class="home-form">
          <label for="newsletter-email">Email address</label>
          <div class="newsletter-fields"><input id="newsletter-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" maxlength="254" required><button class="button button-light" type="submit">Sign up</button></div>
          <p class="form-note">No spam — only fresh catch updates and offers.</p>
          <p class="form-status" id="newsletter-status" role="status"></p>
        </form>
      </div>
    </section>
    <div class="wrap footer-grid">
      <div class="footer-brand">
        <a class="brand" href="index.html"><img src="assets/Logo.jpeg" alt="Tawakkal" width="640" height="640"></a>
        <p>Fish and seafood for Pakistani kitchens.</p>
      </div>
      <div class="footer-links">
        <h2>Explore</h2>
        <a href="shop.html">Shop seafood</a>
        <a href="deals.html">Combo Deals</a>
        <a href="videos.html">Videos</a>
        <a href="about.html">About Us</a>
        <a href="wholesale.html">Wholesale Orders</a>
      </div>
      <div class="footer-links">
        <h2>Get in touch</h2>
        <a href="contact.html">Contact Us</a>
        <a href="faq.html">FAQ</a>
        <p>Karachi, Sindh, Pakistan</p>
      </div>
    </div>
    <div class="wrap footer-bottom">
      <small>&copy; Tawakkal</small>
      <a href="#top">Back to top <span aria-hidden="true">&uarr;</span></a>
    </div>
  </footer>
  <a class="whatsapp-float" id="whatsapp-float" target="_blank" rel="noopener noreferrer" aria-label="Chat with Tawakkal on WhatsApp">${WHATSAPP_ICON}</a>
  <p id="cart-status" class="sr-only" role="status"></p>
  <dialog id="cart" aria-labelledby="bag-title">
    <div class="cart-header">
      <div>
        <h2 id="bag-title">Your Seafood Order</h2>
        <p class="free-delivery">✓ Free delivery anywhere in Karachi</p>
      </div>
      <form method="dialog"><button class="close" aria-label="Close bag">×</button></form>
    </div>
    <div id="cart-notice" role="status" tabindex="-1"></div>
    <div class="cart-body" id="cart-body">
      <div id="cart-items"></div>
      <div class="cart-empty" id="cart-empty" hidden>
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 8h12l1.2 12.5H4.8Z"/><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5"/></svg>
        <h3>Your bag is empty</h3>
        <p>Add some fresh catch to get started.</p>
        <a class="button button-dark" id="cart-shop" href="${shopLink}">Shop the catch</a>
      </div>
      <form id="order-form" class="order-form" novalidate hidden>
        <h3>Delivery details</h3>
        <div class="field">
          <label for="order-name">Your Name <span aria-hidden="true">*</span></label>
          <input id="order-name" name="name" autocomplete="name" placeholder="e.g. Ahmed Khan" maxlength="100" required aria-describedby="order-name-error">
          <p class="field-error" id="order-name-error"></p>
        </div>
        <div class="field">
          <label for="order-phone">Phone Number <span aria-hidden="true">*</span></label>
          <input id="order-phone" name="phone" type="tel" autocomplete="tel" placeholder="03XX XXXXXXX" maxlength="24" required aria-describedby="order-phone-error">
          <p class="field-error" id="order-phone-error"></p>
        </div>
        <div class="field">
          <label for="order-area">Karachi Area <span aria-hidden="true">*</span></label>
          <select id="order-area" name="area" required aria-describedby="order-area-error"><option value="">Select your area</option>${options(KARACHI_AREAS)}</select>
          <p class="field-error" id="order-area-error"></p>
        </div>
        <div class="field">
          <label for="order-time">Delivery Time (optional)</label>
          <select id="order-time" name="time">${options(DELIVERY_TIMES)}</select>
        </div>
        <div class="field field-wide">
          <label for="order-address">Full Address <span aria-hidden="true">*</span></label>
          <textarea id="order-address" name="address" rows="2" autocomplete="street-address" placeholder="House / Flat #, Street, Block or Phase" maxlength="250" required aria-describedby="order-address-error"></textarea>
          <p class="field-error" id="order-address-error"></p>
        </div>
        <div class="field field-wide">
          <label for="order-notes">Order Notes (optional)</label>
          <textarea id="order-notes" name="notes" rows="2" placeholder="e.g. Please cut the fish for karahi" maxlength="300"></textarea>
        </div>
        <div class="order-totals field-wide">
          <dl>
            <dt>Subtotal</dt><dd id="cart-subtotal"></dd>
            <dt>Delivery Fee (All Karachi)</dt><dd class="is-free">FREE</dd>
            <dt class="is-total">Total Payable</dt><dd class="is-total" id="cart-total"></dd>
          </dl>
          <p>Payment: Cash on Delivery</p>
        </div>
        <div class="cart-actions field-wide">
          <button class="button button-whatsapp" type="submit">${WHATSAPP_ICON}Confirm Order on WhatsApp</button>
          <button class="button button-outline" id="copy-order" type="button">Copy Order Details</button>
          <button class="button button-outline" id="continue-shopping" type="button">Continue shopping</button>
        </div>
      </form>
    </div>
    <div class="order-success" id="order-success" hidden>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.300 3 3 6-6.300"/></svg>
      <h3 id="order-success-title" tabindex="-1">Your order is ready in WhatsApp — just press Send!</h3>
      <div class="order-totals">
        <ul id="success-items"></ul>
        <dl>
          <dt>Delivery</dt><dd class="is-free">FREE</dd>
          <dt class="is-total">Total Payable</dt><dd class="is-total" id="success-total"></dd>
        </dl>
        <p>Payment: Cash on Delivery</p>
      </div>
      <div class="cart-actions">
        <button class="button button-dark" id="clear-bag" type="button">Clear bag &amp; continue shopping</button>
        <button class="button button-outline" id="back-to-bag" type="button">Back to bag</button>
      </div>
    </div>
  </dialog>`);
}
