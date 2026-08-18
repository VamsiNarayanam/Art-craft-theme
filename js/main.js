(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function initPreloader() {
    const preloader = $('.preloader');
    if (!preloader) return;

    const hide = () => {
      preloader.classList.add('is-done');
      document.documentElement.classList.remove('is-preload');
      document.body.classList.add('is-loaded');
      setTimeout(() => {
        if (preloader.parentNode) preloader.remove();
      }, 700);
    };

    document.documentElement.classList.add('is-preload');

    if (document.readyState === 'complete') {
      setTimeout(hide, 1600);
    } else {
      window.addEventListener('load', () => setTimeout(hide, 1600));
    }
  }

  function initHeader() {
    const header = $('.site-header');
    if (!header) return;

    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    const toggle = $('.nav-toggle');
    const panel = $('.nav-panel');
    if (toggle && panel) {
      const setOpen = (open) => {
        panel.classList.toggle('is-open', open);
        toggle.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        document.body.classList.toggle('is-nav-open', open);
      };

      toggle.addEventListener('click', () => {
        setOpen(!panel.classList.contains('is-open'));
      });

      $$('.nav-panel a').forEach((link) => {
        link.addEventListener('click', () => setOpen(false));
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') setOpen(false);
      });
    }

    const path = window.location.pathname.split('/').pop() || 'index.html';
    $$('.site-nav__link, .nav-panel__links a').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href) return;
      const file = href.split('#')[0] || 'index.html';
      if (file === path || (path === '' && file === 'index.html')) {
        link.classList.add('is-active');
      }
    });
  }

  function initSmoothScroll() {
    $$('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id = anchor.getAttribute('href');
        if (!id || id === '#') return;
        const target = $(id);
        if (!target) return;
        e.preventDefault();
        const header = $('.site-header');
        const offset = header ? header.offsetHeight + 12 : 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      });
    });
  }

  function initResetFormLinks() {
    $$('[data-reset-form]').forEach((link) => {
      link.addEventListener('click', () => {
        const form = link.closest('form');
        if (form) form.reset();
      });
    });
  }

  function animateCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    const target = parseFloat(el.dataset.target || '0');
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1800;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      el.textContent =
        prefix +
        (decimals ? value.toFixed(decimals) : Math.floor(value).toLocaleString('en-IN')) +
        suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else
        el.textContent =
          prefix +
          (decimals ? target.toFixed(decimals) : target.toLocaleString('en-IN')) +
          suffix;
    };
    requestAnimationFrame(tick);
  }

  function initCounters() {
    const stats = $$('[data-target]');
    if (!stats.length) return;

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      stats.forEach((el) => io.observe(el));
    } else {
      stats.forEach(animateCounter);
    }
  }

  function initFAQ() {
    $$('.faq-item__q').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const open = item.classList.contains('is-open');
        const list = item.parentElement;
        list.querySelectorAll('.faq-item.is-open').forEach((el) => {
          el.classList.remove('is-open');
          const q = el.querySelector('.faq-item__q');
          if (q) q.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          item.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        } else {
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  function initAOS() {
    const els = $$('[data-aos]');
    if (!els.length) return;

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const delay = parseInt(entry.target.dataset.aosDelay || '0', 10);
              setTimeout(() => entry.target.classList.add('aos-animate'), delay);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      els.forEach((el) => io.observe(el));
    } else {
      els.forEach((el) => el.classList.add('aos-animate'));
    }
  }

  function showFieldError(input, msg) {
    input.classList.add('is-invalid');
    let err = input.parentElement.querySelector('.field-error');
    if (!err) {
      err = document.createElement('div');
      err.className = 'field-error';
      input.parentElement.appendChild(err);
    }
    err.textContent = msg;
  }

  function clearFieldError(input) {
    input.classList.remove('is-invalid');
    const err = input.parentElement.querySelector('.field-error');
    if (err) err.remove();
  }

  function validateField(input) {
    clearFieldError(input);
    const val = (input.value || '').trim();
    const type = input.dataset.validate || input.type;
    const required = input.hasAttribute('required') || input.dataset.required === 'true';

    if (required && !val) {
      showFieldError(input, 'This field is required');
      return false;
    }
    if (!val) return true;

    if (type === 'email' || input.type === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        showFieldError(input, 'Enter a valid email');
        return false;
      }
    }
    if (type === 'phone' || input.dataset.validate === 'phone') {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 10) {
        showFieldError(input, 'Enter a valid 10-digit mobile');
        return false;
      }
    }
    if (type === 'password' && val.length < 6) {
      showFieldError(input, 'Password must be at least 6 characters');
      return false;
    }
    if (input.dataset.match) {
      const other = $(input.dataset.match);
      if (other && other.value !== val) {
        showFieldError(input, 'Passwords do not match');
        return false;
      }
    }
    return true;
  }

  function saveSession(form, role) {
    const email = (form.querySelector('[name="email"]') || {}).value || '';
    const rawName = ((form.querySelector('[name="name"]') || {}).value || '').trim();
    const fallbackName = email ? email.split('@')[0] || 'Maker' : 'Maker';
    const name = (rawName || fallbackName)
      .replace(/\s+/g, ' ')
      .split(' ')
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
      .join(' ');

    sessionStorage.setItem(
      'stacklyUser',
      JSON.stringify({
        name,
        email,
        role,
        loggedIn: true,
      })
    );
  }

  function initForms() {
    $$('form[data-validate]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const fields = $$('input, select, textarea', form).filter(
          (el) => el.type !== 'hidden' && el.type !== 'radio' && el.type !== 'checkbox'
        );
        let ok = true;
        fields.forEach((f) => {
          if (!validateField(f)) ok = false;
        });

        const msg = form.querySelector('.form-msg') || $('.form-msg', form.parentElement);

        if (!ok) {
          if (msg) {
            msg.textContent = 'Please fix the errors above.';
            msg.className = 'form-msg is-error';
          }
          return;
        }

        const formType = form.dataset.form || '';

        if (formType === 'register') {
          if (msg) {
            msg.textContent = 'Account created. Opening sign in…';
            msg.className = 'form-msg is-success';
          }
          setTimeout(() => {
            window.location.href = 'login.html';
          }, 1200);
          return;
        }

        if (formType === 'login') {
          const role =
            (form.querySelector('input[name="role"]:checked') || {}).value || 'customer';
          saveSession(form, role);

          if (msg) {
            msg.textContent = 'Welcome back. Opening the studio…';
            msg.className = 'form-msg is-success';
          }

          setTimeout(() => {
            window.location.href =
              role === 'admin' ? 'admin-dashboard.html' : 'customer-dashboard.html';
          }, 1200);
          return;
        }

        if (msg) {
          msg.textContent =
            form.dataset.successMsg || 'Received. We will write back from the studio desk.';
          msg.className = 'form-msg is-success';
        }

        form.reset();
        fields.forEach((f) => clearFieldError(f));

        const redirect = form.dataset.redirect;
        if (redirect) {
          setTimeout(() => {
            window.location.href = redirect;
          }, formType === 'newsletter' ? 1800 : 900);
        }
      });

      $$('input, select, textarea', form).forEach((input) => {
        input.addEventListener('blur', () => {
          if (input.value.trim()) validateField(input);
        });
        input.addEventListener('input', () => clearFieldError(input));
      });
    });
  }

  function initRoleSelector() {
    $$('.role-option').forEach((opt) => {
      opt.addEventListener('click', () => {
        const group = opt.closest('.role-selector');
        $$('.role-option', group).forEach((o) => o.classList.remove('is-selected'));
        opt.classList.add('is-selected');
        const radio = opt.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });
  }

  function initGoBack() {
    $$('[data-go-back]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'index.html';
      });
    });

    $$('[data-go-back-history]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        if (window.history.length > 1) window.history.back();
        else window.location.href = 'index.html';
      });
    });
  }

  function initYear() {
    $$('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  function initTransformCarousel(root, trackSel, cardSel, prevSel, nextSel) {
    const track = $(trackSel, root);
    const cards = $$(cardSel, root);
    const prevBtn = $(prevSel, root);
    const nextBtn = $(nextSel, root);
    if (!track || !cards.length || !prevBtn || !nextBtn) return;

    let index = 0;
    let timer = null;
    const AUTO_MS = 4800;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const getPerView = () => {
      const w = window.innerWidth;
      if (w <= 576) return 1;
      if (w <= 992) return 2;
      return 3;
    };

    const maxIndex = () => Math.max(0, cards.length - getPerView());

    const update = () => {
      index = Math.min(index, maxIndex());
      const card = cards[0];
      const gap = parseFloat(getComputedStyle(track).gap) || 20;
      const step = card.getBoundingClientRect().width + gap;
      track.style.transform = 'translateX(-' + index * step + 'px)';
    };

    const goNext = () => {
      index = index >= maxIndex() ? 0 : index + 1;
      update();
    };

    const goPrev = () => {
      index = index <= 0 ? maxIndex() : index - 1;
      update();
    };

    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };

    const startAuto = () => {
      stopAuto();
      if (reduceMotion || maxIndex() <= 0) return;
      timer = setInterval(goNext, AUTO_MS);
    };

    prevBtn.addEventListener('click', () => {
      goPrev();
      startAuto();
    });
    nextBtn.addEventListener('click', () => {
      goNext();
      startAuto();
    });

    root.addEventListener('mouseenter', stopAuto);
    root.addEventListener('mouseleave', startAuto);
    window.addEventListener('resize', () => {
      update();
      startAuto();
    }, { passive: true });

    update();
    startAuto();
  }

  function initStoryCarousel() {
    const root = $('[data-story-carousel]');
    if (!root) return;
    initTransformCarousel(root, '.story-carousel__track', '.story-card', '[data-story-prev]', '[data-story-next]');
  }

  function initWorkshopCarousel() {
    const root = $('[data-workshop-carousel]');
    if (!root) return;
    initTransformCarousel(root, '.cat-track', '.cat-tile', '[data-cat-prev]', '[data-cat-next]');
  }

  function initHeroVideo() {
    const video = $('.hero__video');
    if (!video || !video.getAttribute('src')) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      video.removeAttribute('autoplay');
      return;
    }
    video.muted = true;
    video.play().catch(() => {});
  }

  function initEntertainmentFilm() {
    const player = $('[data-film-player]');
    if (!player) return;

    const video = $('video', player);
    const playButton = $('[data-film-play]', player);
    if (!video || !playButton) return;

    const setPlaying = (on) => {
      player.classList.toggle('is-playing', on);
      if (on) {
        video.setAttribute('controls', '');
        video.controls = true;
      } else {
        video.removeAttribute('controls');
        video.controls = false;
      }
    };

    const start = () => {
      video.muted = false;
      video.volume = 1;
      const attempt = video.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(() => setPlaying(true)).catch(() => {
          video.muted = true;
          video.play().then(() => setPlaying(true)).catch(() => {});
        });
        return;
      }
      setPlaying(!video.paused);
    };

    playButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      start();
    });

    video.addEventListener('play', () => setPlaying(true));
    video.addEventListener('ended', () => {
      setPlaying(false);
      video.currentTime = 0;
    });

    let shouldResume = false;
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          const [entry] = entries;
          if (!entry) return;
          if (entry.isIntersecting) {
            if (shouldResume) {
              video.play().catch(() => {});
              shouldResume = false;
            }
            return;
          }
          shouldResume = !video.paused && !video.ended;
          if (shouldResume) video.pause();
        },
        { threshold: 0.2 }
      );
      io.observe(player);
    }
  }

  function initHeroType() {
    const headline = $('[data-hero-type]');
    if (!headline) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes = Array.from(headline.childNodes);

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          const span = document.createElement('span');
          span.className = 'hero__word';
          span.textContent = part;
          frag.appendChild(span);
        });
        headline.replaceChild(frag, node);
        return;
      }

      if (node.nodeType === Node.ELEMENT_NODE) {
        node.classList.add('hero__word', 'hero__word--accent');
      }
    });

    $$('.hero__word', headline).forEach((word, i) => {
      word.style.animationDelay = 0.12 + i * 0.14 + 's';
    });

    const reveal = () => headline.classList.add('is-typed');
    if (reduce) {
      reveal();
      return;
    }
    requestAnimationFrame(reveal);
  }

  function getUser() {
    try {
      return JSON.parse(sessionStorage.getItem('stacklyUser') || 'null');
    } catch {
      return null;
    }
  }

  function requireAuth(expectedRole) {
    const user = getUser();
    if (!user || !user.loggedIn) {
      window.location.href = 'login.html';
      return null;
    }
    if (expectedRole && user.role !== expectedRole) {
      window.location.href =
        user.role === 'admin' ? 'admin-dashboard.html' : 'customer-dashboard.html';
      return null;
    }
    return user;
  }

  function initDashboard() {
    const body = document.body;
    if (!body.classList.contains('dash-body')) return;

    const role = body.dataset.role;
    const user = requireAuth(role);
    if (!user) return;

    $$('[data-user-name]').forEach((el) => {
      el.textContent = user.name || 'Maker';
    });
    $$('[data-user-initial]').forEach((el) => {
      el.textContent = (user.name || 'M').charAt(0).toUpperCase();
    });
    $$('[data-user-email]').forEach((el) => {
      el.textContent = user.email || 'maker@stacklyatelier.com';
    });

    const sidebar = $('.dash-sidebar');
    const backdrop = $('.dash-backdrop');
    const menuBtn = $('.dash-menu-btn');

    const close = () => {
      if (sidebar) sidebar.classList.remove('is-open');
      if (backdrop) backdrop.classList.remove('is-visible');
    };
    const open = () => {
      if (sidebar) sidebar.classList.add('is-open');
      if (backdrop) backdrop.classList.add('is-visible');
    };

    if (menuBtn) {
      menuBtn.addEventListener('click', () => {
        if (sidebar && sidebar.classList.contains('is-open')) close();
        else open();
      });
    }
    if (backdrop) backdrop.addEventListener('click', close);

    const setActive = (link) => {
      $$('.dash-nav__link[data-panel]').forEach((l) => l.classList.remove('is-active'));
      if (link) link.classList.add('is-active');
      const title = $('.dash-topbar h1');
      if (title && link && link.dataset.title) title.textContent = link.dataset.title;
    };

    $$('.dash-nav__link[data-panel]').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const id = link.dataset.panel;
        setActive(link);
        $$('.dash-panel').forEach((p) => p.classList.remove('is-active'));
        const panel = $('#' + id);
        if (panel) panel.classList.add('is-active');
        close();
      });
    });

    $$('[data-goto-panel]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const link = $(`.dash-nav__link[data-panel="${btn.dataset.gotoPanel}"]`);
        if (link) link.click();
      });
    });

    $$('[data-logout]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        sessionStorage.removeItem('stacklyUser');
        window.location.href = 'login.html';
      });
    });

    $$('.usage-bar__fill, .chart-col').forEach((bar) => {
      const w = bar.dataset.width || bar.dataset.height;
      if (!w) return;
      const prop = bar.classList.contains('chart-col') ? 'height' : 'width';
      bar.style[prop] = '0';
      requestAnimationFrame(() => {
        setTimeout(() => {
          bar.style[prop] = w + '%';
        }, 220);
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initHeroVideo();
    initHeader();
    initSmoothScroll();
    initResetFormLinks();
    initCounters();
    initFAQ();
    initAOS();
    initForms();
    initRoleSelector();
    initStoryCarousel();
    initWorkshopCarousel();
    initEntertainmentFilm();
    initHeroType();
    initGoBack();
    initYear();
    initDashboard();
  });
})();
