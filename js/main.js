/* ==========================================================================
   NIHALA KP — Creative Web Developer Portfolio
   Clean Vanilla JavaScript (Zero dependencies)
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     CUSTOMIZE: Update your personal details here
     ------------------------------------------------------------------------ */
  const SITE_CONFIG = {
    name: 'NIHALA KP',
    email: 'hello@nihalakp.example',
    themeKey: 'portfolio-theme',
  };

  /* ------------------------------------------------------------------------
     DOM Helpers & Toast
     ------------------------------------------------------------------------ */
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  let toastTimer = null;
  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, 2600);
  }

  /* ------------------------------------------------------------------------
     Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = $('#current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     Dark / Light Theme Toggle (localStorage)
     ------------------------------------------------------------------------ */
  const themeToggle = $('#theme-toggle');
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    try {
      localStorage.setItem(SITE_CONFIG.themeKey, theme);
    } catch (e) {
      // Ignore storage errors in restricted browsing contexts
    }
  }

  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(next === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
    });
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Menu
     ------------------------------------------------------------------------ */
  const menuBtn = $('#mobile-menu-btn');
  const mobileNav = $('#mobile-nav');

  function setMenuOpen(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.hidden = !open;
  }

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
      const isOpen = menuBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    $$('.mobile-nav-link', mobileNav).forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 680) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Active Navigation Link Highlighting
     ------------------------------------------------------------------------ */
  const navLinks = $$('.nav-link');
  const sections = $$('main section[id]');

  if ('IntersectionObserver' in window && sections.length && navLinks.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );
    sections.forEach((sec) => navObserver.observe(sec));
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Animations (respecting prefers-reduced-motion)
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     Project Category Filters
     ------------------------------------------------------------------------ */
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', String(isActive));
      });

      projectCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.hidden = !match;
        if (match) {
          card.classList.add('is-visible');
        }
      });
    });
  });

  /* Prefill Contact Subject when clicking "Inquire" on a project */
  $$('[data-inquire]').forEach((link) => {
    link.addEventListener('click', () => {
      const subjectInput = $('#contact-subject');
      if (subjectInput) {
        subjectInput.value = `Inquiry about ${link.dataset.inquire}`;
      }
    });
  });

  /* ------------------------------------------------------------------------
     Copy Email Button
     ------------------------------------------------------------------------ */
  const copyEmailBtn = $('#copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = SITE_CONFIG.email;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const temp = document.createElement('textarea');
          temp.value = email;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          temp.remove();
        }
        showToast(`Copied ${email}`);
      } catch (e) {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     Contact Form Validation & mailto: Launch
     ------------------------------------------------------------------------ */
  const contactForm = $('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const fields = [
        { id: 'contact-name', errId: 'error-name', label: 'Please enter your name.' },
        { id: 'contact-email', errId: 'error-email', label: 'Please enter a valid email address.', email: true },
        { id: 'contact-subject', errId: 'error-subject', label: 'Please enter a subject.' },
        { id: 'contact-message', errId: 'error-message', label: 'Please write a short message.' },
      ];

      let valid = true;
      let firstInvalid = null;

      fields.forEach((f) => {
        const input = $(`#${f.id}`);
        const err = $(`#${f.errId}`);
        const value = input.value.trim();
        let fieldValid = value.length > 0;

        if (f.email && fieldValid) {
          fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
        }

        if (!fieldValid) {
          valid = false;
          input.setAttribute('aria-invalid', 'true');
          err.textContent = f.label;
          if (!firstInvalid) firstInvalid = input;
        } else {
          input.removeAttribute('aria-invalid');
          err.textContent = '';
        }
      });

      const status = $('#form-status');
      if (!valid) {
        if (status) status.textContent = '';
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = $('#contact-name').value.trim();
      const email = $('#contact-email').value.trim();
      const subject = $('#contact-subject').value.trim();
      const message = $('#contact-message').value.trim();

      const body = `Hi ${SITE_CONFIG.name},\n\n${message}\n\n—\n${name}\n${email}`;
      const mailto = `mailto:${encodeURIComponent(SITE_CONFIG.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      if (status) {
        status.textContent = 'Opening your email client with the message pre-filled...';
      }
      showToast('Launching email client');
      window.location.href = mailto;
    });
  }

  /* ------------------------------------------------------------------------
     Interactive Project Demos Modal (<dialog>)
     ------------------------------------------------------------------------ */
  const demoDialog = $('#demo-dialog');
  const demoTitle = $('#demo-dialog-title');
  const demoBody = $('#demo-dialog-body');
  const demoCloseBtn = $('#demo-close-btn');
  let activeCleanup = null;

  function closeDemo() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }
    if (demoDialog && demoDialog.open) {
      demoDialog.close();
    }
  }

  if (demoCloseBtn) {
    demoCloseBtn.addEventListener('click', closeDemo);
  }

  if (demoDialog) {
    demoDialog.addEventListener('click', (e) => {
      if (e.target === demoDialog) closeDemo();
    });
    demoDialog.addEventListener('close', () => {
      if (typeof activeCleanup === 'function') {
        activeCleanup();
        activeCleanup = null;
      }
    });
  }

  /* Demo 1: Nova Dashboard */
  function renderNovaDemo(container) {
    const datasets = {
      '7d': {
        revenue: '$12.4K',
        revDelta: '+11.2%',
        users: '3,420',
        userDelta: '+6.8%',
        conv: '4.41%',
        convDelta: '+0.9%',
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        bars: [42, 66, 54, 82, 74, 91, 68],
      },
      '30d': {
        revenue: '$48.2K',
        revDelta: '+18.4%',
        users: '12,840',
        userDelta: '+9.4%',
        conv: '4.82%',
        convDelta: '+2.1%',
        labels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7'],
        bars: [52, 60, 74, 68, 86, 80, 96],
      },
      '90d': {
        revenue: '$142.8K',
        revDelta: '+29.7%',
        users: '38,190',
        userDelta: '+22.5%',
        conv: '5.14%',
        convDelta: '+3.4%',
        labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7'],
        bars: [38, 52, 61, 70, 79, 88, 98],
      },
    };

    let range = '30d';

    function draw() {
      const d = datasets[range];
      container.innerHTML = `
        <div class="demo-toolbar">
          <p style="color:var(--text-muted);font-size:0.9rem;">Switch timeframe to inspect live demo metrics.</p>
          <div class="demo-seg" role="group" aria-label="Timeframe">
            ${['7d', '30d', '90d']
              .map(
                (r) =>
                  `<button type="button" data-range="${r}" class="${r === range ? 'active' : ''}">${r.toUpperCase()}</button>`
              )
              .join('')}
          </div>
        </div>
        <div class="demo-kpi-grid">
          <div class="demo-kpi"><div class="demo-kpi-label">Revenue</div><div class="demo-kpi-val">${d.revenue}</div><div class="demo-kpi-delta">${d.revDelta}</div></div>
          <div class="demo-kpi"><div class="demo-kpi-label">Active Users</div><div class="demo-kpi-val">${d.users}</div><div class="demo-kpi-delta">${d.userDelta}</div></div>
          <div class="demo-kpi"><div class="demo-kpi-label">Conversion</div><div class="demo-kpi-val">${d.conv}</div><div class="demo-kpi-delta">${d.convDelta}</div></div>
        </div>
        <div class="demo-chart-box">
          <div class="demo-bars">
            ${d.bars
              .map(
                (v, i) => `
              <div class="demo-bar-col">
                <div class="demo-bar" style="height:${v}%" title="${d.labels[i]}: ${v}%"></div>
                <span class="demo-bar-label">${d.labels[i]}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>
      `;

      $$('[data-range]', container).forEach((btn) => {
        btn.addEventListener('click', () => {
          range = btn.dataset.range;
          draw();
        });
      });
    }
    draw();
  }

  /* Demo 2: Pixel Studio */
  function renderPixelDemo(container) {
    const palettes = [
      { name: 'Aurora', bg: 'linear-gradient(135deg, #ec4899, #8b5cf6, #6366f1)', dot: '#a855f7' },
      { name: 'Oceanic', bg: 'linear-gradient(135deg, #0ea5e9, #2563eb, #4f46e5)', dot: '#0ea5e9' },
      { name: 'Sunset', bg: 'linear-gradient(135deg, #f97316, #ec4899, #8b5cf6)', dot: '#f97316' },
      { name: 'Emerald', bg: 'linear-gradient(135deg, #10b981, #06b6d4, #3b82f6)', dot: '#10b981' },
    ];
    let selected = 0;
    let headline = 'We craft bold digital visuals.';

    function draw() {
      const p = palettes[selected];
      container.innerHTML = `
        <div class="demo-toolbar">
          <div class="swatch-row" aria-label="Color palette presets">
            ${palettes
              .map(
                (pal, idx) =>
                  `<button type="button" class="swatch-btn ${idx === selected ? 'active' : ''}" data-pal="${idx}" style="background:${pal.dot}" aria-label="${pal.name} palette"></button>`
              )
              .join('')}
          </div>
          <span style="font-family:var(--font-mono);font-size:0.8rem;color:var(--text-muted);">Preset: ${p.name}</span>
        </div>
        <div class="pixel-stage" style="background:${p.bg}">
          <h3>${escapeHtml(headline)}</h3>
          <p>Explore brand direction, color balance, and expressive typography right inside the browser.</p>
        </div>
        <div class="form-field" style="margin-top:16px;">
          <label for="pixel-headline-input">Live Headline Text</label>
          <input id="pixel-headline-input" type="text" value="${escapeAttr(headline)}" maxlength="60">
        </div>
      `;

      $$('[data-pal]', container).forEach((btn) => {
        btn.addEventListener('click', () => {
          selected = Number(btn.dataset.pal);
          draw();
        });
      });

      const input = $('#pixel-headline-input', container);
      if (input) {
        input.addEventListener('input', () => {
          headline = input.value || 'We craft bold digital visuals.';
          const h3 = $('.pixel-stage h3', container);
          if (h3) h3.textContent = headline;
        });
      }
    }
    draw();
  }

  /* Demo 3: Weatherly */
  function renderWeatherlyDemo(container) {
    const cities = {
      Kochi: { tempC: 29, cond: 'Partly Cloudy', humidity: '72%', wind: '14 km/h', hours: [['Now', 29], ['12:00', 31], ['15:00', 30], ['18:00', 27]] },
      London: { tempC: 14, cond: 'Light Breeze', humidity: '68%', wind: '19 km/h', hours: [['Now', 14], ['12:00', 16], ['15:00', 15], ['18:00', 12]] },
      Tokyo: { tempC: 21, cond: 'Clear Skies', humidity: '54%', wind: '11 km/h', hours: [['Now', 21], ['12:00', 23], ['15:00', 22], ['18:00', 18]] },
      'New York': { tempC: 17, cond: 'Sunny', humidity: '49%', wind: '16 km/h', hours: [['Now', 17], ['12:00', 19], ['15:00', 20], ['18:00', 16]] },
    };
    let city = 'Kochi';
    let unit = 'C';
    const fmt = (c) => (unit === 'C' ? `${c}°C` : `${Math.round((c * 9) / 5 + 32)}°F`);

    function draw() {
      const d = cities[city];
      container.innerHTML = `
        <div class="demo-toolbar">
          <div class="demo-seg" role="group" aria-label="Select city">
            ${Object.keys(cities)
              .map(
                (c) => `<button type="button" data-city="${c}" class="${c === city ? 'active' : ''}">${c}</button>`
              )
              .join('')}
          </div>
          <div class="demo-seg" role="group" aria-label="Temperature unit">
            <button type="button" data-unit="C" class="${unit === 'C' ? 'active' : ''}">°C</button>
            <button type="button" data-unit="F" class="${unit === 'F' ? 'active' : ''}">°F</button>
          </div>
        </div>
        <div class="weather-card-demo">
          <div class="weather-main">
            <div>
              <h3 style="font-size:1.4rem;">${city}</h3>
              <p style="color:#7dd3fc;">${d.cond} · Demo Data</p>
              <p style="font-size:0.84rem;color:#bae6fd;margin-top:6px;">Humidity ${d.humidity} · Wind ${d.wind}</p>
            </div>
            <div class="weather-temp">${fmt(d.tempC)}</div>
          </div>
          <div class="weather-hourly">
            ${d.hours
              .map(
                ([time, t]) => `<div class="weather-hour"><div style="color:#94a3b8;font-size:0.78rem;">${time}</div><div style="font-weight:700;margin-top:4px;">${fmt(t)}</div></div>`
              )
              .join('')}
          </div>
        </div>
      `;

      $$('[data-city]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          city = btn.dataset.city;
          draw();
        })
      );
      $$('[data-unit]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          unit = btn.dataset.unit;
          draw();
        })
      );
    }
    draw();
  }

  /* Demo 4: TaskFlow */
  function renderTaskFlowDemo(container) {
    let tasks = [
      { id: 1, text: 'Audit mobile navigation spacing', done: true },
      { id: 2, text: 'Polish dark mode contrast ratios', done: false },
      { id: 3, text: 'Publish static build to GitHub Pages', done: false },
    ];
    let filter = 'all';
    let nextId = 4;

    function draw() {
      const doneCount = tasks.filter((t) => t.done).length;
      const visible = tasks.filter((t) =>
        filter === 'all' ? true : filter === 'done' ? t.done : !t.done
      );

      container.innerHTML = `
        <form class="task-input-row" id="task-add-form">
          <input type="text" id="task-new-input" placeholder="Add a new task..." aria-label="New task">
          <button type="submit" class="btn btn-primary btn-sm">Add</button>
        </form>
        <div class="demo-toolbar" style="margin-bottom:8px;">
          <span style="font-size:0.86rem;color:var(--text-muted);">${doneCount} of ${tasks.length} completed</span>
          <div class="demo-seg" role="group" aria-label="Filter tasks">
            ${['all', 'active', 'done']
              .map(
                (f) => `<button type="button" data-tf="${f}" class="${f === filter ? 'active' : ''}">${f[0].toUpperCase() + f.slice(1)}</button>`
              )
              .join('')}
          </div>
        </div>
        <ul class="task-list">
          ${
            visible.length
              ? visible
                  .map(
                    (t) => `
            <li class="task-item ${t.done ? 'done' : ''}">
              <label>
                <input type="checkbox" data-toggle="${t.id}" ${t.done ? 'checked' : ''}>
                <span>${escapeHtml(t.text)}</span>
              </label>
              <button type="button" class="task-del" data-del="${t.id}" aria-label="Delete task">&times;</button>
            </li>`
                  )
                  .join('')
              : '<li style="color:var(--text-subtle);font-size:0.9rem;text-align:center;padding:12px;">No tasks in this view.</li>'
          }
        </ul>
      `;

      $('#task-add-form', container).addEventListener('submit', (e) => {
        e.preventDefault();
        const input = $('#task-new-input', container);
        const text = input.value.trim();
        if (!text) return;
        tasks.unshift({ id: nextId++, text, done: false });
        draw();
      });

      $$('[data-toggle]', container).forEach((cb) =>
        cb.addEventListener('change', () => {
          const id = Number(cb.dataset.toggle);
          const item = tasks.find((t) => t.id === id);
          if (item) item.done = !item.done;
          draw();
        })
      );

      $$('[data-del]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.del);
          tasks = tasks.filter((t) => t.id !== id);
          draw();
        })
      );

      $$('[data-tf]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          filter = btn.dataset.tf;
          draw();
        })
      );
    }
    draw();
  }

  /* Demo 5: Echo Music */
  function renderEchoDemo(container) {
    const tracks = [
      { title: 'Midnight Drift', artist: 'Echo Sessions', dur: 192, freq: 220 },
      { title: 'Neon Horizon', artist: 'Synth Club', dur: 165, freq: 261.6 },
      { title: 'Calm Pulse', artist: 'Lo-Fi Lab', dur: 210, freq: 196 },
    ];
    let index = 0;
    let playing = false;
    let sec = 42;
    let timer = null;
    let audioCtx = null;

    const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    function playChime(freq) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = audioCtx || new AudioContextClass();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.04, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.55);
      } catch (e) {
        // Silent visual playback fallback
      }
    }

    function stopTimer() {
      clearInterval(timer);
      timer = null;
    }

    function draw() {
      const t = tracks[index];
      container.innerHTML = `
        <div class="echo-demo">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
            <div>
              <div style="font-family:var(--font-mono);font-size:0.72rem;color:#c4b5fd;letter-spacing:0.12em;">${playing ? 'PLAYING' : 'PAUSED'}</div>
              <h3 style="font-size:1.5rem;margin-top:2px;">${t.title}</h3>
              <p style="color:#94a3b8;font-size:0.9rem;">${t.artist}</p>
            </div>
            <span style="font-family:var(--font-mono);font-size:0.84rem;color:#94a3b8;">${index + 1} / ${tracks.length}</span>
          </div>
          <div class="echo-eq ${playing ? 'playing' : ''}" aria-hidden="true">
            ${Array.from({ length: 16 }).map(() => '<span></span>').join('')}
          </div>
          <input type="range" class="echo-progress" id="echo-range" min="0" max="${t.dur}" value="${sec}" aria-label="Track progress">
          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.76rem;color:#94a3b8;margin-top:4px;">
            <span id="echo-cur">${fmtTime(sec)}</span>
            <span>${fmtTime(t.dur)}</span>
          </div>
          <div class="echo-controls">
            <button type="button" class="btn btn-secondary btn-sm" id="echo-prev" aria-label="Previous track">Prev</button>
            <button type="button" class="btn btn-primary btn-sm" id="echo-play">${playing ? 'Pause' : 'Play'}</button>
            <button type="button" class="btn btn-secondary btn-sm" id="echo-next" aria-label="Next track">Next</button>
          </div>
        </div>
      `;

      $('#echo-range', container).addEventListener('input', (e) => {
        sec = Number(e.target.value);
        const cur = $('#echo-cur', container);
        if (cur) cur.textContent = fmtTime(sec);
      });

      $('#echo-prev', container).addEventListener('click', () => {
        index = (index - 1 + tracks.length) % tracks.length;
        sec = 0;
        if (playing) playChime(tracks[index].freq);
        draw();
      });

      $('#echo-next', container).addEventListener('click', () => {
        index = (index + 1) % tracks.length;
        sec = 0;
        if (playing) playChime(tracks[index].freq);
        draw();
      });

      $('#echo-play', container).addEventListener('click', () => {
        playing = !playing;
        if (playing) {
          playChime(tracks[index].freq);
          stopTimer();
          timer = setInterval(() => {
            sec = sec + 1 >= tracks[index].dur ? 0 : sec + 1;
            const range = $('#echo-range', container);
            const cur = $('#echo-cur', container);
            if (range) range.value = String(sec);
            if (cur) cur.textContent = fmtTime(sec);
          }, 1000);
        } else {
          stopTimer();
        }
        draw();
      });
    }

    draw();
    return () => {
      stopTimer();
      if (audioCtx && audioCtx.close) {
        audioCtx.close().catch(() => {});
      }
    };
  }

  /* Demo 6: ShopSphere */
  function renderShopSphereDemo(container) {
    const products = [
      { id: 1, name: 'Studio Headphones', price: 129, grad: 'linear-gradient(135deg,#fb923c,#f43f5e)' },
      { id: 2, name: 'Minimal Smart Watch', price: 249, grad: 'linear-gradient(135deg,#38bdf8,#6366f1)' },
      { id: 3, name: 'Ambient Desk Lamp', price: 79, grad: 'linear-gradient(135deg,#34d399,#059669)' },
    ];
    const cart = {};

    function draw() {
      const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
      const total = entries.reduce((sum, [id, qty]) => {
        const p = products.find((x) => x.id === Number(id));
        return sum + p.price * qty;
      }, 0);

      container.innerHTML = `
        <div class="shop-grid">
          ${products
            .map(
              (p) => `
            <div class="shop-item">
              <div class="shop-swatch" style="background:${p.grad}" aria-hidden="true"></div>
              <strong style="font-size:0.94rem;">${p.name}</strong>
              <span style="font-family:var(--font-mono);color:var(--accent-2);font-weight:700;">$${p.price}</span>
              <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}">Add to Cart</button>
            </div>`
            )
            .join('')}
        </div>
        <div class="shop-cart">
          <div class="shop-cart-row">
            <strong>Cart Summary</strong>
            <span style="font-family:var(--font-mono);font-weight:700;">Subtotal: $${total}</span>
          </div>
          ${
            entries.length
              ? entries
                  .map(([id, qty]) => {
                    const p = products.find((x) => x.id === Number(id));
                    return `<div class="shop-cart-row" style="color:var(--text-muted);">
                      <span>${p.name} &times; ${qty}</span>
                      <button type="button" class="task-del" data-rem="${p.id}">Remove</button>
                    </div>`;
                  })
                  .join('')
              : '<p style="font-size:0.86rem;color:var(--text-subtle);">Your cart is empty. Add an item above.</p>'
          }
        </div>
      `;

      $$('[data-add]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          const id = btn.dataset.add;
          cart[id] = (cart[id] || 0) + 1;
          draw();
        })
      );

      $$('[data-rem]', container).forEach((btn) =>
        btn.addEventListener('click', () => {
          const id = btn.dataset.rem;
          if (cart[id] > 0) cart[id] -= 1;
          draw();
        })
      );
    }
    draw();
  }

  /* Safe HTML escaping for user input inside demo previews */
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, '&#39;');
  }

  const DEMOS = {
    nova: { title: 'Nova Dashboard — Analytics Demo', render: renderNovaDemo },
    pixel: { title: 'Pixel Studio — Live Theme Demo', render: renderPixelDemo },
    weatherly: { title: 'Weatherly — Forecast Demo', render: renderWeatherlyDemo },
    taskflow: { title: 'TaskFlow — Task Manager Demo', render: renderTaskFlowDemo },
    echo: { title: 'Echo Music — Player Demo', render: renderEchoDemo },
    shopsphere: { title: 'ShopSphere — Cart Demo', render: renderShopSphereDemo },
  };

  $$('[data-open-demo]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.openDemo;
      const demo = DEMOS[key];
      if (!demo || !demoDialog || !demoBody || !demoTitle) return;

      if (typeof activeCleanup === 'function') {
        activeCleanup();
        activeCleanup = null;
      }

      demoTitle.textContent = demo.title;
      demoBody.innerHTML = '';
      activeCleanup = demo.render(demoBody) || null;
      demoDialog.showModal();
    });
  });
})();
