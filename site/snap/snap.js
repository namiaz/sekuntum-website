/* Sekuntum Snap landing page — interactions (no dependencies) */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const wait = ms => new Promise(r => setTimeout(r, reduced ? Math.min(ms, 60) : ms));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const img = name => `img/${name}.webp`;

  /* ------------------------------------------------------------------
     Config: CTA destinations and prices
  ------------------------------------------------------------------ */
  const cfg = Object.assign({ createEventUrl: '', whatsapp: '60195981909', prices: {} }, window.SNAP_CONFIG || {});
  const wa = text => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`;
  $$('[data-cta="create"]').forEach(a => {
    a.href = cfg.createEventUrl || wa("Hi Sekuntum, I'd like to create a Sekuntum Snap event.");
    if (!cfg.createEventUrl) { a.target = '_blank'; a.rel = 'noopener'; }
  });
  $$('[data-cta="print"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
  const p = cfg.prices || {};
  if (p.digital) {
    const el = $('[data-price="digital"]'); el.textContent = p.digital; el.classList.remove('soon');
    const note = $('[data-price-note]'); if (note) note.textContent = p.digitalNote || '';
  }
  if (p.print) { const el = $('[data-price="print"]'); el.textContent = p.print; el.classList.remove('soon'); }
  const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------
     Nav: scrolled state, mobile menu, active link
  ------------------------------------------------------------------ */
  const nav = $('[data-nav]');
  const menuBtn = $('[data-menu]');
  const setMenu = open => {
    nav.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('[data-mpanel] a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 901px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  const links = $$('.nav__links a[href^="#"]:not(.btn)');
  const linked = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  linked.forEach(s => navObs.observe(s));

  /* ------------------------------------------------------------------
     Reveal on scroll + pause off-screen loops
  ------------------------------------------------------------------ */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: .05 });
  $$('[data-reveal],[data-reveal-plain],[data-masonry]').forEach(el => revealObs.observe(el));
  $$('.how .step').forEach(el => revealObs.observe(el));

  const loopObs = new IntersectionObserver(entries => {
    entries.forEach(en => en.target.classList.toggle('is-off', !en.isIntersecting));
  }, { rootMargin: '120px 0px' });
  $$('.hero, .filmstrip, .how, .final, .demo').forEach(el => loopObs.observe(el));

  /* ------------------------------------------------------------------
     Parallax: pointer (desktop only) + gentle scroll drift
  ------------------------------------------------------------------ */
  const parGroups = $$('[data-stage], .final__bits').map(root => ({ root, items: $$('.par', root).map(el => ({ el, d: +el.dataset.depth || 10 })) }));
  let mx = 0, my = 0, tx = 0, ty = 0, rafPar = 0;
  const parTick = () => {
    tx += (mx - tx) * .08; ty += (my - ty) * .08;
    parGroups.forEach(({ root, items }) => {
      const r = root.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const sy = innerWidth > 700 ? (r.top + r.height / 2 - innerHeight / 2) / innerHeight : 0;
      items.forEach(({ el, d }) => {
        el.style.transform = `translate3d(${(tx * d).toFixed(2)}px, ${(ty * d + sy * d * 2.2).toFixed(2)}px, 0)`;
      });
    });
    rafPar = (Math.abs(mx - tx) > .001 || Math.abs(my - ty) > .001) ? requestAnimationFrame(parTick) : 0;
  };
  const kick = () => { if (!rafPar) rafPar = requestAnimationFrame(parTick); };
  if (!reduced) {
    if (finePointer) addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; kick(); }, { passive: true });
    addEventListener('scroll', kick, { passive: true });
    kick();
  }

  /* nav background */
  const onScrollNav = () => nav.classList.toggle('scrolled', scrollY > 12);
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();

  /* ------------------------------------------------------------------
     Sample content
  ------------------------------------------------------------------ */
  const SCENES = ['wed-red-sq', 'jersey-sq', 'ladies-sq', 'friends-sq', 'family-sq', 'cosplay-sq', 'wed-brown-sq', 'posing-sq', 'glam-sq', 'saree-sq', 'wed-nikah-sq'];
  const CAPTIONS = ['♡', 'so cute!', 'lol', 'iconic', 'look at us', 'aww', 'yay!', 'besties', 'the best night', 'forever ♡'];
  const stamp = () => "'26 12 12";
  const timeNow = (offsetMin = 0) => {
    const d = new Date(2026, 11, 12, 20, 30 + offsetMin);
    let h = d.getHours() % 12 || 12; const m = String(d.getMinutes()).padStart(2, '0');
    return `${h}:${m} pm`;
  };
  const polaHTML = (src, cap, extra = '') => `<div class="pola__img"><img src="${src}" alt="" width="640" height="640" decoding="async"><span class="emul"></span>${extra}</div><figcaption>${cap}</figcaption>`;
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ------------------------------------------------------------------
     03 · Camera demo
  ------------------------------------------------------------------ */
  (() => {
    const join = $('[data-join]'); if (!join) return;
    const cam = $('[data-cam]'), view = $('[data-view]'), scene = $('[data-scene]');
    const shutter = $('[data-shutter]'), swap = $('[data-swap]'), flash = $('[data-flash]'), shut = $('[data-shut]');
    const leftEl = $('[data-left]'), roll = $('[data-roll]'), last = $('[data-last]'), done = $('[data-done]'), hint = $('[data-hint]');
    const tray = $('[data-tray]'), trayEmpty = $('[data-tray-empty]'), rollCount = $('[data-roll-count]'), pageFlash = $('[data-page-flash]');
    const TOTAL = 10;
    let left = TOTAL, sceneIx = 0, guest = 'guest', busy = false;
    const hints = ['tap the shutter ✿', 'nice one!', 'make it count…', 'ooh, lovely', 'halfway there', 'keep going!', 'so good', 'almost out of film', 'last few!', 'final shot…'];

    roll.innerHTML = '<i></i>'.repeat(TOTAL);
    const frames = $$('i', roll);
    // preload scenes lazily once the demo is near
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { SCENES.forEach(s => { const i = new Image(); i.src = img(s); }); o.disconnect(); } }, { rootMargin: '600px' }).observe(join);

    const setScene = ix => {
      sceneIx = (ix + SCENES.length) % SCENES.length;
      scene.style.opacity = .2;
      setTimeout(() => { scene.src = img(SCENES[sceneIx]); scene.style.opacity = 1; }, reduced ? 0 : 160);
    };

    join.addEventListener('submit', e => {
      e.preventDefault();
      const v = $('#guest-name').value.trim();
      guest = v ? v.slice(0, 20) : 'guest';
      $('[data-guest]').textContent = guest;
      join.hidden = true; cam.hidden = false;
      shutter.focus({ preventScroll: true });
    });

    swap.addEventListener('click', () => { swap.classList.toggle('spin'); setScene(sceneIx + 1); });

    const render = () => {
      leftEl.textContent = String(left).padStart(2, '0');
      frames.forEach((f, i) => f.classList.toggle('used', i >= left));
      rollCount.textContent = TOTAL - left;
    };
    render();

    shutter.addEventListener('click', async () => {
      if (busy || left <= 0) return;
      busy = true; shutter.disabled = true;
      shutter.classList.add('press'); setTimeout(() => shutter.classList.remove('press'), 160);
      const shotSrc = img(SCENES[sceneIx]);
      const shotNo = TOTAL - left + 1;
      if (!reduced) {
        shut.classList.remove('go'); void shut.offsetWidth; shut.classList.add('go');
        flash.classList.remove('go'); void flash.offsetWidth; flash.classList.add('go');
        const r = view.getBoundingClientRect();
        pageFlash.style.setProperty('--fx', `${r.left + r.width / 2}px`); pageFlash.style.setProperty('--fy', `${r.top + r.height / 2}px`);
        pageFlash.classList.remove('go'); void pageFlash.offsetWidth; pageFlash.classList.add('go');
        if (navigator.vibrate) try { navigator.vibrate(12); } catch (_) {}
      }
      left--; render();
      hint.textContent = hints[Math.min(TOTAL - left, hints.length - 1)];
      last.innerHTML = `<img src="${shotSrc}" alt="">`;

      // the photo lands in the tray, undeveloped, then develops
      trayEmpty.hidden = true;
      const fig = document.createElement('figure');
      fig.className = 'pola developing';
      fig.style.setProperty('--r', `${(Math.random() * 8 - 4).toFixed(1)}deg`);
      fig.innerHTML = polaHTML(shotSrc, `${esc(CAPTIONS[(shotNo - 1) % CAPTIONS.length])}<small>by ${esc(guest)} · ${timeNow(shotNo * 3)}</small>`, `<span class="stamp">${stamp()}</span>`);
      $('img', fig).alt = `Demo photo ${shotNo} of ${TOTAL}, taken by ${guest}`;
      tray.appendChild(fig);
      tray.scrollTo({ left: tray.scrollWidth, behavior: reduced ? 'auto' : 'smooth' });

      await wait(650);
      setScene(sceneIx + 1);
      await wait(250);
      busy = false;
      if (left > 0) { shutter.disabled = false; }
      else { await wait(700); done.hidden = false; $('[data-reload]').focus({ preventScroll: true }); }
    });

    $('[data-reload]').addEventListener('click', () => {
      left = TOTAL; render(); done.hidden = true; shutter.disabled = false;
      hint.textContent = hints[0]; last.innerHTML = '';
      $$('.pola', tray).forEach(n => n.remove()); trayEmpty.hidden = false;
      shutter.focus({ preventScroll: true });
    });
  })();

  /* ------------------------------------------------------------------
     04 · Instant film develops as you scroll
  ------------------------------------------------------------------ */
  (() => {
    const sec = $('[data-film]'); if (!sec) return;
    const scroller = $('.film__scroll', sec);
    const imgEl = $('[data-film-img]'), emul = $('[data-film-emul]'), stampEl = $('[data-film-stamp]');
    const pola = $('[data-film-pola]'), write = $('[data-film-write]');
    const items = $$('[data-film-list] li', sec), bars = $$('.film__progress i', sec);
    if (reduced) { sec.classList.add('static', 'collage'); return; }

    let ticking = false, lastStep = -1;
    const update = () => {
      ticking = false;
      const r = scroller.getBoundingClientRect();
      const total = r.height - innerHeight;
      const t = clamp(-r.top / total);
      // 0–.12 blank · .12–.55 develop · .55–.72 annotation · .72–1 joins collage
      const dev = clamp((t - .12) / .43);
      const e = dev < .5 ? 2 * dev * dev : 1 - Math.pow(-2 * dev + 2, 2) / 2;
      emul.style.opacity = (1 - e).toFixed(3);
      imgEl.style.filter = `brightness(${(.55 + .45 * e).toFixed(3)}) sepia(${(.8 - .72 * e).toFixed(3)}) saturate(${(.15 + .89 * e).toFixed(3)}) contrast(${(.7 + .32 * e).toFixed(3)}) blur(${(3 * (1 - e)).toFixed(2)}px)`;
      stampEl.style.opacity = e.toFixed(2);
      const w = clamp((t - .55) / .17);
      write.style.setProperty('--w', `${(w * 100).toFixed(1)}%`);
      const c = clamp((t - .72) / .2);
      pola.style.setProperty('--s', (1 - .24 * c).toFixed(3));
      sec.classList.toggle('collage', t > .74);
      const step = t < .12 ? 0 : t < .4 ? 1 : t < .72 ? 2 : 3;
      if (step !== lastStep) { items.forEach((li, i) => li.classList.toggle('on', i === step)); lastStep = step; }
      bars.forEach((b, i) => b.style.setProperty('--f', clamp((t - i * .25) / .25).toFixed(3)));
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    addEventListener('scroll', req, { passive: true });
    addEventListener('resize', req);
    update();
  })();

  /* ------------------------------------------------------------------
     05 · Wishes envelope
  ------------------------------------------------------------------ */
  (() => {
    const stage = $('[data-wish-stage]'); if (!stage) return;
    const env = $('[data-envelope]'), btn = $('[data-wish-btn]'), body = $('[data-letter-body]');
    const photo = $('[data-wish-img]'), cap = $('[data-wish-cap]'), dotsWrap = $('[data-wish-dots]');
    const WISHES = [
      { lines: ['Dear Sarah &amp; Adam,', 'May your life together be filled with laughter, little adventures and countless beautiful memories.', 'Here’s to forever!', 'With love,<br>Your friends ♡'], photo: 'friends-sq', cap: 'from the friends’ table' },
      { lines: ['Sarah &amp; Adam,', 'Semoga berbahagia hingga ke Jannah. Thank you for the best dance floor of the year!', 'Mak Long is still talking about the cake.', 'Peluk cium,<br>Kak Long &amp; family'], photo: 'family-sq', cap: 'the whole family came' },
      { lines: ['To the happiest couple,', 'May every Monday feel like today. We’re so happy for you both, and we promise to stop talking about work for one night.', 'Congratulations!', 'Cheers,<br>The office gang'], photo: 'jersey-sq', cap: 'table 7, obviously' },
      { lines: ['My dears,', 'Adam, take care of her the way you took care of the guest list. Sarah, keep him laughing.', 'Be patient, be kind, and always share dessert.', 'All my love,<br>Opah ♡'], photo: 'saree-sq', cap: 'Opah’s favourite photo' }
    ];
    let ix = 0, open = false, busy = false;

    dotsWrap.innerHTML = WISHES.map((_, i) => `<button type="button" aria-label="Wish ${i + 1} of ${WISHES.length}" aria-current="${i === 0}"></button>`).join('');
    const dots = $$('button', dotsWrap);
    const fill = i => {
      const w = WISHES[i];
      body.innerHTML = w.lines.map((l, k) => `<p${k === w.lines.length - 1 ? ' class="sig"' : ''}>${l}</p>`).join('');
      photo.src = img(w.photo); cap.textContent = w.cap;
      $('[data-wish-photo]').style.setProperty('--r', `${i % 2 ? -6 : 7}deg`);
      dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
    };
    const doOpen = async () => {
      busy = true;
      stage.classList.add('open'); await wait(520);
      stage.classList.add('rise'); await wait(620);
      stage.classList.add('out');
      open = true; busy = false;
      env.setAttribute('aria-expanded', 'true');
      env.setAttribute('aria-label', 'Close the envelope');
      btn.textContent = 'Read another wish';
    };
    const doClose = async () => {
      busy = true;
      stage.classList.remove('out'); await wait(650);
      stage.classList.remove('rise'); await wait(450);
      stage.classList.remove('open'); await wait(450);
      open = false; busy = false;
      env.setAttribute('aria-expanded', 'false');
      env.setAttribute('aria-label', 'Open the envelope to read a sample wish');
    };
    const goTo = async i => {
      if (busy) return;
      if (open) await doClose();
      ix = (i + WISHES.length) % WISHES.length; fill(ix);
      await doOpen();
    };
    env.setAttribute('aria-expanded', 'false');
    fill(0);
    env.addEventListener('click', () => { if (busy) return; open ? doClose().then(() => (btn.textContent = 'Open the envelope')) : doOpen(); });
    btn.addEventListener('click', () => { if (busy) return; open ? goTo(ix + 1) : doOpen(); });
    dots.forEach((d, i) => d.addEventListener('click', () => { if (i !== ix || !open) goTo(i); }));
  })();

  /* ------------------------------------------------------------------
     06 · Live wall simulation
  ------------------------------------------------------------------ */
  (() => {
    const wall = $('[data-wall]'); if (!wall) return;
    const spot = $('[data-spot]'), grid = $('[data-grid]'), ticker = $('[data-ticker]'), wishBox = $('[data-wall-wish]');
    const pc = $('[data-pc]'), wc = $('[data-wc]'), play = $('[data-wall-play]'), fs = $('[data-wall-fs]');
    const GUESTS = ['Aina', 'Hafiz', 'Wei Ling', 'Priya', 'Pak Long', 'Nurul', 'Danial', 'Aunty Devi', 'Sofea', 'Kak Long', 'Arif', 'Mei', 'Izzat', 'Farah'];
    const PHOTOS = ['ladies-sq', 'posing-sq', 'wed-red-sq', 'wed-nikah-sq', 'jersey-sq', 'saree-sq', 'friends-sq', 'family-sq', 'glam-sq', 'cosplay-sq', 'wed-brown-sq'];
    const WALL_WISHES = [
      ['Semoga bahagia hingga ke Jannah ♡', 'Kak Long'],
      ['Best wedding food ever. Congrats you two!', 'Danial'],
      ['May your home always be full of laughter.', 'Aunty Devi'],
      ['Finally!! So happy for you both ✿', 'Mei'],
      ['Thank you for letting us share your day.', 'The Lims']
    ];
    let running = false, visible = false, timer = 0, n = 0, photos = 126, wishes = 38, minute = 42;

    const say = html => { ticker.innerHTML = `<span>${html}</span>`; };
    const nextPhoto = () => {
      const g = GUESTS[n % GUESTS.length], src = img(PHOTOS[(n - 1) % PHOTOS.length]);
      minute = (minute + 1 + (n % 3)) % 60;
      const cap = `by ${g} · 9:${String(minute).padStart(2, '0')} pm`;
      // current spotlight shifts into the grid
      const old = $('.pola', spot);
      if (old) {
        const small = document.createElement('figure');
        small.className = 'pola shift';
        small.innerHTML = polaHTML($('img', old).src, `by ${$('figcaption', old).textContent.replace(/^by\s+/, '').split(' · ')[0]}`);
        grid.prepend(small);
        old.classList.add('spot-out');
        setTimeout(() => old.remove(), reduced ? 0 : 800);
        const extra = $$('.pola', grid).slice(6);
        extra.forEach(el => { el.classList.add('leave'); setTimeout(() => el.remove(), reduced ? 0 : 600); });
      }
      const fig = document.createElement('figure');
      fig.className = 'pola arrive developing';
      fig.innerHTML = polaHTML(src, cap, `<span class="stamp">'26 12 12</span>`);
      spot.appendChild(fig);
      photos++; pc.textContent = photos;
      say(`✿ <b>${g}</b> just added a photo`);
    };
    const nextWish = () => {
      const [text, from] = WALL_WISHES[(n >> 2) % WALL_WISHES.length];
      wishBox.innerHTML = `<div class="wish-card show"><div class="wish-card__env"></div><div class="wish-card__paper"><p>“${text}”</p><small>A wish from ${from}</small></div></div>`;
      if (reduced) $('.wish-card', wishBox).style.opacity = 1;
      setTimeout(() => { wishBox.innerHTML = ''; }, 6400);
      wishes++; wc.textContent = wishes;
      say(`♡ <b>${from}</b> left a wish for the couple`);
    };
    const step = () => {
      n++;
      (n % 4 === 0) ? nextWish() : nextPhoto();
      timer = setTimeout(step, n % 4 === 0 ? 6800 : 2600);
    };
    const setUI = () => {
      play.setAttribute('aria-pressed', running);
      $('span', play).textContent = running ? 'Pause the live wall' : (n ? 'Resume the live wall' : 'See the live wall in action');
      $('use', play).setAttribute('href', running ? '#i-pause' : '#i-play');
      wall.classList.toggle('running', running && visible);
    };
    const start = () => { clearTimeout(timer); if (running && visible) { if (!n) step(); else timer = setTimeout(step, 900); } setUI(); };
    const stop = () => { clearTimeout(timer); setUI(); };
    play.addEventListener('click', () => { running = !running; running ? start() : stop(); });
    new IntersectionObserver(en => { visible = en[0].isIntersecting; visible ? start() : stop(); }, { threshold: .25 }).observe(wall);

    // full screen: great for showing the wall on a big TV
    const canFs = wall.requestFullscreen || wall.webkitRequestFullscreen;
    if (!canFs) fs.hidden = true;
    fs.addEventListener('click', () => {
      (wall.requestFullscreen || wall.webkitRequestFullscreen).call(wall);
      if (!running) { running = true; visible = true; start(); }
    });
  })();
})();
