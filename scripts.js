// ==========================================================================
// ARNAV JAIN — PORTFOLIO INTERACTIONS (Pure Vanilla JS)
// ==========================================================================

(function () {
  if (window.__PORTFOLIO_INIT__) return;
  window.__PORTFOLIO_INIT__ = true;

  document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initScrollProgress();
    initNavbar();
    initMobileMenu();
    initSpotlightCards();
    initScrollReveals();
    initSkillBars();
    initCounters();
    initRotatingText();
    initCopyEmail();
    initFormHandling();
    initResumeModal();
    initCommandPalette();
  });

  // ── Toast helper ─────────────────────────────────────────────────────────
  let toastEl = null;
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'portfolio-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = `<i class="fa-solid fa-circle-check" aria-hidden="true"></i><span>${message}</span>`;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  // ── 1. Theme Toggle ──────────────────────────────────────────────────────
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    const btn = document.getElementById('themeToggle');
    if (btn) {
      const icon = btn.querySelector('i');
      if (icon) icon.className = t === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
      btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
    }
  }

  function initThemeToggle() {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'dark'));

    const btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', () => {
      btn.classList.add('spinning');
      setTimeout(() => btn.classList.remove('spinning'), 360);
      const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // ── 2. Scroll Progress Bar ───────────────────────────────────────────────
  function initScrollProgress() {
    const bar = document.querySelector('.scroll-progress');
    if (!bar) return;
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = max > 0 ? `${Math.min((window.scrollY / max) * 100, 100)}%` : '0%';
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  // ── 3. Navbar scroll state & active page highlight ───────────────────────
  function initNavbar() {
    const nav = document.getElementById('navbar');
    if (nav) {
      const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    const currentPage = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    document.querySelectorAll('.nav-links a').forEach((link) => {
      const href = (link.getAttribute('href') || '').toLowerCase();
      if (href === currentPage || (currentPage.startsWith('blog-') && href === 'blog.html')) {
        link.classList.add('nav-active');
        link.setAttribute('aria-current', 'page');
      }
    });

    // Inject subtle Cmd+K button into navbar if not already present
    const navSocial = document.querySelector('.nav-social');
    if (navSocial && !navSocial.querySelector('.cmd-trigger')) {
      const cmdBtn = document.createElement('button');
      cmdBtn.type = 'button';
      cmdBtn.className = 'cmd-trigger';
      cmdBtn.setAttribute('aria-label', 'Open quick navigation');
      cmdBtn.innerHTML = '<i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><kbd>⌘K</kbd>';
      navSocial.prepend(cmdBtn);
    }

    // Smooth scroll for in-page anchors
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  // ── 4. Mobile Menu ───────────────────────────────────────────────────────
  function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const menu = document.getElementById('mobileMenu');
    if (!hamburger || !menu) return;

    const close = () => {
      hamburger.classList.remove('active');
      menu.classList.remove('active');
      document.body.style.overflow = '';
    };

    const toggle = () => {
      const isOpen = menu.classList.contains('active');
      if (isOpen) close();
      else {
        hamburger.classList.add('active');
        menu.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    };

    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggle();
    });
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('click', (e) => {
      if (menu.classList.contains('active') && !menu.contains(e.target) && !hamburger.contains(e.target)) {
        close();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }

  // ── 5. Interactive Card Spotlight ────────────────────────────────────────
  function initSpotlightCards() {
    const cards = document.querySelectorAll('.spotlight-card');
    if (!cards.length) return;
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    });
  }

  // ── 6. Scroll Reveals ────────────────────────────────────────────────────
  function initScrollReveals() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => obs.observe(el));
  }

  // ── 7. Skill Bars ────────────────────────────────────────────────────────
  function initSkillBars() {
    const levelBars = document.querySelectorAll('.level-bar');
    const fillBars = document.querySelectorAll('.skill-bar-fill');
    if (!levelBars.length && !fillBars.length) return;

    const trigger = (el) => {
      if (el.classList.contains('level-bar')) {
        el.classList.add('animated');
      } else if (el.dataset.width) {
        el.style.width = el.dataset.width;
      }
    };

    if (!('IntersectionObserver' in window)) {
      levelBars.forEach(trigger);
      fillBars.forEach(trigger);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            trigger(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.25 }
    );

    levelBars.forEach((b) => obs.observe(b));
    fillBars.forEach((b) => obs.observe(b));
  }

  // ── 8. Stat Counters ─────────────────────────────────────────────────────
  function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-target]');
    if (!counters.length) return;

    const animate = (el) => {
      const target = parseInt(el.dataset.target, 10) || 0;
      const suffix = el.dataset.suffix || '';
      const duration = 900;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if (!('IntersectionObserver' in window)) {
      counters.forEach(animate);
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animate(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => obs.observe(c));
  }

  // ── 9. Typewriter Tagline ────────────────────────────────────────────────
  function initRotatingText() {
    const el = document.getElementById('rotatingText');
    if (!el) return;
    const phrases = ['AI-Powered Tools', 'Clean Web Apps', 'Python Projects', 'Smart Solutions', 'The Future'];
    let pIdx = 0;
    let cIdx = phrases[0].length;
    let deleting = true;

    el.textContent = phrases[0];

    function tick() {
      const word = phrases[pIdx];
      if (!deleting) {
        cIdx++;
        el.textContent = word.slice(0, cIdx);
        if (cIdx === word.length) {
          deleting = true;
          setTimeout(tick, 1900);
          return;
        }
        setTimeout(tick, 75);
      } else {
        cIdx--;
        el.textContent = word.slice(0, cIdx);
        if (cIdx === 0) {
          deleting = false;
          pIdx = (pIdx + 1) % phrases.length;
          setTimeout(tick, 320);
          return;
        }
        setTimeout(tick, 40);
      }
    }

    setTimeout(tick, 2000);
  }

  // ── 10. Copy Email Button ────────────────────────────────────────────────
  function initCopyEmail() {
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const email = btn.getAttribute('data-copy-email') || 'arnavjain711@gmail.com';
        try {
          await navigator.clipboard.writeText(email);
          showToast(`Copied ${email} to clipboard`);
        } catch (e) {
          showToast(`Email: ${email}`);
        }
      });
    });
  }

  // ── 11. Contact Form Handling ────────────────────────────────────────────
  function initFormHandling() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    const btn = form.querySelector('button[type="submit"]');
    const okBox = document.getElementById('formSuccess');
    const errBox = document.getElementById('formError');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (okBox) okBox.classList.remove('show');
      if (errBox) errBox.classList.remove('show');

      const origHTML = btn ? btn.innerHTML : '';
      if (btn) {
        btn.innerHTML = '<span>Sending...</span><i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>';
        btn.disabled = true;
      }

      const formData = new FormData(form);
      const accessKey = formData.get('access_key');

      try {
        if (!accessKey || accessKey === 'YOUR_ACCESS_KEY') {
          throw new Error('Configure Web3Forms access key');
        }
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          body: formData,
        });
        const data = await res.json();
        if (!data.success) throw new Error(data.message || 'Submission failed');

        if (okBox) okBox.classList.add('show');
        showToast('Message sent successfully!');
        form.reset();
      } catch (err) {
        if (errBox) errBox.classList.add('show');
      } finally {
        if (btn) {
          btn.innerHTML = origHTML;
          btn.disabled = false;
        }
      }
    });
  }

  // ── 12. Interactive Printable Resume Modal ───────────────────────────────
  let openResumeModal = () => {};

  function initResumeModal() {
    const backdrop = document.createElement('div');
    backdrop.className = 'portfolio-modal-backdrop';
    backdrop.id = 'resumeModal';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Arnav Jain Resume');

    backdrop.innerHTML = `
      <div class="resume-dialog">
        <div class="resume-header">
          <div>
            <h2>Arnav Jain</h2>
            <p>AI/ML Enthusiast &amp; Web Developer · Colorado, USA · arnavjain711@gmail.com</p>
          </div>
          <div class="resume-actions">
            <button type="button" class="btn btn-primary" id="printResumeBtn" style="padding:0.5rem 1rem;font-size:0.82rem;">
              <i class="fa-solid fa-print" aria-hidden="true"></i><span>Print / PDF</span>
            </button>
            <button type="button" class="social-icon" id="closeResumeBtn" aria-label="Close resume">
              <i class="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
        </div>
        <div class="resume-section">
          <h3>Summary</h3>
          <ul>
            <li>Self-driven student developer building practical web apps, Python automation tools, and AI-assisted projects.</li>
            <li>Technology Student Association (TSA) veteran competitor exploring a future career in Cybersecurity or AI.</li>
          </ul>
        </div>
        <div class="resume-section">
          <h3>Technical Skills</h3>
          <ul>
            <li><strong>Languages:</strong> Python, HTML5, CSS3, JavaScript</li>
            <li><strong>Tools &amp; APIs:</strong> Git &amp; GitHub, VS Code, OpenAI API, Discord API, Next.js, Firebase, Pygame</li>
            <li><strong>Systems &amp; Focus:</strong> Linux, Windows, iOS, Raspberry Pi / IoT, Cybersecurity &amp; AI exploration</li>
          </ul>
        </div>
        <div class="resume-section">
          <h3>Selected Projects</h3>
          <ul>
            <li><strong>ServeSync (HourHero):</strong> Student volunteer hour tracking &amp; verification platform with QR scanning and PDF export.</li>
            <li><strong>Miscellaneous Bot:</strong> Asynchronous Python Discord bot with modular cog loading and slash commands.</li>
            <li><strong>Elite Portfolio:</strong> Custom responsive multi-page portfolio built with pure HTML5, CSS3, and JavaScript.</li>
            <li><strong>New Year Countdown:</strong> Timezone-aware Python Tkinter application with custom fireworks particle animation.</li>
          </ul>
        </div>
        <div class="resume-section">
          <h3>Certifications &amp; Honors</h3>
          <ul>
            <li><strong>Computer Science Olympiad Certificate</strong> (Coding Olympiad · ID: USB1079)</li>
            <li><strong>GitHub Foundations</strong> (GitHub — In Progress, 2026)</li>
            <li><strong>TSA Veteran Member</strong> · <strong>Mu Alpha Theta</strong> (2026) · <strong>NJHS</strong> (2024–2025) · <strong>Cherry Creek Math League</strong></li>
          </ul>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const close = () => {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    };

    openResumeModal = () => {
      backdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
    };

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector('#closeResumeBtn').addEventListener('click', close);
    backdrop.querySelector('#printResumeBtn').addEventListener('click', () => window.print());
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('open')) close();
    });

    document.querySelectorAll('#resumeBtn, #heroResumeBtn, [data-open-resume]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openResumeModal();
      });
    });
  }

  // ── 13. Command Palette (Cmd/Ctrl + K) ───────────────────────────────────
  function initCommandPalette() {
    const items = [
      { label: 'Home', hint: 'Page', icon: 'fa-solid fa-house', action: () => (window.location.href = 'index.html') },
      { label: 'Projects — Selected Works', hint: 'Page', icon: 'fa-solid fa-folder-open', action: () => (window.location.href = 'projects.html') },
      { label: 'About Me', hint: 'Page', icon: 'fa-solid fa-user', action: () => (window.location.href = 'aboutme.html') },
      { label: 'Technical Skills', hint: 'Page', icon: 'fa-solid fa-code', action: () => (window.location.href = 'skills.html') },
      { label: 'Certifications & Achievements', hint: 'Page', icon: 'fa-solid fa-certificate', action: () => (window.location.href = 'certifications.html') },
      { label: 'My Journey Timeline', hint: 'Page', icon: 'fa-solid fa-route', action: () => (window.location.href = 'timeline.html') },
      { label: 'Blog & Articles', hint: 'Page', icon: 'fa-solid fa-pen-nib', action: () => (window.location.href = 'blog.html') },
      { label: 'Contact Me', hint: 'Page', icon: 'fa-solid fa-paper-plane', action: () => (window.location.href = 'contact.html') },
      { label: 'Open Interactive Resume', hint: 'Action', icon: 'fa-solid fa-file-lines', action: () => openResumeModal() },
      {
        label: 'Copy Email (arnavjain711@gmail.com)',
        hint: 'Action',
        icon: 'fa-solid fa-copy',
        action: async () => {
          try { await navigator.clipboard.writeText('arnavjain711@gmail.com'); } catch (e) {}
          showToast('Copied arnavjain711@gmail.com to clipboard');
        },
      },
      {
        label: 'Toggle Dark / Light Theme',
        hint: 'Action',
        icon: 'fa-solid fa-circle-half-stroke',
        action: () => {
          const cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
          applyTheme(cur === 'dark' ? 'light' : 'dark');
        },
      },
      { label: 'GitHub Profile', hint: 'External', icon: 'fa-brands fa-github', action: () => window.open('https://github.com/jainArnav7', '_blank', 'noopener') },
      { label: 'LinkedIn Profile', hint: 'External', icon: 'fa-brands fa-linkedin', action: () => window.open('https://www.linkedin.com/in/arnav-jain-b63069354', '_blank', 'noopener') },
    ];

    const backdrop = document.createElement('div');
    backdrop.className = 'portfolio-modal-backdrop';
    backdrop.id = 'cmdPalette';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.setAttribute('aria-label', 'Quick Navigation');
    backdrop.innerHTML = `
      <div class="cmd-dialog">
        <div class="cmd-input-wrap">
          <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
          <input type="text" id="cmdInput" placeholder="Jump to a page, project, or action..." autocomplete="off">
          <kbd style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-muted);padding:0.15rem 0.4rem;border:1px solid var(--border-strong);border-radius:5px;">ESC</kbd>
        </div>
        <div class="cmd-list" id="cmdList"></div>
      </div>
    `;
    document.body.appendChild(backdrop);

    const input = backdrop.querySelector('#cmdInput');
    const list = backdrop.querySelector('#cmdList');
    let filtered = [...items];
    let selectedIdx = 0;

    const close = () => {
      backdrop.classList.remove('open');
      document.body.style.overflow = '';
    };

    const render = () => {
      list.innerHTML = '';
      if (!filtered.length) {
        list.innerHTML = '<div style="padding:1.5rem;text-align:center;color:var(--text-muted);font-size:0.88rem;">No matching commands</div>';
        return;
      }
      filtered.forEach((item, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cmd-item${idx === selectedIdx ? ' selected' : ''}`;
        btn.innerHTML = `
          <span class="cmd-item-left"><i class="${item.icon}" aria-hidden="true"></i><span>${item.label}</span></span>
          <span class="cmd-item-hint">${item.hint}</span>
        `;
        btn.addEventListener('click', () => {
          close();
          item.action();
        });
        list.appendChild(btn);
      });
    };

    const open = () => {
      filtered = [...items];
      selectedIdx = 0;
      input.value = '';
      render();
      backdrop.classList.add('open');
      document.body.style.overflow = 'hidden';
      setTimeout(() => input.focus(), 40);
    };

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      filtered = items.filter((i) => i.label.toLowerCase().includes(q) || i.hint.toLowerCase().includes(q));
      selectedIdx = 0;
      render();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx = (selectedIdx + 1) % Math.max(filtered.length, 1);
        render();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx = (selectedIdx - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
        render();
      } else if (e.key === 'Enter' && filtered[selectedIdx]) {
        e.preventDefault();
        const chosen = filtered[selectedIdx];
        close();
        chosen.action();
      }
    });

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        backdrop.classList.contains('open') ? close() : open();
      } else if (e.key === 'Escape' && backdrop.classList.contains('open')) {
        close();
      }
    });

    document.querySelectorAll('.cmd-trigger').forEach((btn) => {
      btn.addEventListener('click', open);
    });
  }
})();
