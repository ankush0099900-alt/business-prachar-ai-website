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
  const toggle = $('[data-menu-toggle]', header || document);
  if (!header || !toggle) return;

  const setOpen = (open) => {
    header.toggleAttribute('data-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    const icon = $('use', toggle);
    if (icon) icon.setAttribute('href', open ? '#i-close' : '#i-menu');
  };

  toggle.addEventListener('click', () => setOpen(!header.hasAttribute('data-open')));
  header.addEventListener('click', (event) => {
    if (event.target.closest('nav a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.hasAttribute('data-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (event) => {
    if (header.hasAttribute('data-open') && !header.contains(event.target)) setOpen(false);
  });
  // Close the panel when the layout switches back to desktop.
  window.matchMedia('(min-width: 961px)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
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

/** Screenshot slider: centre mode with swipe (native scroll-snap), arrows, dots and autoplay. */
function initSlider() {
  const slider = $('[data-slider]');
  const track = slider ? $('[data-slider-track]', slider) : null;
  if (!track) return;
  const slides = $$(':scope > li', track);
  if (slides.length < 2) return;

  const dotsBox = $('[data-slider-dots]', slider);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const AUTOPLAY_MS = 4000;
  let active = -1;
  let paused = false;
  let inView = false;
  let frame = 0;

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${index + 1} of ${slides.length}`);
  });

  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    const title = $('h3', slide);
    dot.setAttribute('aria-label', `Show ${title ? title.textContent : `screen ${index + 1}`}`);
    dot.dataset.index = String(index);
    if (dotsBox) dotsBox.append(dot);
    return dot;
  });

  const setActive = (index) => {
    if (index === active) return;
    active = index;
    slides.forEach((slide, i) => slide.toggleAttribute('data-active', i === index));
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  };

  const goTo = (index, smooth = true) => {
    const slide = slides[(index + slides.length) % slides.length];
    track.scrollTo({
      left: slide.offsetLeft + slide.offsetWidth / 2 - track.clientWidth / 2,
      behavior: smooth && !reduceMotion.matches ? 'smooth' : 'auto',
    });
  };

  // The slide nearest the middle of the track is the active one.
  const syncActive = () => {
    frame = 0;
    const middle = track.scrollLeft + track.clientWidth / 2;
    let nearest = 0;
    slides.forEach((slide, i) => {
      const distance = Math.abs(slide.offsetLeft + slide.offsetWidth / 2 - middle);
      const best = Math.abs(slides[nearest].offsetLeft + slides[nearest].offsetWidth / 2 - middle);
      if (distance < best) nearest = i;
    });
    setActive(nearest);
  };

  track.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(syncActive);
  }, { passive: true });

  // A side slide is brought to the middle first; only the middle one opens the viewer.
  track.addEventListener('click', (event) => {
    const slide = event.target.closest('li');
    const index = slides.indexOf(slide);
    if (index >= 0 && index !== active) {
      event.stopPropagation();
      goTo(index);
    }
  });

  $('[data-slider-prev]', slider)?.addEventListener('click', () => goTo(active - 1));
  $('[data-slider-next]', slider)?.addEventListener('click', () => goTo(active + 1));
  dotsBox?.addEventListener('click', (event) => {
    const dot = event.target.closest('button[data-index]');
    if (dot) goTo(Number(dot.dataset.index));
  });
  slider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') goTo(active - 1);
    if (event.key === 'ArrowRight') goTo(active + 1);
  });

  // Autoplay: only while visible, never while the visitor is using the slider.
  const pause = () => { paused = true; };
  const resume = () => { paused = false; };
  slider.addEventListener('pointerenter', pause);
  slider.addEventListener('pointerleave', resume);
  slider.addEventListener('focusin', pause);
  slider.addEventListener('focusout', (event) => {
    if (!slider.contains(event.relatedTarget)) resume();
  });
  track.addEventListener('touchstart', pause, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; }, { threshold: 0.5 }).observe(slider);
  }
  window.setInterval(() => {
    if (paused || !inView || document.hidden || reduceMotion.matches || $('[data-lightbox-dialog]')?.open) return;
    goTo(active + 1);
  }, AUTOPLAY_MS);

  window.addEventListener('resize', () => goTo(active, false));

  // Start on the middle screen so both sides show a neighbour.
  const start = Math.floor(slides.length / 2);
  slider.setAttribute('data-ready', '');
  setActive(start);
  goTo(start, false);
}

/** "Who it is for": endless ticker. The items are copied (copies hidden from screen readers)
    so moving the list by half its width loops without a jump. Tap pauses it on touch screens. */
function initMarquee() {
  const box = $('[data-marquee]');
  const list = box ? $('ul', box) : null;
  if (!list || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  box.setAttribute('data-ready', '');
  const originals = $$(':scope > li', list);
  // One half of the list must be at least as wide as the widest screen, else a gap shows.
  const setWidth = list.scrollWidth;
  const sets = Math.max(1, Math.ceil(Math.max(box.clientWidth, 1920) / setWidth));
  for (let i = 1; i < sets * 2; i += 1) {
    originals.forEach((item) => {
      const copy = item.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      list.append(copy);
    });
  }

  const PIXELS_PER_SECOND = 40;
  const setSpeed = () => {
    box.style.setProperty('--marquee-time', `${Math.max(12, list.scrollWidth / 2 / PIXELS_PER_SECOND)}s`);
  };
  setSpeed();
  window.addEventListener('resize', setSpeed);
  box.addEventListener('click', () => box.toggleAttribute('data-paused'));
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

initPlayLinks();
initMenu();
initActiveNav();
initFaq();
initScreenshots();
initSlider();
initMarquee();
initLightbox();
initYear();
