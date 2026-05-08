// ============================================================
//  ZWEI — layout.js  [FUTURISTIC]
//  Injects shared nav + footer into every page
// ============================================================

(function () {
  const NAV_HTML = `
<nav class="nav" role="navigation">
  <div class="nav__inner">

    <a href="index.html" class="nav__logo" aria-label="Zwei Home">
      <img src="assets/logo.png" alt="Zwei">
    </a>

    <div class="nav__sys" aria-hidden="true">
      <div class="nav__sys-dot"></div>
      <span>ZWEI_OS</span>
      <span>·</span>
      <span id="nav-time">00:00:00</span>
    </div>

    <div class="nav__links">
      <a href="shop.html"  class="nav__link" data-i18n="nav.home"></a>
      <a href="shop.html"   class="nav__link" data-i18n="nav.shop"></a>
      <a href="custom.html" class="nav__link" data-i18n="nav.custom"></a>
    </div>

    <div class="nav__actions">
      <div class="lang-switcher" role="group" aria-label="Language">
        <button class="lang-btn" data-lang="en">EN</button>
        <button class="lang-btn" data-lang="ar">عر</button>
        <button class="lang-btn" data-lang="de">DE</button>
      </div>

      <a href="cart.html" class="nav__cart" aria-label="Cart">
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6">
          <path stroke-linecap="round" stroke-linejoin="round"
            d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0"/>
        </svg>
        <span class="cart-badge" style="display:none">0</span>
      </a>

      <button class="nav__hamburger" aria-label="Menu" aria-expanded="false">
        <span></span><span></span><span></span>
      </button>
    </div>

  </div>
</nav>

<div class="nav__drawer" aria-hidden="true">
  <div class="nav__drawer-links">
    <a href="shop.html"  class="nav__link" data-i18n="nav.home"></a>
    <a href="shop.html"   class="nav__link" data-i18n="nav.shop"></a>
    <a href="custom.html" class="nav__link" data-i18n="nav.custom"></a>
    <a href="cart.html"   class="nav__link" data-i18n="nav.cart"></a>
  </div>
  <div class="lang-switcher">
    <button class="lang-btn" data-lang="en">EN</button>
    <button class="lang-btn" data-lang="ar">عر</button>
    <button class="lang-btn" data-lang="de">DE</button>
  </div>
</div>

<div class="nav-spacer"></div>
<div id="toast"></div>
`;

  const FOOTER_HTML = `
<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <img src="assets/logo.png" alt="Zwei" class="footer__brand-logo">
        <p class="footer__tagline" data-i18n="footer.tagline"></p>
        <p class="footer__sys-id" aria-hidden="true">SYS::ZWEI_STORE · EG · v2.0</p>
      </div>

      <div>
        <div class="footer__col-title" data-i18n="footer.shop_title"></div>
        <nav class="footer__links">
          <a href="shop.html"             data-i18n="footer.all_products"></a>
          <a href="shop.html?cat=tshirts" data-i18n="footer.tshirts"></a>
          <a href="shop.html?cat=pants"   data-i18n="footer.pants"></a>
          <a href="custom.html"           data-i18n="footer.custom"></a>
        </nav>
      </div>

      <div>
        <div class="footer__col-title" data-i18n="footer.support_title"></div>
        <nav class="footer__links">
          <a href="shipping.html" data-i18n="footer.shipping_info"></a>
        </nav>
      </div>

      <div>
        <div class="footer__col-title" data-i18n="footer.legal_title"></div>
        <nav class="footer__links">
          <a href="privacy.html"  data-i18n="footer.privacy"></a>
          <a href="shipping.html" data-i18n="footer.shipping"></a>
          <a href="refund.html"   data-i18n="footer.refund"></a>
          <a href="tos.html"      data-i18n="footer.tos"></a>
        </nav>
      </div>
    </div>

    <div class="footer__bottom">
      <span class="footer__copy" data-i18n="footer.copyright"></span>
      <span class="footer__copy" data-i18n="footer.made_in"></span>
    </div>
  </div>
</footer>
`;

  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('afterbegin', NAV_HTML);
    document.body.insertAdjacentHTML('beforeend', FOOTER_HTML);

    // Live clock in nav
    function updateClock() {
      const el = document.getElementById('nav-time');
      if (el) {
        const now = new Date();
        el.textContent = now.toTimeString().slice(0, 8);
      }
    }
    updateClock();
    setInterval(updateClock, 1000);
  });
})();
