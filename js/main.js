// Day / Night Mode Toggle with smooth animated transition & localStorage persistence
const themeToggle = document.getElementById('themeToggle');
const navbarLogo = document.getElementById('navbarLogo');
let themeTransitionTimer;

function syncThemeUI() {
  const isDay = document.documentElement.classList.contains('light');
  if (navbarLogo) {
    navbarLogo.src = isDay ? 'assets/logo.webp' : 'assets/logowhite.webp';
  }
  if (themeToggle) {
    themeToggle.setAttribute('aria-pressed', String(isDay));
    themeToggle.setAttribute('aria-label', isDay ? 'Switch to night mode' : 'Switch to day mode');
    themeToggle.setAttribute('title', isDay ? 'Switch to Night Mode' : 'Switch to Day Mode');
  }
}

syncThemeUI();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    document.documentElement.classList.add('theme-transitioning');
    const isDay = document.documentElement.classList.toggle('light');
    try {
      localStorage.setItem('theme', isDay ? 'light' : 'dark');
    } catch (e) {}
    syncThemeUI();
    clearTimeout(themeTransitionTimer);
    themeTransitionTimer = setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 650);
  });
}

// Mobile navigation toggle
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', () => {
    const isHidden = mobileMenu.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

// Year in footer
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Scroll reveal & skill bar animation
const revealObserver = window.IntersectionObserver && new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('.skill-bar').forEach((bar) => {
        bar.style.width = bar.dataset.width || '0%';
      });
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => revealObserver ? revealObserver.observe(el) : el.classList.add("visible"));

// Scroll-drawn timeline progress line
const timelineWrapper = document.querySelector('.timeline-wrapper');
const timelineProgress = document.getElementById('timelineProgress');
window.addEventListener('scroll', () => {
  if (!timelineWrapper || !timelineProgress) return;
  const rect = timelineWrapper.getBoundingClientRect();
  const viewH = window.innerHeight;
  const progress = Math.min(1, Math.max(0, (viewH * 0.75 - rect.top) / rect.height));
  timelineProgress.style.height = `${progress * 100}%`;
});

// Seamless infinite slider loop for SEO Tools marquee (clones once with aria-hidden and non-heading tags for clean SEO)
document.querySelectorAll('.tools-marquee-track').forEach((track) => {
  const group = track.querySelector('.tools-marquee-group');
  if (!group) return;
  const clone = group.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  clone.querySelectorAll('h3').forEach((heading) => {
    const label = document.createElement('div');
    label.className = heading.className;
    label.textContent = heading.textContent;
    heading.replaceWith(label);
  });
  track.appendChild(clone);
});

// Project filter tabs
const filterMotion = window.matchMedia('(prefers-reduced-motion: no-preference)');
const filterAnimations = new Map();
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');
filterBtns.forEach((btn) => {
  btn.setAttribute('aria-pressed', btn.classList.contains('active'));
  btn.addEventListener('click', () => {
    if (btn.classList.contains('active')) return;
    filterAnimations.forEach(animation => animation.cancel());
    filterAnimations.clear();
    let position = 0;
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    filterBtns.forEach(item => item.setAttribute('aria-pressed', item === btn));
    const filter = btn.dataset.filter;
    projectCards.forEach((card) => {
      const cats = (card.dataset.category || '').split(' ');
      if (filter === 'all' || cats.includes(filter)) {
        card.classList.remove('hidden');
        if (filterMotion.matches && card.animate) {
          const animation = card.animate([
            {opacity: 0, translate: '0 10px'},
            {opacity: 1, translate: '0 0'}
          ], {duration: 280, delay: position++ * 40, easing: 'ease-out', fill: 'backwards'});
          filterAnimations.set(card, animation);
          animation.onfinish = () => filterAnimations.delete(card);
        }
      } else {
        card.classList.add('hidden');
      }
    });
  });
});

// Project detail modal
const projectModal = document.getElementById('projectModal');
const modalIndustry = document.getElementById('modalIndustry');
const modalTitle = document.getElementById('modalTitle');
const modalDesc = document.getElementById('modalDesc');
const modalList = document.getElementById('modalList');
const modalClose = document.getElementById('modalClose');
const modalCta = document.getElementById('modalCta');
const serviceSelect = document.getElementById('service');

let modalTrigger;
function closeProjectModal() {
  if (!projectModal || projectModal.classList.contains('hidden')) return;
  modalTrigger?.focus({preventScroll:true});
  projectModal.classList.add('hidden');
  projectModal.classList.remove('flex');
  document.body.style.overflow = '';
}

document.querySelectorAll('.view-project-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.project-card');
    if (!card || !projectModal) return;

    modalIndustry.textContent = card.dataset.industry || '';
    modalTitle.textContent = card.dataset.title || '';
    modalDesc.textContent = card.dataset.description || '';

    const items = (card.dataset.contributions || '').split('|').filter(Boolean);
    modalList.innerHTML = items
      .map((item) => `<li class="flex items-start gap-2.5"><span class="w-1.5 h-1.5 rounded-full bg-royal-400 mt-2 shrink-0"></span><span>${item}</span></li>`)
      .join('');

    if (modalCta) {
      modalCta.dataset.service = card.dataset.service || '';
    }

    projectModal.classList.remove('hidden');
    projectModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    modalTrigger = btn;
    modalClose.focus();
  });
});

