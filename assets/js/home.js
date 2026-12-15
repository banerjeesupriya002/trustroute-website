/* ==========================================================================
   TrustRoute — homepage motion + interactions
   ========================================================================== */
(() => {
  const TR = window.TR || {};
  const reduce = TR.reduce;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

  /* ---------------- hero word rotator ---------------- */
  const rot = $('.rotator');
  if (rot) {
    const items = $$('span', rot);
    let i = 0;
    const fit = () => { rot.style.width = items[i].offsetWidth + 'px'; };
    items[0].classList.add('is-in');
    fit();
    addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    if (!reduce && items.length > 1) {
      setInterval(() => {
        if (document.hidden) return;
        const cur = items[i];
        cur.classList.remove('is-in'); cur.classList.add('is-out');
        setTimeout(() => cur.classList.remove('is-out'), 600);
        i = (i + 1) % items.length;
        items[i].classList.add('is-in');
        fit();
      }, 2300);
    }
  }

  /* ---------------- phone screen cycler ---------------- */
  const screens = $$('.phone-screen img');
  const dots = $$('.phone-dots i');
  if (screens.length) {
    let s = 0;
    const show = (n) => {
      screens.forEach((im, k) => im.classList.toggle('is-on', k === n));
      dots.forEach((d, k) => d.classList.toggle('is-on', k === n));
    };
    show(0);
    if (!reduce) setInterval(() => { if (!document.hidden) { s = (s + 1) % screens.length; show(s); } }, 2800);
  }

  /* ---------------- hero 3D tilt ---------------- */
  const hero = $('.hero');
  const phone = $('.phone');
  if (hero && phone && TR.fine && !reduce) {
    hero.addEventListener('pointermove', (e) => {
      const px = e.clientX / innerWidth - .5;
      const py = e.clientY / innerHeight - .5;
      phone.style.transform = `rotateY(${px * 18}deg) rotateX(${-py * 12}deg)`;
      $$('.orbit', hero).forEach((o, k) => {
        const f = (k + 1) * 6;
        o.style.translate = `${px * f}px ${py * f}px`;
      });
    });
    hero.addEventListener('pointerleave', () => { phone.style.transform = ''; });
  }

  /* ---------------- journey: car drives the route on scroll ---------------- */
  const journey = $('.journey');
  if (journey) {
    const svg = $('.journey-svg', journey);
    const track = $('.track', svg);
    const trail = $('.trail', svg);
    const car = $('.journey-car', journey);
    const steps = $$('.jstep', journey);
    let len = 0, stops = [], W = 0, H = 0, mobile = false, moveT;

    const build = () => {
      W = journey.clientWidth; H = journey.clientHeight;
      mobile = matchMedia('(max-width:900px)').matches;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      const jr = journey.getBoundingClientRect();
      // anchor points: one per step, aligned to each step's vertical middle
      const pts = steps.map(st => {
        const r = st.getBoundingClientRect();
        const y = r.top - jr.top + Math.min(r.height / 2, 90);
        return y;
      });
      const x0 = mobile ? 26 : W / 2;
      const amp = mobile ? 0 : Math.min(120, W * .09);
      let d = `M ${x0} 0`;
      let prevY = 0, prevX = x0;
      pts.forEach((y, k) => {
        const x = x0 + (mobile ? 0 : (k % 2 === 0 ? amp : -amp));
        const my = (prevY + y) / 2;
        d += ` C ${prevX} ${my}, ${x} ${my}, ${x} ${y}`;
        prevX = x; prevY = y;
      });
      const endEl = $('.journey-end', journey);
      const endY = endEl ? endEl.getBoundingClientRect().top - jr.top - 36 : H - 40;
      d += ` C ${prevX} ${(prevY + endY) / 2}, ${x0} ${(prevY + endY) / 2}, ${x0} ${endY}`;
      track.setAttribute('d', d);
      trail.setAttribute('d', d);
      len = trail.getTotalLength();
      trail.style.strokeDasharray = len;
      // where along the path each step's anchor sits
      stops = pts.map(y => {
        let lo = 0, hi = len;
        for (let n = 0; n < 24; n++) { const mid = (lo + hi) / 2; trail.getPointAtLength(mid).y < y ? lo = mid : hi = mid; }
        return lo / len;
      });
      update();
    };

    let lastP = -1;
    const update = () => {
      if (!len) return;
      const r = journey.getBoundingClientRect();
      const focus = innerHeight * .55;
      let p = (focus - r.top) / r.height;
      p = Math.min(1, Math.max(0, p));
      if (reduce) p = 1;
      trail.style.strokeDashoffset = len * (1 - p);
      const at = Math.max(1, len * p);
      const pt = trail.getPointAtLength(at);
      const pt2 = trail.getPointAtLength(Math.max(0, at - 2));
      const ang = Math.atan2(pt.y - pt2.y, pt.x - pt2.x) * 180 / Math.PI; // 90 = straight down
      const tilt = Math.max(-22, Math.min(22, (90 - ang) * -.5));
      const cw = car.offsetWidth, ch = car.offsetHeight;
      car.style.transform = `translate(${pt.x - cw / 2}px, ${pt.y - ch / 2}px) rotate(${tilt}deg)`;
      steps.forEach((st, k) => st.classList.toggle('is-lit', p >= stops[k] - .02));
      journey.classList.toggle('is-complete', p > .97);
      if (Math.abs(p - lastP) > .0005 && !reduce) {
        car.classList.add('is-moving');
        clearTimeout(moveT);
        moveT = setTimeout(() => car.classList.remove('is-moving'), 160);
      }
      lastP = p;
    };

    const ro = 'ResizeObserver' in window ? new ResizeObserver(() => build()) : null;
    if (ro) ro.observe(journey); else addEventListener('resize', build);
    addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
    build();
  }

  /* ---------------- savings calculator ---------------- */
  const spend = $('#calcSpend');
  if (spend) {
    const spendVal = $('#calcSpendValue');
    const monthly = $('#calcMonthly');
    const annual = $('#calcAnnual');
    const vibe = $('#calcVibe');
    const group = $('#calcGroup');
    let size = 3, curM = 0, curA = 0;
    const anim = (el, from, to) => {
      if (reduce || from === to) { el.textContent = inr(to); return; }
      const t0 = performance.now();
      const f = (now) => {
        const k = Math.min(1, (now - t0) / 550);
        el.textContent = inr(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    };
    const update = () => {
      const v = +spend.value;
      spendVal.textContent = inr(v);
      const pct = (v - spend.min) / (spend.max - spend.min) * 100;
      spend.style.setProperty('--p', pct + '%');
      const m = Math.max(0, v - v / size);
      anim(monthly, curM, m); anim(annual, curA, m * 12);
      curM = m; curA = m * 12;
      if (vibe) {
        const y = m * 12;
        vibe.textContent = y >= 80000 ? 'That’s a whole international trip, bestie ✈️'
          : y >= 40000 ? 'That’s a new phone upgrade, no EMI 📱'
          : y >= 20000 ? 'That’s a weekend getaway with the gang 🏖️'
          : 'That’s a lot of chai ☕';
      }
    };
    spend.addEventListener('input', update);
    group.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', group).forEach(x => { x.classList.remove('is-active'); x.setAttribute('aria-pressed', 'false'); });
      b.classList.add('is-active'); b.setAttribute('aria-pressed', 'true');
      size = +b.dataset.size; update();
    });
    update();
  }

  /* ---------------- vibe check quiz ---------------- */
  const quiz = $('#quiz');
  if (quiz) {
    const meta = [
      { label: 'Know your driver by name', note: 'Every profile shows a verified full name before you book.' },
      { label: 'Licence & vehicle checked', note: 'Car owners verify their Driving Licence and Vehicle RC.' },
      { label: 'Fixed fare, no haggling', note: 'A fare ladder sets the price per stop, in advance.' },
      { label: 'Live location shared', note: 'Riders and owners can share live location on every trip.' },
      { label: 'Instant driver ID in an emergency', note: 'Trip and driver details are always on record, instantly.' }
    ];
    const answers = [];
    const qs = $$('.quiz-q', quiz);
    const bars = $$('.quiz-bar i', quiz);
    const res = $('.quiz-res', quiz);
    const ring = $('.quiz-score .fl', quiz);
    const num = $('.quiz-score .lab b', quiz);
    const verdict = $('.quiz-verdict', quiz);
    const list = $('.quiz-list', quiz);
    const C = 408;
    const show = (i) => {
      qs.forEach(q => q.hidden = +q.dataset.q !== i);
      bars.forEach((b, k) => { b.classList.toggle('is-done', k < i); b.classList.toggle('is-active', k === i); });
    };
    const verdicts = [
      '🚩 Red-flag commute. Let’s fix that.',
      '🚩 Lots of red flags, honestly.',
      '😬 Kinda sus. Gaps to close.',
      '🫤 Mid. Could be way safer.',
      '👀 Almost there. One gap left.',
      '✨ Main-character commute. Respect.'
    ];
    let score = 0;
    const results = () => {
      qs.forEach(q => q.hidden = true);
      bars.forEach(b => { b.classList.add('is-done'); b.classList.remove('is-active'); });
      res.hidden = false;
      score = answers.filter(a => a === 'yes').length;
      verdict.textContent = verdicts[score];
      list.innerHTML = meta.map((m, k) => {
        const ok = answers[k] === 'yes';
        return `<li class="${ok ? 'ok' : 'gap'}"><span class="ic">${ok ? '✓' : '✕'}</span><span><b>${m.label}</b><small>${ok ? 'You already have this' : 'TrustRoute: ' + m.note}</small></span></li>`;
      }).join('');
      requestAnimationFrame(() => { ring.style.strokeDashoffset = C * (1 - score / 5); });
      if (reduce) num.textContent = score;
      else {
        const t0 = performance.now();
        const f = (now) => { const k = Math.min(1, (now - t0) / 900); num.textContent = Math.round(score * k); if (k < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }
      if (score === 5 && TR.confetti) {
        const r = quiz.getBoundingClientRect();
        setTimeout(() => TR.confetti(r.left + r.width / 2, r.top + 120), 600);
      }
    };
    quiz.addEventListener('click', (e) => {
      const c = e.target.closest('.quiz-choice');
      if (c) {
        const q = c.closest('.quiz-q');
        const i = +q.dataset.q;
        answers[i] = c.dataset.answer;
        i < meta.length - 1 ? show(i + 1) : results();
        const next = quiz.querySelector('.quiz-q:not([hidden]) .quiz-choice, .quiz-res:not([hidden]) .btn');
        if (next && e.detail === 0) next.focus();
        return;
      }
      if (e.target.closest('.quiz-retake')) {
        answers.length = 0; res.hidden = true; ring.style.strokeDashoffset = C; num.textContent = '0'; show(0);
      }
      if (e.target.closest('.quiz-share') && TR.share) {
        TR.share({ title: 'TrustRoute commute vibe check', text: `My commute scored ${score}/5 on the TrustRoute vibe check ${score === 5 ? '✨' : '👀'} Take yours:`, url: location.origin + location.pathname + '#vibe-check' });
      }
    });
    show(0);
  }

  /* ---------------- rewards milestone tracker ---------------- */
  const rw = $('#rwTrack');
  if (rw) {
    const slider = $('#rwSlider', rw), out = $('#rwRides', rw), unit = $('#rwUnit', rw), next = $('#rwNext', rw);
    const stops = $$('#rwStops li[data-at]', rw).filter((li) => !li.classList.contains('rw-more'));
    const marks = stops.map((li) => +li.dataset.at);
    const bagMarks = stops.filter((li) => li.dataset.bag).map((li) => +li.dataset.at);
    const ord = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 - 20) % 10] || ['th', 'st', 'nd', 'rd'][n % 100] || 'th');
    let prev = +slider.value, role = 'rider';
    const paint = (celebrate) => {
      const n = +slider.value;
      slider.style.setProperty('--p', (n / +slider.max) * 100 + '%');
      out.textContent = n === +slider.max ? n + '+' : n;
      const word = role === 'owner' ? 'trip' : 'ride';
      unit.textContent = n === 1 ? word + ' completed' : word + 's completed';
      const upcoming = marks.find((m) => m > n);
      stops.forEach((li, i) => {
        const on = n >= marks[i];
        li.classList.toggle('is-on', on);
        li.classList.toggle('is-next', marks[i] === upcoming);
        if (celebrate && on && prev < marks[i]) {
          li.classList.remove('is-pop'); void li.offsetWidth; li.classList.add('is-pop');
          const r = li.getBoundingClientRect();
          if (TR.confetti) TR.confetti(r.left + r.width / 2, r.top + r.height / 2, 70);
        }
      });
      const bags = bagMarks.filter((m) => n >= m).length;
      const coupons = marks.filter((m) => n >= m).length - bags;
      const nextLi = stops[marks.indexOf(upcoming)];
      const nextName = nextLi ? nextLi.querySelector('small').textContent.toLowerCase() : '';
      if (n === 0) next.innerHTML = 'Complete your <b>1st ' + word + '</b> to unlock a <b>₹7,000 goodie bag</b> 🎁';
      else if (upcoming) next.innerHTML = `${bags} goodie bag${bags !== 1 ? 's' : ''}${coupons ? ` + ${coupons} coupon${coupons > 1 ? 's' : ''}` : ''} unlocked, plus a scratch card on every ${word}. <b>${upcoming - n} more</b> to your ${ord(upcoming)}-${word} ${nextName}.`;
      else next.innerHTML = `All ${bags} goodie bags and ${coupons} coupons unlocked 👑 Bigger milestones are coming soon.`;
      prev = n;
    };
    $$('.rw-role button', rw).forEach((btn) => btn.addEventListener('click', () => {
      role = btn.dataset.role;
      $$('.rw-role button', rw).forEach((b) => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-selected', on); });
      stops.forEach((li) => { const sm = li.querySelector('small'); if (sm.dataset[role]) sm.textContent = sm.dataset[role]; });
      paint(false);
    }));
    slider.addEventListener('input', () => paint(true));
    paint(false);
    const share = $('.rw-share', rw);
    if (share && TR.share) share.addEventListener('click', () => TR.share({
      title: 'TrustRoute Rewards',
      text: 'TrustRoute gives car owners and riders a ₹7,000 goodie bag on their first ride, a scratch card on every ride, brand coupons and grand goodie bags at 10, 25, 50 and 100 rides 🎁 Let’s commute together:',
      url: location.origin + location.pathname + '#rewards'
    }));
  }

  /* ---------------- trending teaser ---------------- */
  const teaser = $('#trendingTeaser');
  if (teaser && window.TR_TRENDING && TR.routeCard) {
    const top = [...window.TR_TRENDING.routes].sort((a, b) => b.growth - a.growth).slice(0, 3);
    teaser.innerHTML = top.map((r, i) => TR.routeCard(r, i + 1)).join('');
  }
})();
