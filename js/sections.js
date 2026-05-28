/* ============================================================
   ISABERA — sections.js  ·  Versión 1.0
   Módulos:
     1.  Carrusel de Maderas (mc)
     2.  Tabs de Líneas de Productos
     3.  Formulario CV (upload + validación + envío)
   ============================================================ */

'use strict';

/* ── 1. CARRUSEL DE MADERAS ── */
(function initMaderasCarrusel() {
  const track    = document.querySelector('.mc-track');
  const cards    = document.querySelectorAll('.mc-card');
  const prevBtn  = document.querySelector('.mc-prev');
  const nextBtn  = document.querySelector('.mc-next');
  const dotsWrap = document.querySelector('.mc-dots');

  if (!track || cards.length === 0) return;

  let current    = 0;
  let autoTimer  = null;
  let startX     = 0;
  let isDragging = false;
  const AUTO_MS  = 4500;

  /* Calcular cuántas tarjetas visibles según ancho */
  function getVisible() {
    const w = window.innerWidth;
    if (w >= 1024) return 4;
    if (w >= 768)  return 2;
    if (w >= 480)  return 2;
    if (w >= 360)  return 1.2;
    return 1.1;
  }

  /* Cuántas posiciones puede avanzar */
  function getMax() {
    return Math.max(0, cards.length - Math.floor(getVisible()));
  }

  /* Crear dots */
  const dotCount = Math.ceil(cards.length / Math.floor(getVisible() || 1));
  for (let i = 0; i < Math.min(dotCount, cards.length); i++) {
    const dot = document.createElement('button');
    dot.className = 'mc-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ir a madera ${i + 1}`);
    dot.addEventListener('click', () => { goTo(i); startAuto(); });
    dotsWrap && dotsWrap.appendChild(dot);
  }

  function getDots() { return dotsWrap ? dotsWrap.querySelectorAll('.mc-dot') : []; }

  function goTo(idx) {
    current = Math.max(0, Math.min(idx, getMax()));
    const cardW   = cards[0].offsetWidth;
    const gap     = 19; /* 1.2rem aprox */
    track.style.transform = `translateX(-${current * (cardW + gap)}px)`;

    /* Actualizar dots */
    const dots = getDots();
    const visible = Math.floor(getVisible());
    const dotIdx  = Math.floor(current / visible);
    dots.forEach((d, i) => d.classList.toggle('active', i === dotIdx));
  }

  function next() { goTo(current + 1 > getMax() ? 0 : current + 1); }
  function prev() { goTo(current - 1 < 0 ? getMax() : current - 1); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, AUTO_MS);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  prevBtn && prevBtn.addEventListener('click', () => { prev(); startAuto(); });
  nextBtn && nextBtn.addEventListener('click', () => { next(); startAuto(); });

  /* Swipe táctil */
  track.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    isDragging = true;
    stopAuto();
  }, { passive: true });

  track.addEventListener('touchend', e => {
    if (!isDragging) return;
    const delta = e.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 45) { delta < 0 ? next() : prev(); }
    isDragging = false;
    startAuto();
  }, { passive: true });

  /* Pausa al hover */
  const section = document.getElementById('maderas-carrusel');
  if (section) {
    section.addEventListener('mouseenter', stopAuto);
    section.addEventListener('mouseleave', startAuto);
  }

  /* Recalcular al resize */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => goTo(current), 150);
  }, { passive: true });

  /* Pausa si pestaña oculta */
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopAuto() : startAuto();
  });

  goTo(0);
  startAuto();
})();


/* ── 2. TABS DE LÍNEAS DE PRODUCTOS ── */
(function initLineasTabs() {
  const tabs   = document.querySelectorAll('.linea-tab');
  const panels = document.querySelectorAll('.linea-panel');

  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.linea;

      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const panel = document.getElementById(`linea-${target}`);
      if (panel) panel.classList.add('active');
    });
  });
})();


