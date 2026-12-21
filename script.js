'use strict';

const MOBILE_BREAKPOINT = 992;
const SLIDER_INTERVAL_MS = 4200;
const HEADER_SCROLL_PX = 20;
const PORTFOLIO_FADE_MS = 560;
const NEW_BADGE_WINDOW_DAYS = 7;
const LIGHTBOX_CLOSE_MS = 320;

const TYPEWRITER_WORDS = ['طراح گرافیک', 'دیزاینر بصری', 'خلاق و متفاوت'];
const TYPEWRITER_TYPE_MS = 75;
const TYPEWRITER_DELETE_MS = 35;
const TYPEWRITER_HOLD_MS = 2200;
const TYPEWRITER_SWAP_MS = 380;
const TYPEWRITER_START_MS = 1100;

const SKILL_CIRCUMFERENCE = 326.725;


const body = document.body;
const rootEl = document.documentElement;
const siteHeader = document.getElementById('siteHeader');
const themeToggle = document.getElementById('theme-toggle');
const themeSwitch = document.getElementById('dark-light');
const mobileThemeTgl = document.getElementById('mobileThemeToggle');
const hamburger = document.getElementById('hamburger');
const navMenu = document.getElementById('navMenu');
const navLinks = document.querySelectorAll('.main-menu a');
const catTabs = document.querySelectorAll('.cat-tab');
const portfolioItems = document.querySelectorAll('.portfolio-item');
const pageLoader = document.getElementById('pageLoader');
const cursorGlow = document.getElementById('cursorGlow');
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxBd = document.getElementById('lightboxBackdrop');
const revealEls = document.querySelectorAll('.reveal');
const catTabsWrap = document.getElementById('catTabs');
const catIndicator = document.getElementById('catTabIndicator');
const catSticky = document.querySelector('.cat-tabs-sticky');
const snackbar = document.getElementById('snackbar');
const toTopBtn = document.getElementById('toTop');


let scrollLockCount = 0;
let lastFocusedEl = null;
const portfolioHideTimers = new Map();
let lightboxCloseTimer = null;


function pushScrollLock() {
  scrollLockCount++;
  body.classList.add('no-scroll');
}

function popScrollLock() {
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) body.classList.remove('no-scroll');
}

function isMobileViewport() {
  return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
}

function debounce(fn, ms = 100) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}


function runLoaderProgress() {
  if (!pageLoader) {
    initSkills();
    return;
  }

  function finish() {
    pageLoader.classList.add('done');
    setTimeout(() => {
      if (pageLoader && pageLoader.parentNode) pageLoader.remove();
      initSkills();
    }, 480);
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // short clean hold, then fade
  setTimeout(finish, prefersReduced ? 400 : 1400);
}


function initCursorGlow() {
  if (!cursorGlow) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let cx = mx;
  let cy = my;
  let raf = null;
  let running = false;

  function onMove(e) {
    mx = e.clientX;
    my = e.clientY;
  }

  function tick() {
    cx += (mx - cx) * 0.12;
    cy += (my - cy) * 0.12;
    cursorGlow.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
    raf = requestAnimationFrame(tick);
  }

  function start() {
    if (running || isMobileViewport()) return;
    running = true;
    cursorGlow.classList.add('active');
    document.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
  }

  function stop() {
    if (!running) return;
    running = false;
    cursorGlow.classList.remove('active');
    document.removeEventListener('mousemove', onMove);
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }

  start();
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });
  window.addEventListener('resize', debounce(() => {
    isMobileViewport() ? stop() : start();
  }, 200));
}


function initTheme() {
  // data-theme lives on <html>; the inline head script has already applied the
  // saved theme — here we only keep the controls in sync with reality.
  const isLight = rootEl.getAttribute('data-theme') === 'light';
  if (themeSwitch) themeSwitch.checked = isLight;
}

