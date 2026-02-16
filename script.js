(function() {
  'use strict';

  if (typeof window.__app !== 'undefined' && window.__app.__initialized) {
    return;
  }

  const app = window.__app || {};
  window.__app = app;
  app.__initialized = true;

  const debounce = (fn, delay) => {
    let timer;
    return function(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  };

  const throttle = (fn, limit) => {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        fn.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  };

  const trapFocus = (element) => {
    const focusable = element.querySelectorAll(
      'a[href]:not([disabled]), button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    element.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      }
    });
  };

  const BurgerMenu = {
    init() {
      const nav = document.querySelector('.c-nav#main-nav');
      const toggle = document.querySelector('.c-nav__toggle');
      const navList = document.querySelector('.c-nav__list');

      if (!nav || !toggle || !navList) return;

      const close = () => {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('u-no-scroll');
      };

      const open = () => {
        nav.classList.add('is-open');
        toggle.setAttribute('aria-expanded', 'true');
        document.body.classList.add('u-no-scroll');
        trapFocus(navList);
      };

      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        nav.classList.contains('is-open') ? close() : open();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && nav.classList.contains('is-open')) {
          close();
          toggle.focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) {
          close();
        }
      });

      navList.querySelectorAll('.c-nav__link').forEach(link => {
        link.addEventListener('click', () => {
          if (window.innerWidth < 1024) close();
        });
      });

      window.addEventListener('resize', debounce(() => {
        if (window.innerWidth >= 1024 && nav.classList.contains('is-open')) {
          close();
        }
      }, 200));
    }
  };

  const ScrollSpy = {
    init() {
      const sections = document.querySelectorAll('section[id]');
      const navLinks = document.querySelectorAll('.c-nav__link[href^="/#"], .c-nav__link[href^="#"]');
      
      if (sections.length === 0 || navLinks.length === 0) return;

      const observe = throttle(() => {
        const scrollPos = window.pageYOffset + 100;

        sections.forEach(section => {
          const top = section.offsetTop;
          const bottom = top + section.offsetHeight;
          const id = section.getAttribute('id');

          if (scrollPos >= top && scrollPos < bottom) {
            navLinks.forEach(link => {
              const href = link.getAttribute('href');
              link.classList.remove('active', 'is-active');
              link.removeAttribute('aria-current');
              
              if (href === `/#${id}` || href === `#${id}`) {
                link.classList.add('active', 'is-active');
                link.setAttribute('aria-current', 'page');
              }
            });
          }
        });
      }, 100);

      window.addEventListener('scroll', observe);
      observe();
    }
  };

  const SmoothScroll = {
    init() {
      const isHome = ['/', '/index.html'].some(p => window.location.pathname === p || window.location.pathname.endsWith(p));

      document.addEventListener('click', (e) => {
        let target = e.target;
        while (target && target.tagName !== 'A') {
          target = target.parentElement;
        }

        if (!target || !target.hasAttribute('href')) return;

        const href = target.getAttribute('href');
        if (!href || href === '#' || href === '#!') return;

        const headerHeight = document.querySelector('.l-header')?.offsetHeight || 80;

        if (href.startsWith('#')) {
          e.preventDefault();
          const el = document.getElementById(href.substring(1));
          if (el) {
            window.scrollTo({
              top: el.getBoundingClientRect().top + window.pageYOffset - headerHeight,
              behavior: 'smooth'
            });
          }
        } else if (href.startsWith('/#') && isHome) {
          e.preventDefault();
          const el = document.getElementById(href.substring(2));
          if (el) {
            window.scrollTo({
              top: el.getBoundingClientRect().top + window.pageYOffset - headerHeight,
              behavior: 'smooth'
            });
          }
        }
      });
    }
  };

  const ActiveMenu = {
    init() {
      const path = window.location.pathname;
      const links = document.querySelectorAll('.c-nav__link');

      links.forEach(link => {
        let linkPath = link.getAttribute('href');
        if (!linkPath) return;

        if (linkPath.startsWith('/#')) linkPath = '/';

        const isActive = linkPath === path || 
                        (path === '/' && linkPath === '/index.html') ||
                        (path === '/index.html' && linkPath === '/');

        if (isActive) {
          link.classList.add('active', 'is-active');
          link.setAttribute('aria-current', 'page');
        } else {
          link.classList.remove('active', 'is-active');
          link.removeAttribute('aria-current');
        }
      });
    }
  };

  const LazyImages = {
    init() {
      document.querySelectorAll('img').forEach(img => {
        if (!img.hasAttribute('loading') && !img.classList.contains('c-logo__img') && !img.hasAttribute('data-critical')) {
          img.setAttribute('loading', 'lazy');
        }

        if (!img.classList.contains('img-fluid')) {
          img.classList.add('img-fluid');
        }

        img.addEventListener('error', function() {
          if (this.dataset.fallbackApplied) return;
          this.dataset.fallbackApplied = 'true';
          this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e0e0e0" width="400" height="300"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage unavailable%3C/text%3E%3C/svg%3E';
          this.style.objectFit = 'contain';
        }, { once: true });
      });
    }
  };

  const FormValidation = {
    init() {
      const forms = document.querySelectorAll('.c-form, form.needs-validation');
      if (forms.length === 0) return;

      const toastContainer = document.createElement('div');
      toastContainer.id = 'toast-container';
      toastContainer.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;';
      document.body.appendChild(toastContainer);

      const notify = (message, type = 'info') => {
        const toast = document.createElement('div');
        toast.className = `alert alert-${type} alert-dismissible fade show`;
        toast.role = 'alert';
        toast.innerHTML = `${message}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>`;
        toastContainer.appendChild(toast);

        toast.querySelector('.btn-close')?.addEventListener('click', () => {
          toast.classList.remove('show');
          setTimeout(() => toast.remove(), 150);
        });

        setTimeout(() => {
          toast.classList.remove('show');
          setTimeout(() => toast.remove(), 150);
        }, 5000);
      };

      const patterns = {
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^[\d\s\+\-\(\)]{10,20}$/,
        name: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/
      };

      const validate = (field) => {
        const value = field.value.trim();
        const type = field.type;
        const id = field.id;
        const required = field.hasAttribute('required') || field.hasAttribute('aria-required');

        let errorMsg = '';

        if (required && !value) {
          errorMsg = 'Dit veld is verplicht';
        } else if (value) {
          if (type === 'email' && !patterns.email.test(value)) {
            errorMsg = 'Voer een geldig e-mailadres in';
          } else if (type === 'tel' && !patterns.phone.test(value)) {
            errorMsg = 'Voer een geldig telefoonnummer in';
          } else if ((id === 'firstName' || id === 'lastName' || id === 'contact-name') && !patterns.name.test(value)) {
            errorMsg = 'Voer een geldige naam in';
          } else if (id === 'message' || id === 'contact-message') {
            if (value.length < 10) {
              errorMsg = 'Bericht moet minimaal 10 tekens bevatten';
            }
          }
        }

        if (type === 'checkbox' && required && !field.checked) {
          errorMsg = 'U moet akkoord gaan met de voorwaarden';
        }

        const feedback = field.parentElement.querySelector('.invalid-feedback') || 
                        field.closest('.form-check')?.querySelector('.invalid-feedback');

        if (errorMsg) {
          field.classList.add('is-invalid', 'has-error');
          if (feedback) feedback.textContent = errorMsg;
          return false;
        } else {
          field.classList.remove('is-invalid', 'has-error');
          if (feedback) feedback.textContent = '';
          return true;
        }
      };

      forms.forEach(form => {
        const fields = form.querySelectorAll('input, textarea, select');
        
        fields.forEach(field => {
          field.addEventListener('blur', () => validate(field));
          field.addEventListener('input', debounce(() => {
            if (field.classList.contains('is-invalid')) {
              validate(field);
            }
          }, 300));
        });

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          e.stopPropagation();

          let isValid = true;
          fields.forEach(field => {
            if (!validate(field)) isValid = false;
          });

          if (!isValid) {
            form.classList.add('was-validated');
            notify('Controleer de formuliervelden', 'danger');
            return;
          }

          const submitBtn = form.querySelector('button[type="submit"]');
          const originalText = submitBtn?.innerHTML || '';
          
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';
          }

          setTimeout(() => {
            window.location.href = 'thank_you.html';
          }, 800);
        });
      });
    }
  };

  const Accordion = {
    init() {
      const accordions = document.querySelectorAll('.accordion');
      
      accordions.forEach(accordion => {
        const buttons = accordion.querySelectorAll('.accordion-button');
        
        buttons.forEach(button => {
          button.addEventListener('click', (e) => {
            e.preventDefault();
            
            const target = button.getAttribute('data-bs-target');
            if (!target) return;
            
            const collapse = document.querySelector(target);
            if (!collapse) return;

            const isExpanded = button.getAttribute('aria-expanded') === 'true';

            if (isExpanded) {
              button.setAttribute('aria-expanded', 'false');
              button.classList.add('collapsed');
              collapse.classList.remove('show');
            } else {
              accordion.querySelectorAll('.accordion-button').forEach(btn => {
                btn.setAttribute('aria-expanded', 'false');
                btn.classList.add('collapsed');
              });
              accordion.querySelectorAll('.accordion-collapse').forEach(col => {
                col.classList.remove('show');
              });

              button.setAttribute('aria-expanded', 'true');
              button.classList.remove('collapsed');
              collapse.classList.add('show');
            }
          });
        });
      });
    }
  };

  const ScrollToTop = {
    init() {
      const button = document.querySelector('[data-scroll-top], .scroll-to-top');
      if (!button) return;

      const toggle = throttle(() => {
        if (window.pageYOffset > 300) {
          button.classList.add('visible');
        } else {
          button.classList.remove('visible');
        }
      }, 100);

      window.addEventListener('scroll', toggle);

      button.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  };

  const CountUp = {
    init() {
      const counters = document.querySelectorAll('[data-count]');
      if (counters.length === 0) return;

      const animate = (el) => {
        const target = parseInt(el.getAttribute('data-count'), 10);
        const duration = parseInt(el.getAttribute('data-duration'), 10) || 2000;
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;

        const update = () => {
          current += increment;
          if (current < target) {
            el.textContent = Math.floor(current);
            requestAnimationFrame(update);
          } else {
            el.textContent = target;
          }
        };

        update();
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && !entry.target.dataset.counted) {
            entry.target.dataset.counted = 'true';
            animate(entry.target);
          }
        });
      }, { threshold: 0.5 });

      counters.forEach(counter => observer.observe(counter));
    }
  };

  const init = () => {
    BurgerMenu.init();
    SmoothScroll.init();
    ActiveMenu.init();
    ScrollSpy.init();
    LazyImages.init();
    FormValidation.init();
    Accordion.init();
    ScrollToTop.init();
    CountUp.init();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
