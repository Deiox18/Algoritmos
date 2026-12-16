/* ==========================================================================
   EOS — comportamiento compartido: animaciones, menú móvil, navegación,
   resaltado de código y utilidades. Sin dependencias.
   ========================================================================== */
(function () {
  'use strict';

  const PAGES = [
    { href: 'index.html', title: 'Inicio', icon: 'home' },
    { href: 'parcial-final.html', title: 'Parcial Final desde 0', icon: 'graduation-cap' },
    { href: 'vpl-python.html', title: 'Los 12 Códigos Python', icon: 'terminal' },
    { href: 'algoritmos-ordenamiento.html', title: 'Heaps, QuickSort & Lineales', icon: 'layers' },
    { href: 'grafos.html', title: 'Grafos: BFS, DFS & Topológico', icon: 'share-2' },
    { href: 'voraces.html', title: 'Algoritmos Voraces', icon: 'zap' },
    { href: 'programacion-dinamica.html', title: 'Programación Dinámica', icon: 'table' },
    { href: 'complejidad-np.html', title: 'Complejidad P vs NP', icon: 'cpu' },
    { href: 'quiz.html', title: 'Simulador Parcial 3', icon: 'help-circle' }
  ];

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const current = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const pageIdx = PAGES.findIndex(p => p.href === current);

  /* ---------------- Resaltado de sintaxis Python ---------------- */
  const KW = new Set(['def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is', 'break', 'continue', 'pass', 'None', 'True', 'False', 'lambda', 'import', 'from', 'class', 'global', 'del', 'yield', 'try', 'except', 'with', 'as']);
  const BI = new Set(['print', 'input', 'int', 'float', 'str', 'len', 'range', 'max', 'min', 'map', 'list', 'sorted', 'sum', 'abs', 'round', 'enumerate', 'zip', 'set', 'dict', 'tuple', 'reversed', 'append', 'pop', 'split', 'join', 'strip', 'sort', 'items', 'remove', 'insert']);

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function highlightPython(src) {
    const re = /(#[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(\s*\()?|([=<>!+\-*/%]+)/g;
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      if (m[1]) out += '<span class="tok-com">' + esc(m[1]) + '</span>';
      else if (m[2]) out += '<span class="tok-str">' + esc(m[2]) + '</span>';
      else if (m[3]) out += '<span class="tok-num">' + m[3] + '</span>';
      else if (m[4]) {
        const w = m[4], call = m[5] || '';
        if (KW.has(w)) out += '<span class="tok-kw">' + w + '</span>' + esc(call);
        else if (BI.has(w) && call) out += '<span class="tok-bi">' + w + '</span>' + esc(call);
        else if (call) out += '<span class="tok-fn">' + w + '</span>' + esc(call);
        else out += w;
      } else if (m[6]) out += '<span class="tok-op">' + esc(m[6]) + '</span>';
      last = re.lastIndex;
    }
    return out + esc(src.slice(last));
  }

  /* Devuelve HTML con una <span class="code-line"> por línea (para el visor) */
  function highlightLines(src) {
    return '<span class="code-lines">' + src.split('\n').map(l =>
      '<span class="code-line">' + (highlightPython(l) || ' ') + '</span>').join('') + '</span>';
  }

  window.EOS = { highlightPython, highlightLines, esc };

  /* ---------------- Utilidades ---------------- */
  function copyText(text, btn) {
    const done = () => {
      if (!btn) return;
      const old = btn.dataset.label || btn.textContent;
      btn.dataset.label = old;
      btn.textContent = '¡Copiado!';
      setTimeout(() => { btn.textContent = old; }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, done);
    else {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* nada */ }
      ta.remove(); done();
    }
  }
  window.EOS.copyText = copyText;

  function icon(name, cls) { return '<i data-lucide="' + name + '" class="' + (cls || 'w-4 h-4') + '"></i>'; }
  function refreshIcons() { if (window.lucide) window.lucide.createIcons(); }
  window.EOS.refreshIcons = refreshIcons;

  /* ---------------- Barra de progreso de lectura ---------------- */
  function setupProgress() {
    document.querySelectorAll('body > div.fixed.top-0.h-1').forEach(el => el.remove());
    const bar = document.createElement('div');
    bar.id = 'eos-progress';
    document.body.appendChild(bar);
    const top = document.createElement('button');
    top.id = 'eos-top';
    top.setAttribute('aria-label', 'Volver arriba');
    top.innerHTML = icon('arrow-up');
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
    document.body.appendChild(top);
    // la altura del documento se lee con ResizeObserver (después del layout), nunca forzando un reflow
    let docH = 0, ticking = false;
    const update = () => {
      const h = docH - innerHeight;
      const y = scrollY;
      const p = h > 0 ? Math.min(1, y / h) : 0;
      bar.style.transform = 'scaleX(' + p + ')';
      top.classList.toggle('show', y > 600);
      ticking = false;
    };
    const queue = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    if ('ResizeObserver' in window) new ResizeObserver(es => { docH = es[0].contentRect.height; queue(); }).observe(document.documentElement);
    addEventListener('scroll', queue, { passive: true });
  }

  /* ---------------- Revelado al hacer scroll ---------------- */
  function setupReveal() {
    // Marca los bloques internos para que reaccionen al cursor
    document.querySelectorAll('main [class*="grid"] > div.rounded-xl, main [class*="grid"] > div.rounded-2xl, main .space-y-4 > div.rounded-xl').forEach(el => {
      if (!el.closest('.viz-root') && !el.classList.contains('eos-card')) el.classList.add('eos-mini');
    });
    const targets = document.querySelectorAll('.eos-card, .ocean-card, .eos-mini, .eos-pager a, [data-reveal]');
    if (reduceMotion || !('IntersectionObserver' in window)) return;
    // sin getBoundingClientRect: el primer aviso del IntersectionObserver trae la posición ya calculada
    const seen = new WeakSet();
    const io = new IntersectionObserver(entries => {
      const vh = innerHeight;
      entries.forEach(e => {
        const el = e.target;
        if (!seen.has(el)) {                       // primera vez: decidir si se anima
          seen.add(el);
          const r = e.boundingClientRect;
          if (e.isIntersecting || r.top < vh * 0.96 || r.height > vh * 1.5) { io.unobserve(el); return; }
          const sibs = el.parentElement ? el.parentElement.children : [];
          el.style.setProperty('--eos-delay', Math.min(Math.max(0, Array.prototype.indexOf.call(sibs, el)), 6) * 70 + 'ms');
          el.classList.add('eos-reveal');
          return;
        }
        if (e.isIntersecting) { el.classList.add('eos-in'); io.unobserve(el); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0 });
    targets.forEach(el => io.observe(el));
  }

  /* ---------------- Brillo que sigue al cursor ---------------- */
  function setupSpotlight() {
    if (window.matchMedia('(hover: none)').matches) return;
    document.addEventListener('pointermove', e => {
      const card = e.target.closest && e.target.closest('.eos-card, .ocean-card, .eos-mini');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------------- Onda al hacer click ---------------- */
  function setupRipple() {
    document.addEventListener('pointerdown', e => {
      const btn = e.target.closest && e.target.closest('.btn-eos, .btn-teal, .tab-btn, .eos-btn, .viz-btn, .quiz-opt');
      if (!btn || reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'eos-ripple';
      s.style.left = (e.clientX - r.left) + 'px';
      s.style.top = (e.clientY - r.top) + 'px';
      if (getComputedStyle(btn).position === 'static') btn.style.position = 'relative';
      btn.style.overflow = 'hidden';
      btn.appendChild(s);
      setTimeout(() => s.remove(), 650);
    });
  }

  /* ---------------- Navegación: página actual, menú móvil, anterior/siguiente ---------------- */
  function setupNav() {
    document.querySelectorAll('header nav a').forEach(a => {
      if ((a.getAttribute('href') || '').toLowerCase() === current) a.classList.add('eos-current');
    });

    const bar = document.querySelector('header > div');
    if (bar) {
      const btn = document.createElement('button');
      btn.id = 'eos-menu-btn';
      btn.setAttribute('aria-label', 'Abrir menú');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = icon('menu', 'w-5 h-5');
      const hdrNav = document.querySelector('header nav');
      if (hdrNav && hdrNav.className.includes('xl:flex')) btn.classList.add('menu-xl');
      bar.appendChild(btn);

      const drawer = document.createElement('div');
      drawer.id = 'eos-drawer';
      drawer.innerHTML =
        '<div class="eos-scrim"></div>' +
        '<nav class="eos-panel" aria-label="Módulos">' +
        '<div class="flex items-center justify-between mb-5">' +
        '<span class="text-[10px] font-mono uppercase tracking-[0.2em] text-[#9BA6B5]">Módulos del parcial</span>' +
        '<button class="eos-close w-9 h-9 rounded-xl flex items-center justify-center text-[#F2F0EC] hover:bg-white/5" aria-label="Cerrar menú">' + icon('x', 'w-5 h-5') + '</button>' +
        '</div>' +
        PAGES.map((p, i) =>
          '<a class="eos-drawer-link' + (i === pageIdx ? ' eos-current' : '') + '" href="' + p.href + '" style="transition-delay:' + (60 + i * 35) + 'ms">' +
          '<span class="eos-num">' + String(i).padStart(2, '0') + '</span>' + icon(p.icon, 'w-4 h-4 text-[#D9B08C]') + '<span>' + p.title + '</span></a>').join('') +
        '</nav>';
      document.body.appendChild(drawer);
      const open = v => {
        drawer.classList.toggle('open', v);
        btn.setAttribute('aria-expanded', String(v));
        document.documentElement.style.overflow = v ? 'hidden' : '';
      };
      btn.addEventListener('click', () => open(true));
      drawer.querySelector('.eos-scrim').addEventListener('click', () => open(false));
      drawer.querySelector('.eos-close').addEventListener('click', () => open(false));
      addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
    }

    // Anterior / siguiente entre módulos (no en el inicio)
    const footer = document.querySelector('footer');
    if (pageIdx > 0 && footer) {
      const prev = PAGES[pageIdx - 1], next = PAGES[pageIdx + 1];
      const wrap = document.createElement('div');
      wrap.className = 'max-w-7xl mx-auto px-6 pb-16 relative z-10';
      wrap.innerHTML = '<div class="eos-pager">' +
        (prev ? '<a href="' + prev.href + '"><span class="eos-pager-k">← Anterior</span><span class="eos-pager-t">' + prev.title + '</span></a>' : '<span></span>') +
        (next ? '<a class="eos-next" href="' + next.href + '"><span class="eos-pager-k">Siguiente →</span><span class="eos-pager-t">' + next.title + '</span></a>' : '<a class="eos-next" href="index.html"><span class="eos-pager-k">Volver →</span><span class="eos-pager-t">Inicio del portal</span></a>') +
        '</div>';
      footer.parentNode.insertBefore(wrap, footer);
    }

    // Transición suave al salir hacia otra página del portal
    if (!reduceMotion) {
      document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest('a[href]');
        if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
        const href = a.getAttribute('href');
        if (!/^[\w-]+\.html(#.*)?$/.test(href) || href.split('#')[0].toLowerCase() === current) return;
        e.preventDefault();
        document.body.classList.add('eos-leaving');
        setTimeout(() => { location.href = href; }, 170);
      });
      addEventListener('pageshow', () => document.body.classList.remove('eos-leaving'));
    }
  }

  /* ---------------- Bloques de código: resaltado + botón copiar ---------------- */
  function setupCode() {
    const paint = code => {
      if (code.dataset.hl) return;
      code.dataset.hl = '1';
      const text = code.textContent;
      if (/\b(def|for|while|if|return|print)\b|=/.test(text)) code.innerHTML = highlightPython(text);
    };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) { paint(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '800px 0px' }) : null;
    document.querySelectorAll('pre > code').forEach(code => {
      if (code.id === 'codeDisplay' || code.closest('.viz-root')) return;
      const pre = code.parentElement;
      const b = document.createElement('button');
      b.className = 'eos-copy';
      b.type = 'button';
      b.textContent = 'Copiar';
      b.addEventListener('click', () => copyText(code.textContent, b));
      pre.appendChild(b);
      if (io) io.observe(code); else paint(code);
    });
  }

  /* ---------------- Cuenta regresiva al parcial ---------------- */
  function setupCountdown() {
    const el = document.querySelector('[data-countdown]');
    if (!el) return;
    const target = new Date(el.getAttribute('data-countdown') + 'T00:00:00');
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((target - today) / 86400000);
    if (days > 1) el.textContent = 'Faltan ' + days + ' días';
    else if (days === 1) el.textContent = '¡Es mañana!';
    else if (days === 0) el.textContent = '¡Es hoy! Mucha suerte';
    else el.parentElement.style.display = 'none';
  }

  function init() {
    setupProgress();
    setupNav();
    setupCode();
    setupCountdown();
    refreshIcons();
    setupReveal();
    setupSpotlight();
    setupRipple();
    document.body.classList.add('eos-ready');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