function toggleTheme() {
  const isLight = rootEl.getAttribute('data-theme') === 'light';
  const next = isLight ? 'dark' : 'light';
  rootEl.setAttribute('data-theme', next);
  try { localStorage.setItem('theme', next); } catch (e) {}
  if (themeSwitch) themeSwitch.checked = next === 'light';
  showToast(next === 'light' ? 'تم روشن فعال شد' : 'تم تاریک فعال شد');
}

/* 4kw ripple — vanilla port of the jQuery wave */
function initRipples() {
  document.querySelectorAll('[data-ripples]').forEach(el => {
    el.addEventListener('pointerdown', e => {
      if (el.classList.contains('btn-disabled')) return;
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      const rect = el.getBoundingClientRect();
      const dia = Math.min(rect.height, rect.width, 100);
      const wave = document.createElement('span');
      wave.className = 'ripplesWave';
      wave.style.width = wave.style.height = dia + 'px';
      wave.style.left = (e.clientX - rect.left - dia / 2) + 'px';
      wave.style.top = (e.clientY - rect.top - dia / 2) + 'px';
      const layer = document.createElement('span');
      layer.className = 'ripples';
      layer.appendChild(wave);
      el.appendChild(layer);
      wave.addEventListener('animationend', () => layer.remove(), { once: true });
    });
  });
}

/* 4kw snackbar toast */
let toastTimer = null;
function showToast(message) {
  if (!snackbar) return;
  snackbar.textContent = message;
  snackbar.classList.remove('show');
  void snackbar.offsetWidth;
  snackbar.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => snackbar.classList.remove('show'), 3100);
}

/* 4kw floating scroll-to-top */
function initToTop() {
  if (!toTopBtn) return;
  const update = () => {
    toTopBtn.classList.toggle('show', window.scrollY > 420);
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
  toTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}


function handleHeaderScroll() {
  if (!siteHeader) return;
  siteHeader.classList.toggle('scrolled', window.scrollY > HEADER_SCROLL_PX);

  if (catSticky) {
    catSticky.classList.toggle(
      'is-stuck',
      window.scrollY > (siteHeader.offsetHeight + 120)
    );
  }
}


function openMenu() {
  if (!hamburger || !navMenu) return;
  hamburger.setAttribute('aria-expanded', 'true');
  hamburger.classList.add('active');
  navMenu.classList.add('active');
  pushScrollLock();
}

function closeMenu() {
  if (!hamburger || !navMenu) return;
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.classList.remove('active');
  navMenu.classList.remove('active');
  popScrollLock();
}

function toggleMenu() {
  if (!hamburger) return;
  const open = hamburger.getAttribute('aria-expanded') === 'true';
  open ? closeMenu() : openMenu();
}


function initSimpleSlider() {
  const slides = document.querySelectorAll('.simple-slide');
  const dots = document.querySelectorAll('.simple-slider-dot');
  const prevBtn = document.getElementById('sliderPrev');
  const nextBtn = document.getElementById('sliderNext');
  if (slides.length < 2) return;

  let idx = 0;
  let intervalId = null;

  function show(n) {
    slides[idx].classList.remove('active');
    dots[idx]?.classList.remove('active');
    dots[idx]?.setAttribute('aria-selected', 'false');

    idx = (n + slides.length) % slides.length;

    slides[idx].classList.add('active');
    dots[idx]?.classList.add('active');
    dots[idx]?.setAttribute('aria-selected', 'true');
  }

  function next() { show(idx + 1); }
  function prev() { show(idx - 1); }

  function start() {
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(next, SLIDER_INTERVAL_MS);
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  dots.forEach((d, i) => {
    d.addEventListener('click', () => {
      show(i);
      start();
    });
  });

  prevBtn?.addEventListener('click', () => { prev(); start(); });
  nextBtn?.addEventListener('click', () => { next(); start(); });

  const wrap = document.getElementById('simpleSlider')?.parentElement;
  wrap?.addEventListener('mouseenter', stop);
  wrap?.addEventListener('mouseleave', start);

  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });

  start();
}


