/* ═══════════════════════════════════════════════════════════════════
   DJ KAYO HIT — script.js
   ═══════════════════════════════════════════════════════════════════
   Sections:
     00. Data
     01. Helpers
     02. Custom Cursor
     03. Text Scramble
     04. Navigation  (scroll, hamburger, active link)
     05. Particles
     06. Parallax
     07. Scroll Reveal  (IntersectionObserver + sibling stagger)
     08. Animated Stats
     09. Music Player
     10. Gallery & Lightbox
     11. Contact Form
     12. Footer Year
   ═══════════════════════════════════════════════════════════════════ */

'use strict';


/* ─────────────────────────────────────────────────────────────────
   00. DATA
   ───────────────────────────────────────────────────────────────── */

const TRACKS = [
  {
    id: 1,
    name: 'Noite Sem Fim',
    genre: 'Afrobeats / Electronic',
    duration: '6:12',
    src: 'assets/audio/noite-sem-fim.mp3',
    cover: 'assets/images/cover-1.jpg',
  },
  {
    id: 2,
    name: 'Rave da Favela (Mix)',
    genre: 'Funk / Baile',
    duration: '7:45',
    src: 'assets/audio/rave-da-favela.mp3',
    cover: 'assets/images/cover-2.jpg',
  },
  {
    id: 3,
    name: 'São Paulo Nights',
    genre: 'House / Deep',
    duration: '8:30',
    src: 'assets/audio/sao-paulo-nights.mp3',
    cover: 'assets/images/cover-3.jpg',
  },
  {
    id: 4,
    name: 'Batukada Digital',
    genre: 'Trap / Hip-Hop',
    duration: '5:58',
    src: 'assets/audio/batukada-digital.mp3',
    cover: 'assets/images/cover-4.jpg',
  },
  {
    id: 5,
    name: 'Favela Bass 2024',
    genre: 'Funk / Bass',
    duration: '9:03',
    src: 'assets/audio/favela-bass.mp3',
    cover: 'assets/images/cover-5.jpg',
  },
];

const GALLERY_ITEMS = [
  { src: 'assets/images/gallery-1.jpg', caption: 'Festival Lollapalooza 2023' },
  { src: 'assets/images/gallery-2.jpg', caption: 'Club Week SP' },
  { src: 'assets/images/gallery-3.jpg', caption: 'Baile do KAYO HIT' },
  { src: 'assets/images/gallery-4.jpg', caption: 'Behind the decks' },
  { src: 'assets/images/gallery-5.jpg', caption: 'Open Air RJ' },
  { src: 'assets/images/gallery-6.jpg', caption: 'Studio Session' },
  { src: 'assets/images/gallery-7.jpg', caption: 'Virada Cultural 2024' },
  { src: 'assets/images/gallery-8.jpg', caption: 'Pré-show check' },
];

/* Characters used by the text-scramble effect */
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*<>?';

/* Stagger step between sibling .reveal elements (ms) */
const STAGGER_STEP = 150;


/* ─────────────────────────────────────────────────────────────────
   01. HELPERS
   ───────────────────────────────────────────────────────────────── */

/** Shorthand for querySelector */
function $(selector, parent = document) {
  return parent.querySelector(selector);
}

/** Shorthand for querySelectorAll → real array */
function $$(selector, parent = document) {
  return [...parent.querySelectorAll(selector)];
}