/* ── 3. FORMULARIO CV ── */
(function initFormCV() {
  const form      = document.getElementById('cvForm');
  const submitBtn = document.getElementById('cvSubmit');
  const checkbox  = document.getElementById('cvPdfCheck');
  const success   = document.getElementById('cvSuccess');

  if (!form) return;

  /* Mostrar nombre del archivo seleccionado */
  form.querySelectorAll('input[type="file"]').forEach(input => {
    const filenameEl = input.closest('.cv-upload-area')
                           ?.querySelector('.cv-upload-filename');
    if (!filenameEl) return;

    input.addEventListener('change', () => {
      const file = input.files[0];
      if (file) {
        /* Validar PDF */
        if (!file.name.toLowerCase().endsWith('.pdf')) {
          filenameEl.textContent = '⚠ Solo se aceptan archivos PDF';
          filenameEl.style.color = '#C0392B';
          filenameEl.style.display = 'block';
          input.value = '';
          return;
        }
        filenameEl.textContent = '✓ ' + file.name;
        filenameEl.style.color = '';
        filenameEl.style.display = 'block';
      } else {
        filenameEl.style.display = 'none';
      }
    });
  });

  /* Habilitar/deshabilitar botón según checkbox */
  if (checkbox && submitBtn) {
    submitBtn.disabled = true;
    checkbox.addEventListener('change', () => {
      submitBtn.disabled = !checkbox.checked;
    });
  }

  /* Envío del formulario */
  form.addEventListener('submit', e => {
    e.preventDefault();

    if (!checkbox || !checkbox.checked) {
      checkbox && checkbox.closest('.cv-checkbox-wrap')
                          ?.classList.add('cv-checkbox-error');
      return;
    }

    /* Validar que CV fue cargado */
    const cvInput = document.getElementById('cvFile');
    if (cvInput && !cvInput.files.length) {
      alert('Por favor adjuntá tu currículum en formato PDF.');
      return;
    }

    /* Construir mensaje para WhatsApp */
    const nombre    = form.querySelector('#cvNombre')?.value    || '';
    const apellido  = form.querySelector('#cvApellido')?.value  || '';
    const telefono  = form.querySelector('#cvTelefono')?.value  || '';
    const profesion = form.querySelector('#cvProfesion')?.value || '';
    const exp       = form.querySelector('#cvExp')?.value       || '';
    const motiv     = form.querySelector('#cvMotivacion')?.value || '';

    const msg = encodeURIComponent(
      `¡Hola ISABERA! Quiero postularme para trabajar con ustedes.\n\n` +
      `👤 Nombre: ${nombre} ${apellido}\n` +
      `📞 Teléfono: ${telefono}\n` +
      `💼 Profesión: ${profesion}\n` +
      `🏗️ Experiencia en el rubro: ${exp}\n` +
      `📝 Carta de motivación: ${motiv}\n\n` +
      `(Adjunto mi CV en PDF por este medio)`
    );

    const waUrl = `https://api.whatsapp.com/send/?phone=%2B595976232223&text=${msg}&type=phone_number&app_absent=0`;

    /* Mostrar mensaje de éxito y abrir WA */
    if (success) {
      form.style.display = 'none';
      success.style.display = 'block';
    }

    /* Pequeño delay para que el usuario vea el mensaje */
    setTimeout(() => { window.open(waUrl, '_blank'); }, 800);
  });
})();


/* ── 4. CARRUSEL HERO FULLSCREEN (maderas de fondo) ── */
(function initHeroCarrusel() {

  const slides    = document.querySelectorAll('.hero-slide');
  const dotsWrap  = document.getElementById('heroSlideDots');
  const labelTipo = document.getElementById('heroSlideLabel')
                             ?.querySelector('.hero-slide-label-tipo');
  const labelNomb = document.getElementById('heroSlideLabel')
                             ?.querySelector('.hero-slide-label-nombre');

  if (!slides.length) return;

  /* Datos de cada slide: tipo y nombre de la madera */
  const data = [
    { tipo: 'Para Carpintería',       nombre: 'Cedro'      },
    { tipo: 'Para Carpintería',       nombre: 'Peterevy'   },
    { tipo: 'Carpintería · Terciadas',nombre: 'Paraíso'    },
    { tipo: 'Carpintería · Terciadas',nombre: 'Eucalipto'  },
    { tipo: 'Construcción · Carpintería', nombre: 'Pino'   },
    { tipo: 'Para Construcción',      nombre: 'Lapacho'    },
  ];

  let current   = 0;
  let autoTimer = null;
  const TOTAL   = slides.length;
  const AUTO_MS = 5500;

  /* Crear dots */
  data.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'hero-slide-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Ver madera ${data[i].nombre}`);
    dot.addEventListener('click', () => { goTo(i); startAuto(); });
    dotsWrap && dotsWrap.appendChild(dot);
  });

  function getDots() {
    return dotsWrap ? dotsWrap.querySelectorAll('.hero-slide-dot') : [];
  }

  function goTo(idx) {
    slides[current].classList.remove('active');
    current = (idx + TOTAL) % TOTAL;
    slides[current].classList.add('active');

    /* Actualizar etiqueta */
    if (labelTipo) labelTipo.textContent = data[current].tipo;
    if (labelNomb) labelNomb.textContent = data[current].nombre;

    /* Actualizar dots */
    getDots().forEach((d, i) => d.classList.toggle('active', i === current));
  }

  function next() { goTo(current + 1); }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, AUTO_MS);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  /* Pausa si pestaña oculta */
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopAuto() : startAuto();
  });

  /* Swipe táctil en el hero */
  let startX = 0;
  const heroEl = document.getElementById('hero');
  if (heroEl) {
    heroEl.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
      stopAuto();
    }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const delta = e.changedTouches[0].clientX - startX;
      if (Math.abs(delta) > 50) { delta < 0 ? next() : goTo(current - 1); }
      startAuto();
    }, { passive: true });
  }

  goTo(0);
  startAuto();
})();