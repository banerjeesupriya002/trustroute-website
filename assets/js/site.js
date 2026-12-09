/* ==========================================================================
   TrustRoute — shared site behaviour (index.html + trending.html)
   No dependencies. Everything degrades gracefully without JS.
   ========================================================================== */
(() => {
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  const TR = (window.TR = window.TR || {});
  TR.reduce = reduce;
  TR.fine = fine;

  /* ---------------- toast ---------------- */
  let toastEl, toastT;
  TR.toast = (msg) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  };

  /* ---------------- share ---------------- */
  TR.share = async ({ title, text, url }) => {
    url = url || location.href;
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(`${text ? text + ' ' : ''}${url}`);
      TR.toast('Link copied ✨');
    } catch (e) {
      TR.toast('Copy failed: share the URL from your browser bar');
    }
  };

  /* ---------------- confetti ---------------- */
  TR.confetti = (x = innerWidth / 2, y = innerHeight / 2, count = 90) => {
    if (reduce) return;
    let c = $('#confetti');
    if (!c) { c = document.createElement('canvas'); c.id = 'confetti'; document.body.appendChild(c); }
    const ctx = c.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
    ctx.scale(dpr, dpr);
    const colors = ['#d7ff3d', '#2fb28e', '#86e3c6', '#ff5fae', '#ffb547', '#a594ff'];
    const emojis = ['🚗', '✅', '✨'];
    const parts = Array.from({ length: count }, (_, i) => ({
      x, y,
      vx: (Math.random() - .5) * 14,
      vy: -Math.random() * 14 - 4,
      r: Math.random() * Math.PI,
      vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8,
      c: colors[i % colors.length],
      e: i % 9 === 0 ? emojis[i % emojis.length] : null,
      life: 0
    }));
    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = 0;
      parts.forEach(p => {
        p.life++; p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        if (p.y < innerHeight + 40) alive++;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha = Math.max(0, 1 - p.life / 160);
        if (p.e) { ctx.font = '20px serif'; ctx.fillText(p.e, -10, 8); }
        else { ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
        ctx.restore();
      });
      if (alive && parts[0].life < 180) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    cancelAnimationFrame(raf);
    tick();
  };

  /* ---------------- theme ---------------- */
  const metaTheme = $('meta[name="theme-color"]');
  const applyTheme = (t) => {
    root.dataset.theme = t;
    if (metaTheme) metaTheme.content = t === 'light' ? '#f3f7f5' : '#050d17';
  };
  applyTheme(root.dataset.theme || 'dark');
  $$('.theme-toggle').forEach(btn => btn.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    const go = () => { applyTheme(next); try { localStorage.setItem('tr-theme', next); } catch (e) {} };
    if (document.startViewTransition && !reduce) document.startViewTransition(go); else go();
    btn.setAttribute('aria-label', next === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  }));

  /* ---------------- word splitting ---------------- */
  const splitWords = (el) => {
    let i = 0;
    const frag = document.createDocumentFragment();
    Array.from(el.childNodes).forEach(node => {
      if (node.nodeType === 3) {
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          const w = document.createElement('span'); w.className = 'w';
          const s = document.createElement('span'); s.style.setProperty('--i', i++); s.textContent = part;
          w.appendChild(s); frag.appendChild(w);
        });
      } else if (node.nodeName === 'BR') {
        frag.appendChild(node);
      } else {
        const w = document.createElement('span'); w.className = 'w';
        const s = document.createElement('span'); s.style.setProperty('--i', i++);
        s.appendChild(node); w.appendChild(s); frag.appendChild(w);
      }
    });
    el.innerHTML = '';
    el.appendChild(frag);
    el.classList.add('split-words');
  };
  $$('[data-split]').forEach(splitWords);

  /* ---------------- reveal observer ---------------- */
  const startReveals = () => {
    const els = $$('.reveal, .stagger, .split-words, [data-reveal]');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(e => e.classList.add('is-visible')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
    TR.observe = (el) => io.observe(el);
  };
  TR.observe = (el) => el.classList.add('is-visible');

  /* ---------------- splash intro ---------------- */
  const splash = $('.splash');
  const ready = () => {
    document.body.classList.add('is-ready');
    startReveals();
    document.dispatchEvent(new CustomEvent('tr:ready'));
  };
  if (splash && root.dataset.splash === 'on') {
    document.body.classList.add('is-locked');
    requestAnimationFrame(() => splash.classList.add('is-playing'));
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      try { sessionStorage.setItem('tr-splash', '1'); } catch (e) {}
      const logo = $('.nav .brand-icon');
      if (logo) {
        const r = logo.getBoundingClientRect();
        splash.style.setProperty('--sx', (r.left + r.width / 2) + 'px');
        splash.style.setProperty('--sy', (r.top + r.height / 2) + 'px');
      }
      splash.classList.add('is-done');
      document.body.classList.remove('is-locked');
      ready();
      setTimeout(() => { splash.hidden = true; }, 1100);
    };
    const t = setTimeout(finish, 2700);
    const skip = () => { clearTimeout(t); finish(); };
    splash.addEventListener('click', skip);
    window.addEventListener('keydown', skip, { once: true });
    window.addEventListener('wheel', skip, { once: true, passive: true });
  } else {
    if (splash) splash.hidden = true;
    ready();
  }

  /* ---------------- nav ---------------- */
  const nav = $('.nav');
  const progress = $('.scroll-progress');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    if (nav) {
      nav.classList.toggle('is-scrolled', y > 16);
      const menuOpen = nav.classList.contains('menu-open');
      nav.classList.toggle('is-hidden', !menuOpen && y > 500 && y > lastY + 4);
      if (y < lastY - 4) nav.classList.remove('is-hidden');
    }
    if (progress) {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    }
    lastY = y;
  };
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.nav-toggle');
  const links = $('.nav-links');
  if (toggle && links) {
    const setOpen = (open) => {
      links.classList.toggle('is-open', open);
      nav.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('is-locked', open);
    };
    toggle.addEventListener('click', () => setOpen(!links.classList.contains('is-open')));
    $$('a', links).forEach(a => a.addEventListener('click', () => setOpen(false)));
    addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    matchMedia('(min-width:1081px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  }

  /* brand easter egg: 5 quick taps on the logo */
  let taps = 0, tapT;
  $$('.nav .brand').forEach(b => b.addEventListener('click', (e) => {
    taps++; clearTimeout(tapT); tapT = setTimeout(() => taps = 0, 900);
    if (taps >= 5) {
      e.preventDefault(); taps = 0;
      const r = b.getBoundingClientRect();
      TR.confetti(r.left + 30, r.top + 30, 120);
      TR.toast('You found the honk 📯 beep beep!');
    }
  }));

  /* ---------------- mobile dock ---------------- */
  const dock = $('.dock');
  if (dock) {
    const dl = $('#download');
    let dlVisible = false;
    if (dl && 'IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { dlVisible = en.isIntersecting; upd(); }).observe(dl);
    }
    const upd = () => dock.classList.toggle('is-on', scrollY > innerHeight * .7 && !dlVisible);
    addEventListener('scroll', upd, { passive: true });
    upd();
  }

  /* ---------------- card spotlight + magnetic ---------------- */
  if (fine && !reduce) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.card');
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }
    }, { passive: true });

    $$('.magnetic').forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .25;
        const y = (e.clientY - r.top - r.height / 2) * .35;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- footer giant wordmark fill ---------------- */
  const giant = $('.footer-giant');
  if (giant) {
    const fillOnScroll = () => {
      const r = giant.getBoundingClientRect();
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      const p = atEnd ? 1 : Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .45)));
      giant.style.setProperty('--fill', (p * 100).toFixed(1) + '%');
    };
    if (reduce) giant.style.setProperty('--fill', '100%');
    else { addEventListener('scroll', fillOnScroll, { passive: true }); fillOnScroll(); }
  }

  /* ---------------- drag-to-scroll rails ---------------- */
  $$('.rail').forEach(rail => {
    if (!fine) return;
    let down = false, sx = 0, sl = 0, moved = false;
    rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft; });
    addEventListener('pointerup', () => { if (down) { down = false; rail.classList.remove('is-dragging'); } });
    rail.addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (Math.abs(dx) > 5) { moved = true; rail.classList.add('is-dragging'); }
      rail.scrollLeft = sl - dx;
    });
    rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  });
  $$('[data-rail-prev],[data-rail-next]').forEach(btn => btn.addEventListener('click', () => {
    const rail = $(btn.dataset.railPrev || btn.dataset.railNext);
    if (!rail) return;
    const step = rail.clientWidth * .7 * (btn.hasAttribute('data-rail-prev') ? -1 : 1);
    rail.scrollBy({ left: step, behavior: reduce ? 'auto' : 'smooth' });
  }));

  /* ---------------- route cards (shared renderer) ---------------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  TR.esc = esc;
  TR.saved = (() => { try { return new Set(JSON.parse(localStorage.getItem('tr-saved') || '[]')); } catch (e) { return new Set(); } })();
  const persistSaved = () => { try { localStorage.setItem('tr-saved', JSON.stringify([...TR.saved])); } catch (e) {} };

  TR.spark = (pts) => {
    const w = 110, h = 40, pad = 3;
    const min = Math.min(...pts), max = Math.max(...pts);
    const xy = pts.map((v, i) => [pad + i * (w - pad * 2) / (pts.length - 1), h - pad - ((v - min) / ((max - min) || 1)) * (h - pad * 2)]);
    const d = xy.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const a = d + ` L${xy[xy.length - 1][0].toFixed(1)} ${h} L${xy[0][0].toFixed(1)} ${h} Z`;
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="a" d="${a}"/><path class="l" d="${d}"/></svg>`;
  };

  TR.routeCard = (r, rank) => {
    const saved = TR.saved.has(r.id);
    const hot = r.growth >= 40;
    return `<article class="card route-card" data-id="${esc(r.id)}" data-city="${esc(r.city)}">
      <div class="rc-top">
        <span class="rc-rank">#${rank} · ${esc(r.city)}</span>
        <span class="rc-heat${hot ? ' hot' : ''}">${hot ? '🔥' : '↗'} +${r.growth}% this wk</span>
      </div>
      <div class="rc-path">
        <span class="pin"></span><b>${esc(r.from)}</b>
        <span class="seg"></span><span class="muted" style="font-size:.82rem">${r.km} km · ${esc(r.slot)}</span>
        <span class="pin end"></span><b>${esc(r.to)}</b>
      </div>
      <div class="rc-meta">
        <span>💺 ${r.seats} seats/ride</span>
        ${r.women ? '<span class="w">🙋‍♀️ Women-only available</span>' : ''}
        ${(r.tags || []).map(t => `<span>#${esc(t)}</span>`).join('')}
      </div>
      <div class="rc-bottom">
        <div class="rc-fare"><small>Typical seat fare</small><b>${esc(r.fare)}</b></div>
        ${TR.spark(r.trend)}
      </div>
      <div class="rc-top">
        <span class="sample-note">sample data</span>
        <div class="rc-actions">
          <button type="button" class="save${saved ? ' is-saved' : ''}" aria-pressed="${saved}" aria-label="Save ${esc(r.from)} to ${esc(r.to)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.6l-1-1a5.5 5.5 0 00-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/></svg></button>
          <button type="button" class="share" aria-label="Share ${esc(r.from)} to ${esc(r.to)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 12v7a2 2 0 002 2h12a2 2 0 002-2v-7M16 6l-4-4-4 4M12 2v14"/></svg></button>
        </div>
      </div>
    </article>`;
  };

  document.addEventListener('click', (e) => {
    const card = e.target.closest && e.target.closest('.route-card');
    if (!card) return;
    const id = card.dataset.id;
    const data = (window.TR_TRENDING && window.TR_TRENDING.routes || []).find(r => r.id === id);
    if (e.target.closest('.save')) {
      const btn = e.target.closest('.save');
      const on = !TR.saved.has(id);
      on ? TR.saved.add(id) : TR.saved.delete(id);
      persistSaved();
      btn.classList.toggle('is-saved', on);
      btn.setAttribute('aria-pressed', on);
      TR.toast(on ? 'Saved to your routes 💚' : 'Removed from saved');
      document.dispatchEvent(new CustomEvent('tr:saved'));
    } else if (e.target.closest('.share') && data) {
      TR.share({ title: 'TrustRoute', text: `${data.from} → ${data.to} is trending on TrustRoute 🔥 Verified carpool, fixed fares, zero commission.`, url: new URL('trending.html', location.href).href });
    }
  });
})();
