/* ═══════════════════════════════════════════════════
   LIV TECNOLOGIA — script.js
   Neural canvas, scroll reveals, counter, navbar
═══════════════════════════════════════════════════ */

'use strict';

// ── 1. NEURAL CANVAS ──────────────────────────────
(function initNeuralCanvas() {
  const canvas = document.getElementById('neural-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const GOLD = '200,169,81';
  const COUNT = 55;
  const LINK_DIST = 160;
  let W, H, particles = [];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function makeParticle() {
    return {
      x:  Math.random() * W,
      y:  Math.random() * H,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r:  Math.random() * 1.8 + 0.6,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: COUNT }, makeParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // update & draw dots
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${GOLD},0.45)`;
      ctx.fill();
    });

    // draw links
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d  = Math.hypot(dx, dy);
        if (d < LINK_DIST) {
          const a = (1 - d / LINK_DIST) * 0.28;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${GOLD},${a})`;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }

  init();
  draw();
  window.addEventListener('resize', () => { resize(); });
})();


// ── 2. NAVBAR SCROLL + HAMBURGER ──────────────────
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('navbar-nav');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  if (hamburger && nav) {
    hamburger.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open);
      // animate bars
      const bars = hamburger.querySelectorAll('span');
      if (open) {
        bars[0].style.transform = 'translateY(7px) rotate(45deg)';
        bars[1].style.opacity = '0';
        bars[2].style.transform = 'translateY(-7px) rotate(-45deg)';
      } else {
        bars.forEach(b => { b.style.transform = ''; b.style.opacity = ''; });
      }
    });

    // close on link click
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        hamburger.setAttribute('aria-expanded', false);
        hamburger.querySelectorAll('span').forEach(b => {
          b.style.transform = ''; b.style.opacity = '';
        });
      });
    });
  }
})();


// ── 3. SCROLL REVEAL ─────────────────────────────
(function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (!els.length) return;

  // apply stagger delays
  els.forEach(el => {
    const delay = el.dataset.delay || 0;
    el.style.transitionDelay = `${delay}ms`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
})();


// ── 4. COUNTER ANIMATION ──────────────────────────
(function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const animate = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1800;
    const start = performance.now();

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // ease out quart
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animate(e.target);
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => observer.observe(c));
})();


// ── 5. ACTIVE NAV LINK ON SCROLL ─────────────────
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const links = document.querySelectorAll('.navbar__link');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.navbar__link[href="#${e.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(s => observer.observe(s));
})();


// ── 6. DIAGNOSTIC MODAL & FORM ──────────────────────
(function initDiagModal() {
  const openBtns = document.querySelectorAll('.open-diag-modal');
  const modal = document.getElementById('diag-modal');
  if (!modal) return;

  const closeBtn = document.getElementById('diag-modal-close');
  const overlay = document.getElementById('diag-modal-overlay');
  
  const openModal = (e) => {
    if (e) e.preventDefault();
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };
  
  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
  };

  openBtns.forEach(btn => btn.addEventListener('click', openModal));
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (overlay) overlay.addEventListener('click', closeModal);
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

  // Form submission handling
  const form = document.getElementById('diag-form');
  if (!form) return;

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const btn = form.querySelector('.modal-submit');
    const originalText = btn.textContent;

    // show loading state
    btn.textContent = 'Enviando...';
    btn.style.opacity = '0.7';
    btn.disabled = true;

    // simulate API call
    setTimeout(() => {
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.textContent = originalText;

      // success message (replace the form inner HTML)
      form.innerHTML = `
        <div style="text-align:center;padding:2rem 1rem;">
          <div style="width:64px;height:64px;background:#f0faeb;border:2px solid #a3d789;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1.5rem;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#5cb85c" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <h3 style="font-family:'Playfair Display',serif;color:#222;font-size:1.4rem;margin-bottom:0.75rem;">Diagnóstico Solicitado!</h3>
          <p style="color:#666;font-size:0.95rem;line-height:1.6;">Recebemos seus dados. Um de nossos consultores entrará em contato em até 1 dia útil.<br>Obrigado pelo interesse na Liv Tecnologia.</p>
        </div>
      `;
    }, 1800);
  });
})();


// ── 7. SMOOTH SCROLL OFFSET (compensate fixed navbar) ──
document.querySelectorAll('a[href^="#"]:not(.open-diag-modal)').forEach(a => {
  a.addEventListener('click', function(e) {
    const href = this.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 72;
    const top  = target.getBoundingClientRect().top + window.scrollY - navH - 8;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

// ── 8. VIDEO MODAL ──────────────────────
(function initVideoModal() {
  const btn = document.querySelector('.btn--play');
  const modal = document.getElementById('video-modal');
  if (!btn || !modal) return;

  const closeBtn = document.getElementById('video-modal-close-btn');
  const overlay = document.getElementById('video-modal-close');
  const iframe = document.getElementById('youtube-player');
  
  // YouTube video ID (Using a beautiful AI/Tech abstract video as placeholder)
  // ID do video placeholder: um abstract digital tech bem elegante
  const videoId = 'e9wX0H4aKx4'; 
  
  const openModal = () => {
    iframe.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  };
  
  const closeModal = () => {
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(() => { iframe.src = ''; }, 400); // stop audio & video when modal fades out
  };

  btn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', closeModal);
  
  // Fechar com tecla Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });
})();