function animateSkillBar(el) {
  const percent = Number(el.dataset.percent) || 0;
  const fill = el.querySelector('.skill-fill');
  const label = el.querySelector('.skill-percent');
  if (!fill || !label) return;

  requestAnimationFrame(() => {
    fill.style.width = percent + '%';
  });

  const duration = 1100;
  let start = null;

  function step(ts) {
    if (start === null) start = ts;
    const p = Math.min((ts - start) / duration, 1);
    // ease out
    const eased = 1 - Math.pow(1 - p, 3);
    label.textContent = Math.round(eased * percent) + '%';
    if (p < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

function initSkills() {
  const items = document.querySelectorAll('.skill-bar-item');
  items.forEach((el, i) => {
    setTimeout(() => animateSkillBar(el), i * 90);
  });
}

function initMagnetic() {
  // kept for compatibility — no-op in clean design
}


function initScrollProgress() {
  const bar = document.getElementById('scrollProgress');
  if (!bar) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const update = () => {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const height = doc.scrollHeight - doc.clientHeight;
    const progress = height > 0 ? Math.min(1, Math.max(0, scrollTop / height)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', debounce(update, 100), { passive: true });
  update();
}


function initPortfolioSpotlight() {
  if (isMobileViewport()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  portfolioItems.forEach(item => {
    item.addEventListener('pointermove', (e) => {
      const rect = item.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      item.style.setProperty('--mx', `${x}%`);
      item.style.setProperty('--my', `${y}%`);
    }, { passive: true });
  });
}


function positionIndicator(tabEl) {
  if (!catIndicator || !catTabsWrap || !tabEl) return;
  catIndicator.style.left = `${tabEl.offsetLeft}px`;
  catIndicator.style.width = `${tabEl.offsetWidth}px`;
}

function positionIndicatorInstant(tabEl) {
  if (!catIndicator) return;
  catIndicator.style.transition = 'none';
  positionIndicator(tabEl);
  void catIndicator.offsetWidth;
  catIndicator.style.transition = '';
}

function getActiveTabEl() {
  return Array.from(catTabs).find(t => t.classList.contains('active')) || null;
}


function markImageLoaded(img) {
  if (!img) return;
  if (img.complete && img.naturalWidth > 0) {
    img.classList.add('loaded');
    return;
  }
  img.addEventListener('load', () => {
    img.classList.add('loaded');
    img.classList.remove('failed');
  }, { once: true });
  img.addEventListener('error', () => {
    img.classList.add('failed');
    img.classList.add('loaded');
  }, { once: true });
}

function filterByCategory(category, isInitial = false) {
  catTabs.forEach(tab => {
    const active = tab.dataset.category === category;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));

    if (active) {
      positionIndicator(tab);
      if (isMobileViewport() && !isInitial) {
        tab.scrollIntoView({
          behavior: 'smooth',
          inline: 'center',
          block: 'nearest'
        });
      }
    }
  });

  // Smooth filter: keep layout stable, fade items
  portfolioItems.forEach(item => {
    const match = item.dataset.category === category;
    const pending = portfolioHideTimers.get(item);
    if (pending) {
      clearTimeout(pending);
      portfolioHideTimers.delete(item);
    }

    if (match) {
      item.hidden = false;
      item.classList.remove('is-filtered-out');
      // force reflow then show
      void item.offsetWidth;
      item.classList.add('is-filtered-in');
      const img = item.querySelector('.portfolio-img-wrap img');
      if (img) markImageLoaded(img);
    } else {
      item.classList.remove('is-filtered-in');
      item.classList.add('is-filtered-out');
      const timer = setTimeout(() => {
        if (item.classList.contains('is-filtered-out')) {
          item.hidden = true;
        }
      }, 320);
      portfolioHideTimers.set(item, timer);
    }
  });

  refreshNewBadges(category);
}

function refreshNewBadges(activeCategory) {
  document.querySelectorAll('.new-badge').forEach(b => b.remove());

  const now = Date.now();
  const windowMs = NEW_BADGE_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  portfolioItems.forEach(item => {
    if (item.dataset.category !== activeCategory) return;

    const d = new Date(item.dataset.date);
    if (Number.isNaN(d.getTime())) return;
    if (now - d.getTime() > windowMs) return;

    const badge = document.createElement('div');
    badge.className = 'new-badge';
    badge.setAttribute('aria-label', 'جدید');
    badge.innerHTML = '<i class="fa-solid fa-bolt" aria-hidden="true"></i> جدید';
    item.appendChild(badge);
  });
}


function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = TYPEWRITER_WORDS[0];
    return;
  }

  let wi = 0;
  let ci = 0;
  let deleting = false;
  let timeoutId = null;
  let isPaused = false;
  let cycle = 0; // increases hold each full pass

  function currentHold() {
    // base * 2^min(cycle, 4)  → 2.2s, 4.4s, 8.8s, 17.6s, 35s max
    const factor = Math.pow(2, Math.min(cycle, 4));
    return TYPEWRITER_HOLD_MS * factor;
  }

  function tick() {
    if (isPaused) return;

    const word = TYPEWRITER_WORDS[wi];

    if (!deleting) {
      el.textContent = word.slice(0, ci);
      if (ci < word.length) {
        ci++;
        timeoutId = setTimeout(tick, TYPEWRITER_TYPE_MS);
        return;
      }
      // finished typing — hold, then delete
      timeoutId = setTimeout(() => {
        deleting = true;
        tick();
      }, currentHold());
      return;
    }

    // deleting
    if (ci > 0) {
      ci--;
      el.textContent = word.slice(0, ci);
      timeoutId = setTimeout(tick, TYPEWRITER_DELETE_MS);
      return;
    }

    // finished deleting — next word
    deleting = false;
    wi = (wi + 1) % TYPEWRITER_WORDS.length;
    if (wi === 0) cycle++; // completed a full loop of all words
    ci = 0;
    timeoutId = setTimeout(tick, TYPEWRITER_SWAP_MS);
  }

  function startTypewriter() {
    isPaused = false;
    if (timeoutId) clearTimeout(timeoutId);
    // resume from current state rather than hard reset
    timeoutId = setTimeout(tick, TYPEWRITER_START_MS);
  }

  function pauseTypewriter() {
    isPaused = true;
    if (timeoutId) clearTimeout(timeoutId);
  }

  startTypewriter();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseTypewriter();
    else {
      isPaused = false;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(tick, 400);
    }
  });
}