/** Format seconds → "m:ss" */
function formatTime(seconds) {
  if (isNaN(seconds)) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

/** Linear interpolation — used by cursor and parallax smoothing */
function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Clamp a value between min and max */
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Check user preference to skip heavy animations */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ─────────────────────────────────────────────────────────────────
   02. CUSTOM CURSOR
   A small dot tracks the mouse exactly; a larger ring follows with
   lerp lag. Hovering interactive elements expands the ring and
   tints it with the accent colour.
   ───────────────────────────────────────────────────────────────── */

(function initCursor() {
  /* Skip on touch-primary devices and reduced-motion preference */
  if (reducedMotion) return;
  if (window.matchMedia('(pointer: coarse)').matches) return;

  /* ── Build DOM elements ────────────────────────────────────────── */
  const dot  = document.createElement('div');
  const ring = document.createElement('div');

  dot.className  = 'cursor-dot';
  ring.className = 'cursor-ring';

  document.body.appendChild(dot);
  document.body.appendChild(ring);

  /* ── Inject styles inline so the cursor works without extra CSS ── */
  const style = document.createElement('style');
  style.textContent = `
    *, *::before, *::after { cursor: none !important; }

    .cursor-dot {
      position: fixed;
      top: 0; left: 0;
      width: 6px; height: 6px;
      background: #C8F400;
      border-radius: 50%;
      pointer-events: none;
      z-index: 9999;
      transform: translate(-50%, -50%);
      transition: width .15s ease, height .15s ease, background .2s ease,
                  opacity .3s ease;
      will-change: transform;
    }

    .cursor-ring {
      position: fixed;
      top: 0; left: 0;
      width: 36px; height: 36px;
      border: 1.5px solid rgba(200, 244, 0, .6);
      border-radius: 50%;
      pointer-events: none;
      z-index: 9998;
      transform: translate(-50%, -50%);
      transition: width .25s ease, height .25s ease, border-color .2s ease,
                  background .2s ease, opacity .3s ease;
      will-change: transform;
    }

    /* Expanded state when hovering interactive elements */
    .cursor-dot.is-hovering {
      width: 8px; height: 8px;
      background: #FF3D00;
    }

    .cursor-ring.is-hovering {
      width: 56px; height: 56px;
      border-color: rgba(255, 61, 0, .7);
      background: rgba(255, 61, 0, .05);
    }

    /* Contracted state when pressing */
    .cursor-dot.is-pressing  { width: 4px;  height: 4px; }
    .cursor-ring.is-pressing { width: 24px; height: 24px; }

    /* Hide when mouse leaves the window */
    .cursor-dot.is-hidden,
    .cursor-ring.is-hidden  { opacity: 0; }
  `;
  document.head.appendChild(style);

  /* ── Tracking state ────────────────────────────────────────────── */
  let mouseX = window.innerWidth  / 2;
  let mouseY = window.innerHeight / 2;
  let ringX  = mouseX;
  let ringY  = mouseY;
  let rafId  = null;

  /* Move dot immediately; ring follows via lerp in the RAF loop */
  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(calc(${mouseX}px - 50%), calc(${mouseY}px - 50%))`;
  });

  /* Hide when mouse leaves the viewport */
  document.addEventListener('mouseleave', () => {
    dot.classList.add('is-hidden');
    ring.classList.add('is-hidden');
  });

  document.addEventListener('mouseenter', () => {
    dot.classList.remove('is-hidden');
    ring.classList.remove('is-hidden');
  });

  /* Press state */
  document.addEventListener('mousedown', () => {
    dot.classList.add('is-pressing');
    ring.classList.add('is-pressing');
  });

  document.addEventListener('mouseup', () => {
    dot.classList.remove('is-pressing');
    ring.classList.remove('is-pressing');
  });

  /* Hover expansion on interactive elements */
  const INTERACTIVE = 'a, button, [role="button"], input, textarea, select, label';

  document.addEventListener('mouseover', e => {
    if (e.target.closest(INTERACTIVE)) {
      dot.classList.add('is-hovering');
      ring.classList.add('is-hovering');
    }
  });

  document.addEventListener('mouseout', e => {
    if (e.target.closest(INTERACTIVE)) {
      dot.classList.remove('is-hovering');
      ring.classList.remove('is-hovering');
    }
  });

  /* RAF loop: lerp the ring toward the mouse position */
  function loop() {
    ringX = lerp(ringX, mouseX, 0.12);
    ringY = lerp(ringY, mouseY, 0.12);
    ring.style.transform =
      `translate(calc(${ringX}px - 50%), calc(${ringY}px - 50%))`;
    rafId = requestAnimationFrame(loop);
  }

  loop();
})();


/* ─────────────────────────────────────────────────────────────────
   03. TEXT SCRAMBLE
   On page load, each word in the hero title cycles through random
   characters before "resolving" to the real letter. The three
   spans (DJ / KAYO / HIT) are staggered so they finish in sequence.
   ───────────────────────────────────────────────────────────────── */

(function initTextScramble() {
  if (reducedMotion) return;

  /**
   * Scramble a single DOM element's text content.
   * @param {HTMLElement} el        – Target element
   * @param {string}      finalText – The text to resolve to
   * @param {number}      startDelay – ms before animation begins
   * @returns {Promise} – resolves when animation completes
   */
  function scramble(el, finalText, startDelay = 0) {
    return new Promise(resolve => {
      /* Hide the real text immediately so there's no flash */
      el.textContent = finalText.replace(/./g, ' ');

      setTimeout(() => {
        const chars    = finalText.split('');
        const resolved = new Array(chars.length).fill(false);
        /* Each character resolves after a staggered duration */
        const charDelay = 80;   /* ms between each char resolving */
        const cycleDur  = 12;   /* how many frames each char scrambles */

        let frame     = 0;
        let doneCount = 0;

        function tick() {
          /* Build the display string */
          const display = chars.map((ch, i) => {
            /* Spaces stay as spaces */
            if (ch === ' ') return ' ';
            /* Already resolved */
            if (resolved[i]) return ch;
            /* Should this character resolve now? */
            if (frame >= i * (cycleDur / 2)) {
              resolved[i] = true;
              doneCount++;
              return ch;
            }
            /* Still scrambling — pick a random character */
            return SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
          });

          el.textContent = display.join('');

          if (doneCount < chars.length) {
            frame++;
            requestAnimationFrame(tick);
          } else {
            el.textContent = finalText;
            resolve();
          }
        }

        tick();
      }, startDelay);
    });
  }

  /* Grab the three title spans */
  const djSpan   = $('.hero__title-dj');
  const nameSpan = $('.hero__title-name');
  const hitSpan  = $('.hero__title-hit');

  if (!djSpan || !nameSpan || !hitSpan) return;

  /* Store originals and blank them */
  const djText   = djSpan.textContent.trim();
  const nameText = nameSpan.textContent.trim();
  const hitText  = hitSpan.textContent.trim();

  /* Run sequentially: DJ → KAYO → HIT */
  scramble(djSpan,   djText,   300)
    .then(() => scramble(nameSpan, nameText, 100))
    .then(() => scramble(hitSpan,  hitText,  80));
})();


/* ─────────────────────────────────────────────────────────────────
   04. NAVIGATION
   – Navbar background on scroll past 80 px
   – Hamburger menu with slide-in for mobile
   – Active link highlight driven by IntersectionObserver
   – Smooth scroll for all anchor links
   ───────────────────────────────────────────────────────────────── */

(function initNav() {
  const header   = $('#site-header');
  const toggle   = $('#nav-toggle');
  const navLinks = $('#nav-links');
  const links    = $$('.nav__link');

  if (!header) return;

  /* ── Navbar scroll state ──────────────────────────────────────── */
  function onScroll() {
    header.classList.toggle('scrolled', window.scrollY > 80);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); /* apply immediately in case page is reloaded mid-scroll */

  /* ── Hamburger toggle ─────────────────────────────────────────── */
  if (toggle && navLinks) {
    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!isOpen));
      navLinks.classList.toggle('open', !isOpen);
    });

    /* Close menu when any nav link is clicked */
    links.forEach(link => {
      link.addEventListener('click', () => {
        toggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      });
    });

    /* Close menu when clicking outside */
    document.addEventListener('click', e => {
      if (!header.contains(e.target) && navLinks.classList.contains('open')) {
        toggle.setAttribute('aria-expanded', 'false');
        navLinks.classList.remove('open');
      }
    });
  }

  /* ── Smooth scroll for anchor links ──────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  /* ── Active link tracking ─────────────────────────────────────── */
  const sections = $$('section[id]');

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const id = entry.target.id;
      links.forEach(link => {
        const href = link.getAttribute('href')?.replace('#', '');
        link.classList.toggle('active', href === id);
      });
    });
  }, {
    /* Trigger when section covers the middle band of the viewport */
    rootMargin: '-40% 0px -40% 0px',
    threshold: 0,
  });

  sections.forEach(s => sectionObserver.observe(s));
})();


/* ─────────────────────────────────────────────────────────────────
   05. PARTICLES
   JS-generated floating dots in the hero background.
   ───────────────────────────────────────────────────────────────── */

(function initParticles() {
  const container = $('#particles');
  if (!container || reducedMotion) return;

  const count = 24;

  for (let i = 0; i < count; i++) {
    const dot  = document.createElement('span');
    const size = Math.random() * 4 + 2;

    dot.className = 'particle';
    dot.style.cssText = [
      `width:${size}px`,
      `height:${size}px`,
      `left:${Math.random() * 100}%`,
      `top:${40 + Math.random() * 55}%`,
      `--dur:${5 + Math.random() * 8}s`,
      `--delay:${Math.random() * 6}s`,
    ].join(';');

    container.appendChild(dot);
  }
})();


/* ─────────────────────────────────────────────────────────────────
   06. PARALLAX
   – Hero section content shifts upward at 0.4× scroll speed.
   – Any element with class "parallax-bg" shifts at 0.2× speed.
   Uses requestAnimationFrame for smooth 60 fps updates; the
   actual DOM write is batched so it never blocks layout.
   ───────────────────────────────────────────────────────────────── */

(function initParallax() {
  if (reducedMotion) return;

  const heroContent   = $('.hero__content');
  const heroVinyl     = $('.hero__vinyl');
  const parallaxBgs   = $$('.parallax-bg');

  let lastScrollY   = window.scrollY;
  let ticking       = false;

  function applyParallax() {
    const scrollY = window.scrollY;

    /* Hero content — subtle upward drift */
    if (heroContent) {
      const offset = scrollY * 0.4;
      heroContent.style.transform = `translateY(${offset}px)`;
    }

    /* Hero vinyl — moves slightly faster for depth */
    if (heroVinyl) {
      const offset = scrollY * 0.25;
      heroVinyl.style.transform = `translateY(calc(-50% + ${offset}px))`;
    }

    /* Generic parallax-bg elements */
    parallaxBgs.forEach(el => {
      const rect  = el.getBoundingClientRect();
      /* Only update elements near the viewport */
      if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
      const offset = scrollY * 0.2;
      el.style.transform = `translateY(${offset}px)`;
    });

    lastScrollY = scrollY;
    ticking     = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(applyParallax);
      ticking = true;
    }
  }, { passive: true });

  /* Run once on load */
  applyParallax();
})();


/* ─────────────────────────────────────────────────────────────────
   07. SCROLL REVEAL
   Two parallel systems — unified here into one observer.

   System A: .reveal elements
     – Hidden by CSS (opacity:0, translateY(40px))
     – Observer adds class "visible" to trigger the CSS transition
     – Siblings inside the same parent receive staggered delays
       (0 ms, 150 ms, 300 ms, 450 ms …)

   System B: [data-scroll] elements (excludes section roots)
     – Hidden by CSS via the attribute selector
     – Observer adds class "is-visible"
     – Per-element delay read from data-scroll-delay attribute (seconds)
   ───────────────────────────────────────────────────────────────── */

(function initReveal() {
  /* ── System A: .reveal with sibling stagger ──────────────────── */
  const revealEls = $$('.reveal');

  if (reducedMotion) {
    revealEls.forEach(el => el.classList.add('visible'));
  } else {
    /*
     * Group elements by their direct parent so we can calculate sibling
     * index (and therefore stagger delay) correctly.
     */
    const parentMap = new Map();

    revealEls.forEach(el => {
      const parent = el.parentElement;
      if (!parentMap.has(parent)) parentMap.set(parent, []);
      parentMap.get(parent).push(el);
    });

    /* Assign stagger delays before the observer fires */
    parentMap.forEach(siblings => {
      siblings.forEach((el, i) => {
        /* Only stagger if the element doesn't already have a CSS delay */
        if (!el.style.transitionDelay) {
          el.style.transitionDelay = `${i * STAGGER_STEP}ms`;
        }
      });
    });

    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target); /* fire once */
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    });

    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ── System B: [data-scroll] (section roots excluded) ────────── */
  const scrollEls = $$('[data-scroll]:not([data-scroll-id])');

  if (reducedMotion) {
    scrollEls.forEach(el => el.classList.add('is-visible'));
    return;
  }

  /* Apply per-element delay from data attribute */
  scrollEls.forEach(el => {
    const delay = parseFloat(el.dataset.scrollDelay || 0);
    if (delay) el.style.transitionDelay = `${delay}s`;
  });

  const scrollObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      scrollObserver.unobserve(entry.target);
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
  });

  scrollEls.forEach(el => scrollObserver.observe(el));
})();


/* ─────────────────────────────────────────────────────────────────
   08. ANIMATED STATS
   Counter animates from 0 to target value when scrolled into view.
   ───────────────────────────────────────────────────────────────── */

(function initStats() {
  const nums = $$('.stat__number[data-target]');
  if (!nums.length) return;

  if (reducedMotion) {
    nums.forEach(el => {
      const target = parseInt(el.dataset.target, 10);
      el.textContent = target + (target >= 100 ? '+' : '');
    });
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 1500; /* ms */
      const step   = 16;   /* ~60 fps */
      const steps  = dur / step;
      let current  = 0;

      const timer = setInterval(() => {
        current += target / steps;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = Math.round(current) + (target >= 100 ? '+' : '');
      }, step);

      observer.unobserve(el);
    });
  }, { threshold: 0.6 });

  nums.forEach(n => observer.observe(n));
})();


/* ─────────────────────────────────────────────────────────────────
   09. MUSIC PLAYER
   Custom HTML5 audio player:
   – Tracklist built from TRACKS array
   – Play / Pause / Prev / Next controls
   – Seekable progress bar (mouse drag + keyboard)
   – Volume slider
   – Equalizer wave animation on active playing track
   ───────────────────────────────────────────────────────────────── */

(function initPlayer() {
  const audio          = $('#audio-element');
  const btnPlay        = $('#btn-play');
  const btnPrev        = $('#btn-prev');
  const btnNext        = $('#btn-next');
  const playerName     = $('#player-name');
  const playerMeta     = $('#player-meta');
  const playerBar      = $('#player-bar');
  const playerThumb    = $('#player-thumb');
  const timeCurrent    = $('#time-current');
  const timeTotal      = $('#time-total');
  const progress       = $('#player-progress');
  const volume         = $('#player-volume');
  const coverImg       = $('#player-cover-img');
  const coverFallback  = $('#player-cover-fallback');
  const tracklistEl    = $('#tracklist');
  const playerWidget   = $('#player');

  if (!audio || !tracklistEl) return;

  let currentIndex = -1;
  let isPlaying    = false;

  /* ── Build tracklist DOM ─────────────────────────────────────── */
  TRACKS.forEach((track, index) => {
    const li = document.createElement('li');
    li.className = 'tracklist__item reveal';
    li.setAttribute('role', 'listitem');
    li.setAttribute('tabindex', '0');
    li.setAttribute('aria-label', `${track.name} — ${track.genre}`);
    li.dataset.index = index;

    li.innerHTML = `
      <span class="tracklist__num">${index + 1}</span>
      <span class="tracklist__play-icon">&#9654;</span>
      <div class="tracklist__cover">
        <img src="${track.cover}" alt="${track.name}"
             onerror="this.style.display='none';this.nextElementSibling.style.display='flex'" />
        <div class="tracklist__cover-fallback" style="display:none">♪</div>
      </div>
      <div class="tracklist__info">
        <p class="tracklist__name">${track.name}</p>
        <p class="tracklist__genre">${track.genre}</p>
      </div>
      <div class="tracklist__wave" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <span class="tracklist__duration">${track.duration}</span>
    `;

    li.addEventListener('click', () => loadTrack(index, true));
    li.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        loadTrack(index, true);
      }
    });

    tracklistEl.appendChild(li);
  });

  /* ── Player helper functions ─────────────────────────────────── */

  function updatePlayerUI(track) {
    playerName.textContent = track.name;
    playerMeta.textContent = track.genre;

    if (track.cover) {
      coverImg.src          = track.cover;
      coverImg.alt          = track.name;
      coverImg.style.display   = 'block';
      coverFallback.style.display = 'none';
    } else {
      coverImg.style.display      = 'none';
      coverFallback.style.display = 'flex';
    }
  }

  function updateTracklistUI(index, playing) {
    $$('.tracklist__item').forEach((item, i) => {
      item.classList.toggle('active',  i === index);
      item.classList.toggle('playing', i === index && playing);
    });
  }

  function setPlaying(state) {
    isPlaying = state;

    const iconPlay  = btnPlay.querySelector('.icon-play');
    const iconPause = btnPlay.querySelector('.icon-pause');
    if (iconPlay)  iconPlay.style.display  = state ? 'none'  : 'block';
    if (iconPause) iconPause.style.display = state ? 'block' : 'none';

    btnPlay.setAttribute('aria-label', state ? 'Pause' : 'Lecture');
    updateTracklistUI(currentIndex, state);

    /* Toggle pulsing glow on the player widget while audio plays */
    if (playerWidget) playerWidget.classList.toggle('is-playing', state);
  }

  function loadTrack(index, autoPlay = false) {
    const track = TRACKS[index];
    if (!track) return;

    currentIndex           = index;
    audio.src              = track.src;
    playerBar.style.width  = '0%';
    playerThumb.style.left = '0%';
    timeCurrent.textContent = '0:00';
    timeTotal.textContent   = track.duration;

    updatePlayerUI(track);
    updateTracklistUI(index, false);

    if (autoPlay) {
      audio.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
  }

  /* ── Control events ──────────────────────────────────────────── */

  btnPlay.addEventListener('click', () => {
    if (currentIndex === -1) { loadTrack(0, true); return; }
    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  });

  btnPrev.addEventListener('click', () => {
    if (currentIndex <= 0) return;
    loadTrack(currentIndex - 1, isPlaying);
  });

  btnNext.addEventListener('click', () => {
    if (currentIndex >= TRACKS.length - 1) return;
    loadTrack(currentIndex + 1, isPlaying);
  });

  audio.addEventListener('play',  () => setPlaying(true));
  audio.addEventListener('pause', () => setPlaying(false));
  audio.addEventListener('ended', () => {
    if (currentIndex < TRACKS.length - 1) {
      loadTrack(currentIndex + 1, true); /* auto-advance */
    } else {
      setPlaying(false);
    }
  });

  /* Progress update */
  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100;
    playerBar.style.width  = pct + '%';
    playerThumb.style.left = pct + '%';
    timeCurrent.textContent = formatTime(audio.currentTime);

    /* Update ARIA slider value for screen readers */
    progress.setAttribute('aria-valuenow', Math.round(pct));
  });

  audio.addEventListener('loadedmetadata', () => {
    timeTotal.textContent = formatTime(audio.duration);
  });

  /* ── Seek (mouse drag) ───────────────────────────────────────── */
  let seeking = false;

  function seek(e) {
    const rect = progress.getBoundingClientRect();
    const pct  = clamp((e.clientX - rect.left) / rect.width, 0, 1);
    if (audio.duration) audio.currentTime = pct * audio.duration;
  }

  progress.addEventListener('mousedown', e => { seeking = true; seek(e); });
  document.addEventListener('mousemove', e => { if (seeking) seek(e); });
  document.addEventListener('mouseup',   ()  => { seeking = false; });

  /* Keyboard seek (±5 s) */
  progress.addEventListener('keydown', e => {
    if (!audio.duration) return;
    if (e.key === 'ArrowRight')
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 5);
    if (e.key === 'ArrowLeft')
      audio.currentTime = Math.max(0, audio.currentTime - 5);
  });

  /* ── Volume ──────────────────────────────────────────────────── */
  audio.volume = parseFloat(volume.value);
  volume.addEventListener('input', () => {
    audio.volume = parseFloat(volume.value);
  });
})();


/* ─────────────────────────────────────────────────────────────────
   10. GALLERY & LIGHTBOX
   – Gallery grid built from GALLERY_ITEMS array
   – Click (or keyboard) opens lightbox
   – Arrow keys + buttons navigate between images
   – Escape or backdrop click closes
   ───────────────────────────────────────────────────────────────── */

(function initGallery() {
  const grid      = $('#gallery-grid');
  const lightbox  = $('#lightbox');
  const lbImg     = $('#lightbox-img');
  const lbCaption = $('#lightbox-caption');
  const lbClose   = $('#lightbox-close');
  const lbPrev    = $('#lightbox-prev');
  const lbNext    = $('#lightbox-next');

  if (!grid || !lightbox) return;

  let currentLbIndex = 0;

  /* ── Build gallery items ─────────────────────────────────────── */
  GALLERY_ITEMS.forEach((item, index) => {
    const div = document.createElement('div');
    div.className = 'gallery__item reveal';
    div.setAttribute('tabindex', '0');
    div.setAttribute('role', 'button');
    div.setAttribute('aria-label', `Voir photo : ${item.caption}`);
    div.dataset.index = index;

    div.innerHTML = `
      <img
        src="${item.src}"
        alt="${item.caption}"
        loading="lazy"
        onerror="this.parentElement.querySelector('.gallery__placeholder').style.display='flex';this.style.display='none'"
      />
      <div class="gallery__placeholder" style="display:none">
        <span>🎧</span>
        <span style="font-size:.75rem;font-family:var(--ff-body);color:var(--clr-text-muted)">
          ${item.caption}
        </span>
      </div>
      <div class="gallery__overlay">
        <p class="gallery__caption">${item.caption}</p>
      </div>
    `;

    div.addEventListener('click', () => openLightbox(index));
    div.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox(index);
      }
    });

    grid.appendChild(div);
  });

  /* ── Lightbox helpers ────────────────────────────────────────── */

  function showLbImage(index) {
    const item          = GALLERY_ITEMS[index];
    lbImg.src           = item.src;
    lbImg.alt           = item.caption;
    lbCaption.textContent = item.caption;
    currentLbIndex      = index;
  }

  function openLightbox(index) {
    currentLbIndex = index;
    showLbImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }

  /* ── Lightbox controls ───────────────────────────────────────── */

  lbClose.addEventListener('click', closeLightbox);

  lbPrev.addEventListener('click', () => {
    const prev = (currentLbIndex - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    showLbImage(prev);
  });

  lbNext.addEventListener('click', () => {
    const next = (currentLbIndex + 1) % GALLERY_ITEMS.length;
    showLbImage(next);
  });

  /* Close on backdrop click */
  lightbox.addEventListener('click', e => {
    if (e.target === lightbox) closeLightbox();
  });

  /* Keyboard navigation */
  document.addEventListener('keydown', e => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape')     closeLightbox();
    if (e.key === 'ArrowLeft')  lbPrev.click();
    if (e.key === 'ArrowRight') lbNext.click();
  });

  /* Touch swipe support for lightbox */
  let touchStartX = 0;

  lightbox.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(delta) < 40) return; /* ignore micro-swipes */
    if (delta < 0) lbNext.click(); /* swipe left → next */
    else           lbPrev.click(); /* swipe right → prev */
  });
})();


/* ─────────────────────────────────────────────────────────────────
   11. CONTACT FORM
   – Validates name, email, and message fields
   – Shows inline error messages per field
   – On success, animates a confirmation message
     (no backend; simulates async with a short timeout)
   ───────────────────────────────────────────────────────────────── */

(function initContact() {
  const form     = $('#contact-form');
  const feedback = $('#form-feedback');
  if (!form || !feedback) return;

  /* Field definitions for validation */
  const FIELDS = [
    {
      id: 'name',
      errorId: 'error-name',
      msg: 'Veuillez indiquer votre nom.',
      validate: v => v.length >= 2,
    },
    {
      id: 'email',
      errorId: 'error-email',
      msg: 'Veuillez indiquer une adresse e-mail valide.',
      validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    },
    {
      id: 'message',
      errorId: 'error-message',
      msg: 'Veuillez écrire un message (minimum 10 caractères).',
      validate: v => v.length >= 10,
    },
  ];

  /* Run validation and highlight invalid fields */
  function validate() {
    let valid = true;

    FIELDS.forEach(({ id, errorId, msg, validate: check }) => {
      const input   = $(`#${id}`, form);
      const errorEl = $(`#${errorId}`, form);
      if (!input) return;

      const value   = input.value.trim();
      const fieldOk = check(value);

      input.classList.toggle('invalid', !fieldOk);
      if (errorEl) errorEl.textContent = fieldOk ? '' : msg;
      if (!fieldOk) valid = false;
    });

    return valid;
  }

  /* ── Submit handler ──────────────────────────────────────────── */
  form.addEventListener('submit', e => {
    e.preventDefault();

    /* Reset feedback */
    feedback.textContent = '';
    feedback.className   = 'form__feedback';

    if (!validate()) return;

    /* Simulate async send */
    const btn = form.querySelector('[type="submit"]');
    btn.disabled    = true;
    btn.textContent = 'Envoi en cours…';

    setTimeout(() => {
      /* Reset form */
      form.reset();

      /* Restore button */
      btn.disabled  = false;
      btn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="2.5" aria-hidden="true">
          <line x1="22" y1="2" x2="11" y2="13"/>
          <polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
        Envoyer le message`;

      /* Success message */
      feedback.textContent = '✓ Message envoyé ! Je vous répondrai très bientôt.';
      feedback.className   = 'form__feedback success';

      /* Auto-clear after 6 s */
      setTimeout(() => {
        feedback.textContent = '';
        feedback.className   = 'form__feedback';
      }, 6000);
    }, 1200);
  });

  /* ── Clear field error on input ──────────────────────────────── */
  $$('.form__input', form).forEach(input => {
    input.addEventListener('input', () => {
      input.classList.remove('invalid');
      /* Find the associated error span by convention error-{id} */
      const errorEl = $(`#error-${input.id}`, form);
      if (errorEl) errorEl.textContent = '';
    });
  });
})();


/* ─────────────────────────────────────────────────────────────────
   12. FOOTER YEAR
   Keeps the copyright year current automatically.
   ───────────────────────────────────────────────────────────────── */

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