if (modalClose) {
  modalClose.addEventListener('click', closeProjectModal);
}
if (projectModal) {
  projectModal.addEventListener('click', (e) => {
    if (e.target === projectModal) closeProjectModal();
  });
}
if (modalCta) {
  modalCta.addEventListener('click', () => {
    if (serviceSelect && modalCta.dataset.service) {
      serviceSelect.value = modalCta.dataset.service;
    }
    closeProjectModal();
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProjectModal();
    if (!mobileMenu.classList.contains('hidden')) {
      menuBtn.click();
      menuBtn.focus();
    }
  }
  if (e.key === 'Tab' && !projectModal.classList.contains('hidden')) {
    e.preventDefault();
    (document.activeElement === modalClose ? modalCta : modalClose).focus();
  }
});

// Toast helper
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 2800);
}

// Click-to-copy contact helper
window.copyText = function (text, message) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast(message)).catch(() => showToast(text));
  } else {
    showToast(text);
  }
};

// Prepare a draft locally. Only the visitor's mail app can send it.
const contactForm = document.getElementById('contactForm');
document.querySelectorAll('.blog-card a[href="#contact"]').forEach(link => {
  link.addEventListener('click', () => {
    const field = contactForm.elements.message;
    const request = 'Please send me the guide: ' + link.closest('article').querySelector('h3').textContent.trim();
    if (!field.value.includes(request)) field.value = [field.value.trim(), request].filter(Boolean).join('\n');
  });
});
contactForm.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(contactForm);
  const subject = 'SEO enquiry: ' + (values.get('service') || 'General');
  const body = ['Name: ' + values.get('name'), 'Email: ' + values.get('email'),
    'Website: ' + (values.get('website') || '—'), '', values.get('message')].join('\r\n');
  showToast('Send the draft in your mail app. If it doesn’t open, email info@sagartamang1.com.np.');
  window.location.href = contactForm.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
});

// =========================================================
// Interactive Himalayan Night Sky Canvas + Shooting Stars
// =========================================================
(function initSkyCanvas() {
  const canvas = document.getElementById('skyCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let shootingStars = [];
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;
  let rafId = null;

  function buildStars() {
    const count = Math.min(180, Math.max(75, Math.floor((width * height) / 11000)));
    stars = Array.from({ length: count }, () => {
      const depth = 0.25 + Math.random() * 0.85;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (0.45 + Math.random() * 1.35) * depth,
        depth,
        alpha: 0.25 + Math.random() * 0.65,
        speed: 0.008 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        tint: Math.random() > 0.72 ? '#93c5fd' : Math.random() > 0.85 ? '#7dd3fc' : '#ffffff',
      };
    });
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
    if (prefersReducedMotion) render(0);
  }

  function spawnShootingStar() {
    if (document.documentElement.classList.contains('light')) return;
    if (shootingStars.length >= 2) return;
    const startX = width * (0.2 + Math.random() * 0.65);
    const startY = height * (0.04 + Math.random() * 0.28);
    const angle = (Math.PI / 6) + Math.random() * 0.25;
    const speed = 9 + Math.random() * 6;
    shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len: 75 + Math.random() * 55,
      life: 0,
      maxLife: 36 + Math.random() * 18,
    });
  }

  function render(time) {
    const isDay = document.documentElement.classList.contains('light');
    if (isDay) {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    ctx.clearRect(0, 0, width, height);
    mouseX += (targetMouseX - mouseX) * 0.04;
    mouseY += (targetMouseY - mouseY) * 0.04;
    const scrollOffset = window.scrollY * 0.06;

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = prefersReducedMotion ? 1 : 0.55 + 0.45 * Math.sin(time * s.speed * 0.06 + s.phase);
      let sx = (s.x + mouseX * 18 * s.depth) % width;
      let sy = (s.y - scrollOffset * s.depth + mouseY * 14 * s.depth) % height;
      if (sx < 0) sx += width;
      if (sy < 0) sy += height;

      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.globalAlpha = Math.min(1, s.alpha * twinkle);
      ctx.fillStyle = s.tint;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (!prefersReducedMotion) {
      if (Math.random() < 0.0055) spawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life += 1;
        const progress = st.life / st.maxLife;
        const alpha = Math.sin(progress * Math.PI) * 0.9;
        const tailX = st.x - (st.vx / 12) * st.len;
        const tailY = st.y - (st.vy / 12) * st.len;

        const grad = ctx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(224, 242, 254, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.35, `rgba(96, 165, 250, ${(alpha * 0.6).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(37, 99, 235, 0)');

        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(tailX, tailY);
        ctx.stroke();

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1);
        }
      }
    }
  }

  function loop(time) {
    if (!document.hidden) {
      render(time);
    }
    rafId = requestAnimationFrame(loop);
  }

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / Math.max(1, width) - 0.5) * 2;
    targetMouseY = (e.clientY / Math.max(1, height) - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('resize', resize, { passive: true });
  resize();
  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(loop);
  }
})();

// =========================================================
// Hero Mountain Ridges Scroll Parallax
// =========================================================
(function initRidgeParallax() {
  const ridgeBack = document.getElementById('ridgeBackWrap');
  const ridgeFront = document.getElementById('ridgeFrontWrap');
  if (!ridgeBack && !ridgeFront) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('scroll', () => {
    const y = Math.min(window.scrollY, 700);
    if (ridgeBack) ridgeBack.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0)`;
    if (ridgeFront) ridgeFront.style.transform = `translate3d(0, ${(y * 0.06).toFixed(1)}px, 0)`;
  }, { passive: true });
})();

// =========================================================
// Card Cursor Spotlight Glow
// =========================================================
document.querySelectorAll('.service-card, .project-card, .blog-card, #skills article').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });
});
