(function () {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  let currentPage = 0;
  let letterStarted = false;
  let easterClicks = 0;
  let paperRainActive = false;

  const bgMusic = $('#bgMusic');
  const musicToggle = $('#musicToggle');
  const themeToggle = $('#themeToggle');

  /* ----- Init ----- */
  function init() {
    document.getElementById('herName').textContent = CONFIG.herName;
    setMusicSource();

    buildParticles();
    buildTimeline();
    buildGallery();
    buildMoments();
    buildBubbles();
    buildSecrets();
    buildDreams();
    buildDreamsPhotos();
    buildEndingCollage();
    bindEvents();
    initTheme();
    initParallax();
    initScrollAnimations();
    initAutoplay();
  }

  /* ----- Navigation ----- */
  function goToPage(index, useBook = false) {
    if (index === currentPage) return;
    const overlay = $('.page-transition-overlay');
    const book = $('.book-flip-overlay');

    const run = () => {
      $$('.page').forEach((p) => p.classList.remove('page-active'));
      const target = $(`.page[data-page="${index}"]`);
      if (target) {
        target.classList.add('page-active');
        currentPage = index;
        target.scrollTop = 0;

        if (index === 1 && !letterStarted) startLetter();
        if (index === 3 && !paperRainActive) startPaperRain();
        if (index === 7) buildStars();
        if (index === 8) animateCollage();
      }
      overlay?.classList.remove('active');
      book?.classList.remove('active');
    };

    if (useBook && book) {
      book.classList.add('active');
      setTimeout(run, 600);
      setTimeout(() => book.classList.remove('active'), 1400);
    } else {
      overlay?.classList.add('active');
      setTimeout(run, 500);
    }
  }

  /* ----- Particles ----- */
  function buildParticles() {
    const container = $('#particles');
    if (!container) return;
    const chars = ['♥', '✦', '❀', '♡', '✧'];
    for (let i = 0; i < 24; i++) {
      const el = document.createElement('span');
      el.className = 'particle';
      el.textContent = chars[i % chars.length];
      el.style.left = `${Math.random() * 100}%`;
      el.style.animationDuration = `${8 + Math.random() * 12}s`;
      el.style.animationDelay = `${Math.random() * 8}s`;
      el.style.color = i % 2 ? 'var(--blush-deep)' : 'var(--gold)';
      container.appendChild(el);
    }
  }

  /* ----- Letter typewriter ----- */
  function startLetter() {
    letterStarted = true;
    const envelope = $('#envelope');
    const body = $('#letterBody');
    if (!envelope || !body) return;

    setTimeout(() => envelope?.classList.add('open'), 400);

    let lineIndex = 0;
    let charIndex = 0;
    let currentLine = null;

    function typeNext() {
      if (lineIndex >= LETTER_LINES.length) return;

      if (!currentLine) {
        currentLine = document.createElement('span');
        currentLine.className = 'line';
        body.appendChild(currentLine);
        charIndex = 0;
      }

      const text = LETTER_LINES[lineIndex];
      if (charIndex < text.length) {
        currentLine.textContent += text[charIndex];
        charIndex++;
        setTimeout(typeNext, 35 + Math.random() * 25);
      } else {
        lineIndex++;
        currentLine = null;
        setTimeout(typeNext, 400);
      }
    }

    setTimeout(typeNext, 1200);
  }

  /* ----- Timeline ----- */
  function buildTimeline() {
    const container = $('#timeline');
    if (!container) return;

    TIMELINE.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'timeline-card';
      card.innerHTML = `
        <span class="timeline-category">${item.category}</span>
        <p class="timeline-date">${item.date}</p>
        <h3>${item.title}</h3>
        <p>${item.story}</p>
        ${item.image ? `<img class="memory-img" src="${item.image}" alt="${item.title}" loading="lazy" />` : ''}
      `;
      container.appendChild(card);
    });
  }

  /* ----- Gallery ----- */
  function buildGallery() {
    const container = $('#gallery');
    if (!container) return;

    const rotations = [-4, 3, -2, 5, -3, 2, -5, 4, -2, 3, -4, 2];

    GALLERY.forEach((item, i) => {
      const rot = rotations[i % rotations.length];
      const el = document.createElement('div');
      el.className = 'polaroid';
      el.style.transform = `rotate(${rot}deg)`;
      el.style.animationDelay = `${i * 0.05}s`;
      el.innerHTML = `
        <div class="polaroid-img-wrap">
          <img class="memory-img" src="${item.image}" alt="${item.caption}" loading="lazy" />
        </div>
        <p class="polaroid-caption">${item.caption}</p>
        <p class="polaroid-note">${item.note}</p>
      `;
      el.addEventListener('click', () => openLightbox(item));
      container.appendChild(el);
    });
  }

  function openLightbox(item) {
    const lb = $('#lightbox');
    const img = $('#lightboxImg');
    img.src = item.image;
    img.alt = item.caption;
    $('#lightboxTitle').textContent = item.caption;
    $('#lightboxNote').textContent = item.note;
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    $('#lightbox').hidden = true;
    document.body.style.overflow = '';
  }

  /* ----- Paper rain ----- */
  function startPaperRain() {
    paperRainActive = true;
    const container = $('#paperRain');
    if (!container) return;

    for (let i = 0; i < 18; i++) {
      const p = document.createElement('div');
      p.className = 'paper-piece';
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${6 + Math.random() * 8}s`;
      p.style.animationDelay = `${Math.random() * 5}s`;
      container.appendChild(p);
    }
  }

  /* ----- Moments ----- */
  function buildMoments() {
    const grid = $('#momentsGrid');
    if (!grid) return;

    MOMENTS.forEach((m) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'moment-card';
      card.innerHTML = `<span class="icon">${m.icon}</span><h3>${m.title}</h3>`;
      card.addEventListener('click', () => openMomentPopup(m));
      grid.appendChild(card);
    });
  }

  function openMomentPopup(m) {
    const popup = $('#momentPopup');
    const img = $('#popupImg');
    img.src = m.image;
    img.alt = m.title;
    $('#popupTitle').textContent = `${m.icon} ${m.title}`;
    $('#popupStory').textContent = m.story;
    popup.hidden = false;
  }

  function closeMomentPopup() {
    $('#momentPopup').hidden = true;
  }

  /* ----- Bubbles ----- */
  function buildBubbles() {
    const container = $('#bubblesContainer');
    if (!container) return;

    const positions = [
      [5, 10], [45, 5], [75, 15], [15, 45], [55, 40], [80, 55], [25, 70], [60, 75],
    ];

    BUBBLES.forEach((b, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'bubble';
      el.textContent = b.short;
      el.dataset.index = String(i);
      const pos = positions[i % positions.length];
      el.style.left = `${pos[0]}%`;
      el.style.top = `${pos[1]}%`;
      el.style.animationDelay = `${i * 0.4}s`;
      el.addEventListener('click', () => showBubbleDetail(b, el));
      container.appendChild(el);
    });
  }

  function showBubbleDetail(b, el) {
    $$('.bubble').forEach((x) => x.classList.remove('active'));
    el.classList.add('active');
    const detail = $('#bubbleDetail');
    $('#bubbleDetailText').textContent = b.long;
    detail.hidden = false;
  }

  /* ----- Secrets ----- */
  function buildSecrets() {
    const list = $('#secretsList');
    if (!list) return;
    SECRETS.forEach((msg, i) => {
      const item = document.createElement('div');
      item.className = 'secret-item';
      item.style.animationDelay = `${i * 0.15}s`;
      item.textContent = msg;
      list.appendChild(item);
    });
  }

  function unlockSecrets() {
    const lock = $('#lockScreen');
    const reveal = $('#secretsReveal');
    lock?.classList.add('unlocking');
    setTimeout(() => {
      lock.style.display = 'none';
      reveal.hidden = false;
    }, 800);
  }

  /* ----- Dreams ----- */
  function buildDreams() {
    const board = $('#dreamsBoard');
    if (!board) return;

    const sections = [
      { title: 'Places to Visit', icon: '🌍', items: DREAMS.places },
      { title: 'Goals', icon: '🌟', items: DREAMS.goals },
      { title: 'Bucket List', icon: '📋', items: DREAMS.bucket },
      { title: 'Tiny Promises', icon: '💌', items: DREAMS.promises },
    ];

    sections.forEach((s) => {
      const block = document.createElement('div');
      block.className = 'dream-section';
      block.innerHTML = `<h3><span class="dream-icon">${s.icon}</span> ${s.title}</h3><ul>${s.items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
      board.appendChild(block);
    });
  }

  function buildDreamsPhotos() {
    const container = $('#dreamsPhotos');
    if (!container || typeof DREAMS_PHOTOS === 'undefined') return;

    DREAMS_PHOTOS.forEach((p) => {
      const card = document.createElement('figure');
      card.className = 'dream-photo';
      card.innerHTML = `
        <div class="dream-photo-wrap">
          <img class="memory-img" src="${p.src}" alt="${p.caption}" loading="lazy" />
        </div>
        <figcaption>${p.caption}</figcaption>
      `;
      container.appendChild(card);
    });
  }

  function buildStars() {
    const bg = $('#starsBg');
    if (!bg || bg.childElementCount > 0) return;
    for (let i = 0; i < 60; i++) {
      const star = document.createElement('div');
      star.className = 'star';
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      bg.appendChild(star);
    }
  }

  /* ----- Ending collage ----- */
  function buildEndingCollage() {
    const collage = $('#endingCollage');
    if (!collage) return;

    const spots = [
      [8, 12, -8], [72, 8, 6], [15, 55, 4], [68, 48, -5], [42, 25, 3],
      [5, 78, -4], [78, 72, 7], [38, 68, -6],
    ];

    ENDING_COLLAGE.forEach((src, i) => {
      const spot = spots[i % spots.length];
      const item = document.createElement('div');
      item.className = 'collage-item';
      item.style.left = `${spot[0]}%`;
      item.style.top = `${spot[1]}%`;
      item.style.setProperty('--rot', `${spot[2]}deg`);
      item.style.animationDelay = `${i * 0.5}s`;
      item.innerHTML = `<img class="memory-img" src="${src}" alt="" loading="lazy" />`;
      collage.appendChild(item);
    });
  }

  function animateCollage() {
    $$('.collage-item').forEach((el, i) => {
      el.style.opacity = '0';
      setTimeout(() => {
        el.style.transition = 'opacity 0.8s ease';
        el.style.opacity = '0.85';
      }, i * 120);
    });
  }

  /* ----- Parallax ----- */
  function initParallax() {
    const intro = $('#page-intro');
    const bg = intro?.querySelector('.intro-bg');
    if (!bg) return;

    let ticking = false;
    intro?.addEventListener(
      'mousemove',
      (e) => {
        if (!ticking && currentPage === 0) {
          ticking = true;
          requestAnimationFrame(() => {
            const x = (e.clientX / window.innerWidth - 0.5) * 12;
            const y = (e.clientY / window.innerHeight - 0.5) * 12;
            bg.style.transform = `scale(1.08) translate(${x}px, ${y}px)`;
            ticking = false;
          });
        }
      },
      { passive: true }
    );
  }

  /* ----- Scroll animations ----- */
  function initScrollAnimations() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    const observeCards = () => $$('.timeline-card').forEach((c) => observer.observe(c));

    observeCards();

    const timelinePage = $('#page-timeline');
    if (timelinePage) {
      const pageObserver = new MutationObserver(() => {
        if (currentPage === 2) observeCards();
      });
      pageObserver.observe(timelinePage, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ----- Theme ----- */
  function initTheme() {
    const saved = localStorage.getItem('scrapbook-theme');
    if (saved) document.documentElement.setAttribute('data-theme', saved);
    updateThemeIcon();
  }

  function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('scrapbook-theme', next);
    updateThemeIcon();
  }

  function updateThemeIcon() {
    if (themeToggle) {
      themeToggle.textContent =
        document.documentElement.getAttribute('data-theme') === 'dark' ? '☀️' : '🌙';
    }
  }

  /* ----- Music ----- */
  let usingAmbient = false;

  function isMusicPlaying() {
    return usingAmbient
      ? typeof RomanceMusic !== 'undefined' && RomanceMusic.isPlaying()
      : bgMusic && !bgMusic.paused;
  }

  function setMusicSource() {
    if (!bgMusic || !CONFIG.musicSrc) return;
    bgMusic.src = encodeURI(CONFIG.musicSrc);
  }

  async function startMusic() {
    if (bgMusic && CONFIG.musicSrc) {
      setMusicSource();
      bgMusic.volume = 0.5;
      bgMusic.muted = false;
      try {
        await bgMusic.play();
        usingAmbient = false;
        musicToggle?.classList.add('music-playing');
        return true;
      } catch (_) {
        return false;
      }
    }

    if (typeof RomanceMusic !== 'undefined') {
      const ok = await RomanceMusic.start();
      if (ok) {
        usingAmbient = true;
        musicToggle?.classList.add('music-playing');
        return true;
      }
    }
    return false;
  }

  function initAutoplay() {
    setMusicSource();

    startMusic().then((played) => {
      if (played) return;

      /* Browsers often block autoplay until the first tap/click */
      const unlock = () => {
        if (!isMusicPlaying()) startMusic();
      };
      document.addEventListener('click', unlock, { once: true });
      document.addEventListener('touchstart', unlock, { once: true, passive: true });
      $('#enterBtn')?.addEventListener('click', unlock, { once: true });
    });
  }

  function stopMusic() {
    if (usingAmbient && typeof RomanceMusic !== 'undefined') {
      RomanceMusic.stop();
      usingAmbient = false;
    }
    if (bgMusic) {
      bgMusic.pause();
      bgMusic.currentTime = 0;
    }
    musicToggle?.classList.remove('music-playing');
  }

  function toggleMusic() {
    if (isMusicPlaying()) stopMusic();
    else startMusic();
  }

  /* ----- Easter egg ----- */
  function onHeartClick() {
    easterClicks++;
    const heart = $('#easterHeart');
    heart?.style.setProperty('transform', 'scale(1.3)');
    setTimeout(() => heart?.style.removeProperty('transform'), 200);

    if (easterClicks >= 5) {
      const msg = $('#easterMsg');
      if (msg) msg.hidden = false;
      spawnHeartBurst();
      easterClicks = 0;
    }
  }

  function spawnHeartBurst() {
    const ending = $('#page-ending');
    if (!ending) return;
    for (let i = 0; i < 20; i++) {
      const h = document.createElement('span');
      h.textContent = '❤️';
      h.style.cssText = `
        position:fixed;left:50%;top:50%;font-size:${12 + Math.random() * 16}px;
        pointer-events:none;z-index:100;
        animation: burst-${i} 1.5s ease forwards;
      `;
      const angle = (i / 20) * Math.PI * 2;
      const dist = 80 + Math.random() * 120;
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const style = document.createElement('style');
      style.textContent = `@keyframes burst-${i}{
        to{transform:translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px));opacity:0}
      }`;
      document.head.appendChild(style);
      ending.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }

  /* ----- Events ----- */
  function bindEvents() {
    $('#enterBtn')?.addEventListener('click', () => goToPage(1, true));

    $$('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => goToPage(parseInt(btn.dataset.nav, 10)));
    });

    $('#replayBtn')?.addEventListener('click', () => {
      letterStarted = false;
      $('#letterBody').innerHTML = '';
      $('#envelope')?.classList.remove('open');
      const lock = $('#lockScreen');
      if (lock) {
        lock.classList.remove('unlocking');
        lock.style.display = '';
      }
      $('#secretsReveal').hidden = true;
      easterClicks = 0;
      $('#easterMsg').hidden = true;
      stopMusic();
      goToPage(0, true);
    });

    $('#unlockBtn')?.addEventListener('click', unlockSecrets);

    themeToggle?.addEventListener('click', toggleTheme);
    musicToggle?.addEventListener('click', toggleMusic);

    $('.lightbox-close')?.addEventListener('click', closeLightbox);
    $('#lightbox')?.addEventListener('click', (e) => {
      if (e.target.id === 'lightbox') closeLightbox();
    });

    $('.popup-close')?.addEventListener('click', closeMomentPopup);
    $('#momentPopup')?.addEventListener('click', (e) => {
      if (e.target.id === 'momentPopup') closeMomentPopup();
    });

    $('.bubble-close')?.addEventListener('click', () => {
      $('#bubbleDetail').hidden = true;
      $$('.bubble').forEach((b) => b.classList.remove('active'));
    });

    $('#easterHeart')?.addEventListener('click', onHeartClick);
    $('#easterHeart')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onHeartClick();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeMomentPopup();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
