/* ============================================================
   ISABERA — Carpintería & Maderera | Luque, Paraguay
   main.js  ·  Versión 2.0
   Módulos:
     1.  Navbar (scroll + hamburger)
     2.  Carrusel Hero
     3.  Lightbox de Trabajos
     4.  Horario (resalta día actual)
     5.  Animaciones fade-in (IntersectionObserver)
   ============================================================ */

'use strict';

/* ── 1. NAVBAR ── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  if (!navbar || !hamburger || !navLinks) return;

  /* Sombra al hacer scroll */
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  /* Abrir / cerrar menú móvil */
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  /* Cerrar al elegir un ítem */
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  /* Cerrar con Escape */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      hamburger.classList.remove('active');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.focus();
    }
  });
})();


/* ── 2. CARRUSEL HERO ── */
(function initCarrusel() {
  const track   = document.querySelector('.carrusel-track');
  const slides  = document.querySelectorAll('.carrusel-slide');
  const prevBtn = document.querySelector('.carrusel-prev');
  const nextBtn = document.querySelector('.carrusel-next');
  const dotsWrap = document.querySelector('.carrusel-dots');

  if (!track || slides.length === 0) return;

  let current   = 0;
  let autoTimer = null;
  let startX    = 0;
  let isDragging = false;
  const TOTAL   = slides.length;
  const AUTO_MS = 5000;

  /* Crear dots */
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'carrusel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir a imagen ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });

  function getDots() { return dotsWrap.querySelectorAll('.carrusel-dot'); }

  function goTo(index) {
    current = (index + TOTAL) % TOTAL;
    track.style.transform = `translateX(-${current * 100}%)`;
    getDots().forEach((d, i) => d.classList.toggle('active', i === current));
    slides.forEach((s, i) => s.setAttribute('aria-hidden', i !== current));
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, AUTO_MS);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAuto(); });

  /* Teclado */
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { prev(); startAuto(); }
    if (e.key === 'ArrowRight') { next(); startAuto(); }
  });

  /* Swipe táctil */
  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = true;
    stopAuto();
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 50) {
      delta < 0 ? next() : prev();
    }
    isDragging = false;
    startAuto();
  }, { passive: true });

  /* Pausa al hover */
  const section = document.getElementById('carrusel');
  if (section) {
    section.addEventListener('mouseenter', stopAuto);
    section.addEventListener('mouseleave', startAuto);
  }

  /* Pausa si la pestaña está oculta */
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopAuto() : startAuto();
  });

  /* Inicializar */
  goTo(0);
  startAuto();
})();


/* ── 3. LIGHTBOX DE TRABAJOS ── */
(function initLightbox() {
  const overlay   = document.getElementById('lightboxOverlay');
  const imgEl     = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  const closeBtn  = document.getElementById('lightboxClose');
  const prevBtn   = document.getElementById('lightboxPrev');
  const nextBtn   = document.getElementById('lightboxNext');

  if (!overlay) return;

  const items = [];   /* { src, caption } */
  let currentIdx = 0;

  /* Registrar todas las imágenes de trabajos */
  document.querySelectorAll('.trabajo-card[data-src]').forEach((card, i) => {
    items.push({
      src:     card.dataset.src,
      caption: card.dataset.caption || ''
    });
    card.addEventListener('click', () => openAt(i));
    card.style.cursor = 'zoom-in';

    /* Accesibilidad teclado */
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `Ver imagen ampliada: ${card.dataset.caption || 'trabajo'}`);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAt(i); }
    });
  });

  function openAt(idx) {
    currentIdx = (idx + items.length) % items.length;
    imgEl.src = items[currentIdx].src;
    imgEl.alt = items[currentIdx].caption;
    if (captionEl) captionEl.textContent = `${currentIdx + 1} / ${items.length}  ·  ${items[currentIdx].caption}`;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn && closeBtn.focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
    imgEl.src = '';
  }

  function showPrev() { openAt(currentIdx - 1); }
  function showNext() { openAt(currentIdx + 1); }

  closeBtn && closeBtn.addEventListener('click', close);
  prevBtn  && prevBtn.addEventListener('click',  showPrev);
  nextBtn  && nextBtn.addEventListener('click',  showNext);

  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', e => {
    if (!overlay.classList.contains('open')) return;
    if (e.key === 'Escape')     close();
    if (e.key === 'ArrowLeft')  showPrev();
    if (e.key === 'ArrowRight') showNext();
  });
})();


/* ── 4. HORARIO (resalta día actual) ── */
(function initHorario() {
  const rows = document.querySelectorAll('.horario-row[data-day]');
  if (rows.length === 0) return;

  /* 0=Dom, 1=Lun, 2=Mar, 3=Mié, 4=Jue, 5=Vie, 6=Sáb */
  const hoy = new Date().getDay();

  /* Mapa: valor del atributo data-day → número JS */
  const dayMap = {
    'lunes': 1, 'martes': 2, 'miercoles': 3,
    'jueves': 4, 'viernes': 5, 'sabado': 6, 'domingo': 0
  };

  rows.forEach(row => {
    const dayKey = row.dataset.day.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (dayMap[dayKey] === hoy) {
      row.classList.add('today');
      const label = row.querySelector('.horario-dia');
      if (label) {
        const tag = document.createElement('span');
        tag.className = 'today-tag';
        tag.textContent = 'Hoy';
        label.appendChild(tag);
      }
    }
  });
})();


/* ── 5. ANIMACIONES FADE-IN ── */
(function initFadeIn() {
  const targets = document.querySelectorAll('.fade-in');
  if (!targets.length) return;

  /* Si el navegador no soporta IntersectionObserver, mostrar todo */
  if (!('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
})();