function openLightbox(src, alt) {
  if (!lightbox || !lightboxImg) return;

  if (lightboxCloseTimer) {
    clearTimeout(lightboxCloseTimer);
    lightboxCloseTimer = null;
  }

  lastFocusedEl = document.activeElement;
  lightboxImg.setAttribute('data-loading', '');
  lightboxImg.src = src;
  lightboxImg.alt = alt || 'نمایش تصویر';
  lightbox.hidden = false;
  pushScrollLock();

  void lightbox.offsetWidth;
  requestAnimationFrame(() => lightbox.classList.add('is-open'));

  lightboxImg.addEventListener('load', () => {
    lightboxImg.removeAttribute('data-loading');
  }, { once: true });

  lightboxClose?.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;

  lightbox.classList.remove('is-open');
  popScrollLock();

  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }

  if (lightboxCloseTimer) clearTimeout(lightboxCloseTimer);
  lightboxCloseTimer = setTimeout(() => {
    lightbox.hidden = true;
    if (lightboxImg) {
      lightboxImg.src = '';
      lightboxImg.alt = '';
    }
    lightboxCloseTimer = null;
  }, LIGHTBOX_CLOSE_MS);
}

function initLightbox() {
  if (!lightbox) return;

  portfolioItems.forEach(item => {
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');

    const titleEl = item.querySelector('h4');
    if (titleEl) {
      item.setAttribute('aria-label', `نمایش ${titleEl.textContent}`);
    }

    const open = () => {
      const img = item.querySelector('.portfolio-img-wrap img');
      if (img) {
        openLightbox(img.currentSrc || img.src, img.alt);
      }
    };

    item.addEventListener('click', open);
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBd?.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;

    if (e.key === 'Escape') {
      closeLightbox();
      return;
    }


    if (e.key === 'Tab') {
      const focusables = [lightboxClose].filter(Boolean);
      if (!focusables.length) return;
      e.preventDefault();
      focusables[0].focus();
    }
  });
}


