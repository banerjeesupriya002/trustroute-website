/* ==========================================================================
   TrustRoute — trending page
   Data lives in assets/js/trending-data.js
   ========================================================================== */
(() => {
  const D = window.TR_TRENDING;
  const TR = window.TR || {};
  if (!D) return;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = TR.esc || (s => String(s));
  const fareMin = (r) => parseInt(String(r.fare).replace(/[^\d–-]/g, '').split(/[–-]/)[0], 10) || 0;

  /* ---------- hero stats + updated ---------- */
  $('#tUpdated').textContent = D.updated;
  const byHeat = [...D.routes].sort((a, b) => b.growth - a.growth);
  const top = byHeat[0];
  $('#tStatRoutes').textContent = D.routes.length;
  $('#tStatCities').textContent = D.cities.length;
  $('#tStatTop').textContent = '+' + top.growth + '%';

  /* ---------- spotlight: #1 route with a motion route ---------- */
  const markSvg = (document.querySelector('.brand-icon .mark') || {}).outerHTML || '';
  const spot = $('#tSpot');
  spot.innerHTML = `
    <div class="t-spot-card">
      <div class="t-spot-top"><span class="sticker sticker--lime">🏆 #1 this week</span><span class="rc-heat hot">🔥 +${top.growth}%</span></div>
      <div class="t-spot-mapwrap">
      <svg class="t-spot-map" viewBox="0 0 400 220" aria-hidden="true">
        <path class="t-road" d="M30 180 C 110 180, 120 90, 200 100 S 300 40, 370 40"/>
        <path class="t-live" id="tSpotPath" d="M30 180 C 110 180, 120 90, 200 100 S 300 40, 370 40"/>
        <circle cx="30" cy="180" r="9" class="t-pin-a"/><circle cx="370" cy="40" r="9" class="t-pin-b"/>
      </svg>
      <div class="t-spot-car" aria-hidden="true"><div class="car-wrap">${markSvg}</div></div>
      </div>
      <div class="t-spot-route">
        <div><small>From</small><b>${esc(top.from)}</b></div>
        <span class="t-arrow">→</span>
        <div><small>To</small><b>${esc(top.to)}</b></div>
      </div>
      <div class="rc-meta"><span>📍 ${esc(top.city)}</span><span>${top.km} km</span><span>🕗 ${esc(top.slot)}</span>${top.women ? '<span class="w">🙋‍♀️ Women-only available</span>' : ''}</div>
      <div class="rc-bottom"><div class="rc-fare"><small>Typical seat fare</small><b>${esc(top.fare)}</b></div>${TR.spark ? TR.spark(top.trend).replace('class="spark"', 'class="spark is-on"') : ''}</div>
    </div>`;

  // car drives the spotlight path forever (motion graphic)
  const path = $('#tSpotPath');
  const car = $('.t-spot-car', spot);
  const map = $('.t-spot-mapwrap', spot);
  if (path && car && map && path.getTotalLength) {
    const L = path.getTotalLength();
    let t0 = null;
    const loop = (now) => {
      if (t0 === null) t0 = now;
      const k = TR.reduce ? 1 : ((now - t0) % 4200) / 4200;
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const pt = path.getPointAtLength(L * e);
      const pt2 = path.getPointAtLength(Math.max(0, L * e - 3));
      const ang = Math.atan2(pt.y - pt2.y, pt.x - pt2.x) * 180 / Math.PI;
      const sx = map.clientWidth / 400, sy = map.clientHeight / 220;
      car.style.transform = `translate(${pt.x * sx - car.offsetWidth / 2}px, ${pt.y * sy - car.offsetHeight + 8}px) rotate(${Math.max(-25, Math.min(25, ang))}deg)`;
      path.style.strokeDashoffset = (L * (1 - e)).toFixed(1);
      path.style.strokeDasharray = L.toFixed(1);
      if (!TR.reduce) requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------- ticker ---------- */
  const tick = byHeat.slice(0, 8).map(r => `<span>🔥 ${esc(r.from)} → ${esc(r.to)} <em>+${r.growth}%</em></span>`).join('');
  $('#tTicker').innerHTML = tick + tick;

  /* ---------- route filters + grid ---------- */
  let city = 'all', sort = 'hot';
  const filters = $('#tFilters');
  filters.innerHTML = [
    `<button type="button" class="chip is-active" data-city="all">All cities</button>`,
    ...D.cities.map(c => `<button type="button" class="chip" data-city="${esc(c)}">${esc(c)}</button>`),
    `<button type="button" class="chip" data-city="women">🙋‍♀️ Women-only</button>`,
    `<button type="button" class="chip" data-city="saved">♥ Saved <span class="t-count" id="tSavedCount"></span></button>`
  ].join('');
  const grid = $('#tRoutes');
  const empty = $('#tEmpty');
  const render = () => {
    let list = D.routes.filter(r =>
      city === 'all' ? true : city === 'women' ? r.women : city === 'saved' ? TR.saved.has(r.id) : r.city === city);
    list.sort(sort === 'hot' ? (a, b) => b.growth - a.growth : sort === 'short' ? (a, b) => a.km - b.km : (a, b) => fareMin(a) - fareMin(b));
    grid.innerHTML = list.map(r => TR.routeCard(r, byHeat.indexOf(r) + 1)).join('');
    empty.hidden = list.length > 0;
    // replay entrance + sparkline
    grid.classList.remove('is-visible', 'stagger');
    void grid.offsetWidth;
    grid.classList.add('stagger');
    requestAnimationFrame(() => grid.classList.add('is-visible'));
    const n = TR.saved.size;
    $('#tSavedCount').textContent = n ? n : '';
  };
  filters.addEventListener('click', (e) => {
    const b = e.target.closest('[data-city]'); if (!b) return;
    $$('[data-city]', filters).forEach(x => { x.classList.toggle('is-active', x === b); x.setAttribute('aria-pressed', x === b); });
    city = b.dataset.city; render();
  });
  $('#tSort').addEventListener('change', (e) => { sort = e.target.value; render(); });
  document.addEventListener('tr:saved', () => { if (city === 'saved') render(); else { const n = TR.saved.size; $('#tSavedCount').textContent = n ? n : ''; } });
  render();

  /* ---------- features ---------- */
  $('#tFeats').innerHTML = D.features.map((f, i) => `
    <article class="card t-feat tone-${esc(f.tone)}">
      <div class="t-feat-top"><span class="t-emoji">${f.emoji}</span><span class="t-rank">#${i + 1}</span></div>
      <h3>${esc(f.name)}</h3>
      <p>${esc(f.blurb)}</p>
      <span class="t-heat" aria-label="Heat ${f.heat} of 3">${'🔥'.repeat(f.heat)}<span class="t-heat-off">${'🔥'.repeat(3 - f.heat)}</span></span>
    </article>`).join('');

  /* ---------- picks ---------- */
  const picks = $('#tPicks');
  const renderPicks = (who) => {
    picks.innerHTML = D.picks.filter(p => who === 'all' || p.for === who || p.for === 'Both').map(p => `
      <article class="card t-pick">
        ${p.pick ? '<span class="sticker sticker--pink t-pick-badge">⭐ Pick of the week</span>' : ''}
        <div class="t-pick-art"><span>${p.emoji}</span></div>
        <div class="t-pick-meta"><span>${esc(p.cat)}</span><span>For ${p.for === 'Both' ? 'everyone' : esc(p.for.toLowerCase()) + 's'}</span></div>
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.why)}</p>
        <div class="t-pick-band">${esc(p.band)}</div>
      </article>`).join('');
  };
  $('#tPickFilters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-for]'); if (!b) return;
    $$('[data-for]', e.currentTarget).forEach(x => x.classList.toggle('is-active', x === b));
    renderPicks(b.dataset.for);
  });
  renderPicks('all');

  /* ---------- city heat bars ---------- */
  const max = Math.max(...D.cityHeat.map(c => c.v));
  $('#tBars').innerHTML = D.cityHeat.map((c, i) => `
    <button type="button" class="t-bar" data-goto="${esc(c.city)}" style="--w:${(c.v / max * 100).toFixed(1)}%;--d:${i * 90}ms">
      <span class="t-bar-k">${i === 0 ? '👑 ' : ''}${esc(c.city)}</span>
      <span class="t-bar-track"><span class="t-bar-fill"></span></span>
      <span class="t-bar-v">${c.v}</span>
    </button>`).join('');
  $('#tBars').addEventListener('click', (e) => {
    const b = e.target.closest('[data-goto]'); if (!b) return;
    const chip = $(`[data-city="${CSS.escape(b.dataset.goto)}"]`, filters);
    if (chip) chip.click();
    $('#routes').scrollIntoView({ behavior: TR.reduce ? 'auto' : 'smooth' });
  });

  /* ---------- polls ---------- */
  const replies = ['Valid. Respect. 🫡', 'Bold. We like it. 😎', 'Honestly? Iconic. ✨'];
  let votes = {};
  try { votes = JSON.parse(localStorage.getItem('tr-polls') || '{}'); } catch (e) {}
  const polls = $('#tPolls');
  const renderPolls = () => {
    polls.innerHTML = D.polls.map((p, i) => `
      <article class="card t-poll" data-poll="${i}">
        <span class="t-poll-n">Hot take #${i + 1}</span>
        <h3>${esc(p.q)}</h3>
        <div class="t-poll-opts">
          ${p.opts.map((o, j) => `<button type="button" class="t-opt${votes[i] === j ? ' is-picked' : ''}" data-opt="${j}" aria-pressed="${votes[i] === j}"><span class="e">${o[0]}</span>${esc(o[1])}</button>`).join('')}
        </div>
        <p class="t-poll-reply" aria-live="polite">${votes[i] !== undefined ? replies[votes[i] % replies.length] : ''}</p>
      </article>`).join('');
  };
  polls.addEventListener('click', (e) => {
    const b = e.target.closest('.t-opt'); if (!b) return;
    const i = +b.closest('[data-poll]').dataset.poll, j = +b.dataset.opt;
    votes[i] = j;
    try { localStorage.setItem('tr-polls', JSON.stringify(votes)); } catch (err) {}
    renderPolls();
    polls.classList.add('is-visible');
    if (Object.keys(votes).length === D.polls.length && TR.confetti) {
      const r = b.getBoundingClientRect();
      TR.confetti(r.left + r.width / 2, r.top, 70);
    }
  });
  renderPolls();

  /* ---------- sticky tab scroll-spy ---------- */
  const tabs = $$('.t-tabs a');
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        tabs.forEach(t => {
          const on = t.getAttribute('href') === '#' + en.target.id;
          t.classList.toggle('is-active', on);
          if (on && t.scrollIntoView && innerWidth < 700) t.parentElement.scrollTo({ left: t.offsetLeft - 16, behavior: 'smooth' });
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['routes', 'features', 'picks', 'cities', 'polls'].forEach(id => { const el = document.getElementById(id); if (el) spy.observe(el); });
  }
})();
