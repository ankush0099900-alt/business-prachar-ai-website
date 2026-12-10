/* Business Prachar AI website: small, dependency-free helpers.
   Every feature checks that its elements exist, so the same file works on all pages. */
/** Edit here when the app is live on Google Play. Leave empty until then. */


const SITE = {
  playStoreUrl: '',
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Google Play buttons: real link once SITE.playStoreUrl is set, else "Coming soon". */
function initPlayLinks() {
  if (!SITE.playStoreUrl) return;
  $$('[data-play-link]').forEach((link) => {
    link.href = SITE.playStoreUrl;
    link.target = '_blank';
    link.rel = 'noopener';
    const label = $('span', link);
    if (label) label.textContent = 'Get it on Google Play';
  });
}

/** Mobile menu: toggle, close on link click, Escape or outside click. */
function initMenu() {
  const header = $('.site-header');
  const toggle = $('[data-menu-toggle]', header);
  if (!header || !toggle) return;

  const setOpen = (open) => {
    header.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    $('use', toggle)?.setAttribute('href', open ? '#i-close' : '#i-menu');
  };

  toggle.addEventListener('click', () => setOpen(!header.hasAttribute('data-open')));
  header.addEventListener('click', (e) => e.target.closest('nav a') && setOpen(false));
  document.addEventListener('click', (e) => header.hasAttribute('data-open') && !header.contains(e.target) && setOpen(false));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && header.hasAttribute('data-open') && (setOpen(false), toggle.focus()));
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => e.matches && setOpen(false));
}

/** Marks the menu link of the section in view. */
function initActiveNav() {
  const links = $$('.site-header nav ul a[href^="#"]');
  if (!links.length || !('IntersectionObserver' in window)) return;
  const byId = new Map(links.map((link) => [link.hash.slice(1), link]));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.removeAttribute('aria-current'));
        const active = byId.get(entry.target.id);
        if (active) active.setAttribute('aria-current', 'true');
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  byId.forEach((_, id) => {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  });
}

/** FAQ: native <details>; opening one closes the others. */
function initFaq() {
  const faq = $('[data-faq]');
  if (!faq) return;
  const items = $$('details', faq);
  items.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      items.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
}

/** Screenshot not added yet: show a clearly named placeholder instead of a broken image. */
function markMissing(img) {
  const frame = img.closest('.phone');
  if (!frame) return;
  frame.classList.add('is-missing');
  frame.dataset.file = img.getAttribute('src');
  const button = img.closest('[data-lightbox]');
  if (button) {
    button.disabled = true;
    button.setAttribute('aria-label', `${img.alt} (screenshot not added yet)`);
  }
}

function initScreenshots() {
  $$('.phone img').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) markMissing(img);
    else img.addEventListener('error', () => markMissing(img), { once: true });
  });
}

/** Lightbox for the screenshot gallery (keyboard: arrows, Escape). */
function initLightbox() {
  const dialog = $('[data-lightbox-dialog]');
  const buttons = $$('[data-lightbox]');
  if (!dialog || !buttons.length || typeof dialog.showModal !== 'function') return;

  const image = $('img', dialog);
  const caption = $('figcaption', dialog);
  let current = 0;

  const available = () => buttons.filter((button) => !button.disabled);

  const show = (button) => {
    const img = $('img', button);
    const title = button.parentElement ? $('h3', button.parentElement) : null;
    image.src = img.currentSrc || img.src;
    image.alt = img.alt;
    caption.textContent = title ? title.textContent : '';
  };

  const step = (direction) => {
    const list = available();
    if (!list.length) return;
    const index = list.indexOf(buttons[current]);
    const next = list[(index + direction + list.length) % list.length];
    current = buttons.indexOf(next);
    show(next);
  };

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-lightbox]');
    if (!button || button.disabled) return;
    current = buttons.indexOf(button);
    show(button);
    dialog.showModal();
  });

  $('[data-lightbox-close]', dialog)?.addEventListener('click', () => dialog.close());
  $('[data-lightbox-prev]', dialog)?.addEventListener('click', () => step(-1));
  $('[data-lightbox-next]', dialog)?.addEventListener('click', () => step(1));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });
  dialog.addEventListener('close', () => {
    buttons[current]?.focus();
  });
}

function initYear() {
  $$('[data-year]').forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
}

function initHeaderScroll() {
  const header = $('.site-header');
  if (!header) return;
  const sync = () => header.toggleAttribute('data-scrolled', window.scrollY > 8);
  sync();
  window.addEventListener('scroll', sync, { passive: true });
}

initPlayLinks(); initMenu(); initHeaderScroll(); initActiveNav(); initFaq(); initScreenshots(); initLightbox(); initYear();