function initReveal() {
  if (!revealEls.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealEls.forEach(el => io.observe(el));
}


function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      if (isMobileViewport()) closeMenu();
    });
  });
}


function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  if (!sections.length) return;

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      navLinks.forEach(a => {
        a.classList.toggle('active-link', a.getAttribute('href') === `#${id}`);
      });
    });
  }, { threshold: 0.35 });

  sections.forEach(s => io.observe(s));
}


function initCatKeyboard() {
  if (!catTabsWrap) return;

  catTabsWrap.addEventListener('keydown', e => {
    const current = document.activeElement;
    if (!current.classList.contains('cat-tab')) return;

    let idx = Array.from(catTabs).indexOf(current);


    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      idx = (idx + 1) % catTabs.length;
      catTabs[idx].focus();
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      idx = (idx - 1 + catTabs.length) % catTabs.length;
      catTabs[idx].focus();
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      filterByCategory(current.dataset.category);
    }
  });
}


/* Footer hairline glow follows the cursor — 4kw #footer --footer-x behavior */
function initFooterBeam() {
  const section = document.querySelector('.contact-section');
  if (!section) return;
  section.addEventListener('mousemove', e => {
    const rect = section.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    section.style.setProperty('--footer-x', x.toFixed(2) + '%');
  }, { passive: true });
}

document.addEventListener('DOMContentLoaded', () => {
  // Scroll restoration
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  initTheme();
  themeToggle?.addEventListener('click', toggleTheme);
  themeSwitch?.addEventListener('change', toggleTheme);
  mobileThemeTgl?.addEventListener('click', () => {
    toggleTheme();
    if (isMobileViewport()) closeMenu();
  });

  initRipples();
  initToTop();

  initCursorGlow();

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();


  if (hamburger && navMenu) {
    hamburger.addEventListener('click', toggleMenu);

    document.addEventListener('click', e => {
      if (!isMobileViewport()) return;
      if (
        !hamburger.contains(e.target) &&
        !navMenu.contains(e.target) &&
        navMenu.classList.contains('active')
      ) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        closeMenu();
      }
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        if (isMobileViewport()) closeMenu();
      });
    });
  }

  initSimpleSlider();


  catTabs.forEach(tab => {
    tab.addEventListener('click', () => filterByCategory(tab.dataset.category));
  });
  filterByCategory('logo', true);

  document.querySelectorAll('.portfolio-item .portfolio-img-wrap img')
    .forEach(markImageLoaded);

  requestAnimationFrame(() => positionIndicatorInstant(getActiveTabEl()));
  document.fonts?.ready?.then(() => positionIndicatorInstant(getActiveTabEl()));

  initTypewriter();
  initLightbox();
  initReveal();
  initSmoothScroll();
  initActiveNav();
  initCatKeyboard();

  initMagnetic();
  initScrollProgress();
  initPortfolioSpotlight();
  initFooterBeam();
});


const onResizeDebounced = debounce(() => {
  if (!isMobileViewport() && navMenu?.classList.contains('active')) {
    closeMenu();
  }
  positionIndicatorInstant(getActiveTabEl());
}, 150);

window.addEventListener('resize', onResizeDebounced);


window.addEventListener('load', () => {
  window.scrollTo(0, 0);
  runLoaderProgress();
  positionIndicatorInstant(getActiveTabEl());
});