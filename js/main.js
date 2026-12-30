// Day / Night Mode Toggle with smooth animated transition & localStorage persistence
const themeToggle = document.getElementById('themeToggle');
const navbarLogo = document.getElementById('navbarLogo');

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
    const isDay = document.documentElement.classList.toggle('light');
    try {
      localStorage.setItem('theme', isDay ? 'light' : 'dark');
    } catch (e) {}
    syncThemeUI();
  });
}

// Let the browser handle anchors, history and scrolling.
const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
function setMenu(open) {
  mobileMenu.classList.toggle('hidden', !open);
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn.addEventListener('click', () => setMenu(mobileMenu.classList.contains('hidden')));
document.addEventListener('click', event => {
  if (!mobileMenu.classList.contains('hidden') && !menuBtn.contains(event.target) &&
      (!mobileMenu.contains(event.target) || event.target.closest('a'))) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!mobileMenu.classList.contains('hidden') && !event.target.closest('header')) setMenu(false);
});
matchMedia('(min-width:1024px)').addEventListener('change', () => setMenu(false));

// Year in footer
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const easing = 'cubic-bezier(.22,1,.36,1)';
const motion = (element, frames, duration, delay = 0) => {
  if (!reduced.matches && element.animate) {
    element.animate(frames, { duration, delay, easing, fill: 'backwards' });
  }
};

// Read the existing copy, keeping the final figure available to screen readers.
function countUp(label) {
  const final = label.textContent;
  const target = parseInt(final, 10);
  if (!Number.isFinite(target) || reduced.matches) return;
  const number = document.createElement('span');
  const accessible = document.createElement('span');
  accessible.className = 'sr-only';
  accessible.textContent = final;
  number.setAttribute('aria-hidden', 'true');
  number.textContent = final;
  label.replaceChildren(accessible, number);
  const start = performance.now();
  function tick(now) {
    const fraction = Math.max(0, Math.min(1, (now - start) / 1100));
    if (fraction === 1 || reduced.matches) {
      label.textContent = final;
      return;
    }
    const value = Math.floor(target * (1 - (1 - fraction) ** 2));
    const next = final.replace(/^\d+/, value);
    if (number.textContent !== next) number.firstChild.data = next;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

function enter(el, delay) {
  if (reduced.matches || el.contains(document.activeElement)) return;
  const distance = innerWidth < 768 ? 7 : 14;
  motion(el, [{opacity: 0, translate: '0 ' + distance + 'px'}, {opacity: 1, translate: '0 0'}], 560, delay);

}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    const rows = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      observer.unobserve(el);
      if (el.matches('#trust-signals .text-2xl')) {
        countUp(el);
        continue;
      }
      const row = Math.round(entry.boundingClientRect.top);
      const index = rows.get(row) || 0;
      rows.set(row, index + 1);
      enter(el, Math.min(index, 3) * 65);
    }
  }, {rootMargin:'0px 0px -4% 0px'});
  document.querySelectorAll('.reveal:not(#home *), #trust-signals .text-2xl').forEach(el => {
    if (el.matches('#trust-signals .trust-signals-grid, #process .approach-steps')) {
      for (const item of el.children) observer.observe(item);
    } else observer.observe(el);
  });
}

// Batch geometry reads before updating the sticky header and timeline.
const navLinks = [...document.querySelectorAll('header a[href^="#"]')];
const destinations = [...document.querySelectorAll('main section[id]')].filter(section =>
  navLinks.some(link => link.hash === '#' + section.id));
const progress = document.getElementById('readingProgress');
const timeline = document.querySelector('.timeline-wrapper');
const line = document.getElementById('timelineProgress');
const backTop = document.getElementById('backTop');
let activeId, pending = false;
function updatePage() {
  pending = false;
  const end = document.documentElement.scrollHeight - innerHeight;
  const fraction = Math.max(0, Math.min(1, scrollY / Math.max(1, end)));
  if (timeline && line) {
    const bounds = timeline.getBoundingClientRect();
    const amount = Math.max(0, Math.min(1, (innerHeight * .75 - bounds.top) / Math.max(1, bounds.height)));
    line.style.transform = 'scaleY(' + amount + ')';
  }
  const current = destinations.filter(section => section.getBoundingClientRect().top <= 70 + innerHeight * .22).pop();
  const id = fraction >= .999 ? 'contact' : current?.id;
  if (activeId !== id) {
    activeId = id;
    navLinks.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  progress.style.transform = 'scaleX(' + fraction + ')';
  const hide = scrollY < innerHeight * .85;
  if (backTop.hidden !== hide) backTop.hidden = hide;
}
function queuePageUpdate() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(updatePage);
  }
}
window.addEventListener('scroll', queuePageUpdate, {passive:true});
window.addEventListener('resize', queuePageUpdate);
window.addEventListener('pageshow', queuePageUpdate);
if ('ResizeObserver' in window) new ResizeObserver(queuePageUpdate).observe(document.body);
updatePage();
reduced.addEventListener('change', () => {
  if (reduced.matches) document.getAnimations?.().forEach(a => {
    if (a.constructor.name === 'Animation') a.cancel();
  });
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

// HyperUI-based interactive progress stepper for How I Approach SEO
(function initApproachStepper() {
  const stepper = document.querySelector('.approach-stepper');
  if (!stepper) return;
  const items = [...stepper.querySelectorAll('.approach-step')];
  const statusEl = document.getElementById('approachStatus');
  const percentEl = document.getElementById('approachPercent');
  const barEl = document.getElementById('approachProgressBar');
  const fillEl = document.getElementById('approachProgressFill');
  const railFillEl = document.getElementById('approachRailFill');
  const prevBtn = document.getElementById('approachPrev');
  const nextBtn = document.getElementById('approachNext');
  const total = items.length;
  let current = 1;

  function setStep(step) {
    current = Math.max(1, Math.min(total, step));
    const pct = Math.round((current / total) * 100);
    const railPct = total > 1 ? Math.round(((current - 1) / (total - 1)) * 100) : 100;
    const activeItem = items[current - 1];
    const title = activeItem?.dataset.title || '';

    items.forEach((item, idx) => {
      const n = idx + 1;
      const btn = item.querySelector('.approach-step-btn');
      item.classList.remove('is-complete');
      item.classList.toggle('is-active', n === current);
      if (btn) {
        if (n === current) btn.setAttribute('aria-current', 'step');
        else btn.removeAttribute('aria-current');
      }
    });

    stepper.dataset.activeStep = String(current);
    if (statusEl) statusEl.textContent = `Step ${current}/${total} — ${title}`;
    if (percentEl) percentEl.textContent = `${pct}%`;
    if (barEl) barEl.setAttribute('aria-valuenow', String(current));
    if (fillEl) fillEl.style.width = `${pct}%`;
    if (railFillEl) railFillEl.style.width = `${railPct}%`;
    if (prevBtn) prevBtn.disabled = current === 1;
    if (nextBtn) nextBtn.disabled = current === total;
  }

  items.forEach((item, idx) => {
    const btn = item.querySelector('.approach-step-btn');
    if (btn) btn.addEventListener('click', () => setStep(idx + 1));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => setStep(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setStep(current + 1));
  setStep(1);
})();

// All nine controls address projects, including cards sharing the last viewport.
(function initProjectsSlider() {
  const track = document.getElementById('projectsTrack');
  const slides = [...track.querySelectorAll('.project-slide')];
  const prev = document.getElementById('projectsPrev');
  const next = document.getElementById('projectsNext');
  const counter = document.getElementById('projectsCounter');
  const fill = document.getElementById('projectsProgressFill');
  const group = document.getElementById('projectsDots');
  const last = slides.length - 1;
  const pad = n => String(n).padStart(2, '0');
  let current = -1;
  let target = null;
  let drag = null;
  const dots = slides.map((slide, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'projects-dot';
    dot.setAttribute('aria-label', 'Go to project ' + (index + 1) + ', ' + slide.dataset.title);
    dot.setAttribute('aria-controls', slide.id);
    dot.addEventListener('click', () => select(index));
    group.append(dot);
    return dot;
  });

  function update(index) {
    if (index === current) return;
    current = index;
    prev.disabled = current === 0;
    next.disabled = current === last;
    counter.textContent = pad(current + 1) + ' / ' + pad(slides.length);
    fill.style.width = (current + 1) * 100 / slides.length + '%';
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
      dot.setAttribute('aria-pressed', String(i === current));
      dot.tabIndex = i === current ? 0 : -1;
    });
  }

  function select(index) {
    update(Math.max(0, Math.min(index, last)));
    const left = slides[current].offsetLeft - slides[0].offsetLeft;
    target = Math.min(left, track.scrollWidth - track.clientWidth);
    track.scrollTo({left: target, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
  function manual() { target = null; }
  function sync() {
    if (target !== null || drag) return;
    const step = slides[1].offsetLeft - slides[0].offsetLeft;
    const atEnd = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    update(atEnd ? last : Math.max(0, Math.min(last, Math.round(track.scrollLeft / step))));
  }
  prev.addEventListener('click', () => select(current - 1));
  next.addEventListener('click', () => select(current + 1));
  function onKey(event) {
    const keys = {ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: last};
    if (!Object.hasOwn(keys, event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    select(keys[event.key]);
    if (group.contains(event.target)) dots[current].focus({preventScroll:true});
    else if (event.target !== track) slides[current].querySelector('a').focus({preventScroll:true});
  }
  track.addEventListener('keydown', onKey);
  group.addEventListener('keydown', onKey);
  track.addEventListener('focusin', event => {
    const index = slides.indexOf(event.target.closest('.project-slide'));
    if (index >= 0 && index !== current) select(index);
  });
  track.addEventListener('wheel', event => {
    if (event.deltaX || event.shiftKey) manual();
  }, {passive:true});
  track.addEventListener('scroll', sync, {passive:true});
  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    manual();
    if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return;
    drag = {id:e.pointerId, x:e.clientX, left:track.scrollLeft};
    track.setPointerCapture(e.pointerId);
    track.classList.add('is-dragging');
  });
  track.addEventListener('pointermove', e => {
    if (drag?.id === e.pointerId) track.scrollLeft = drag.left + drag.x - e.clientX;
  });
  track.addEventListener('lostpointercapture', e => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    track.classList.remove('is-dragging');
    sync();
  });
  update(0);
  window.addEventListener('resize', () => select(current));
  window.addEventListener('pageshow', sync);
})();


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
  document.querySelectorAll('body > header, body > main, body > footer, #backTop, .sr-only[href]').forEach(el => el.inert = false);
  modalTrigger?.focus({preventScroll:true});
  projectModal.classList.add('hidden');
  projectModal.classList.remove('flex');
  document.body.style.overflow = '';
}

document.querySelectorAll('.view-project-btn').forEach((btn) => {
  btn.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const card = btn.closest('.project-card');
    if (!card || !projectModal) return;
    event.preventDefault();

    modalIndustry.textContent = card.dataset.industry || '';
    modalTitle.textContent = card.dataset.title || '';
    modalDesc.textContent = card.dataset.description || '';

    const items = (card.dataset.contributions || '').split('|').filter(Boolean);
    modalList.replaceChildren(...items.map(item => {
      const li = document.createElement('li');
      li.className = 'flex items-start gap-2.5';
      const bullet = document.createElement('span');
      bullet.className = 'w-1.5 h-1.5 rounded-full bg-royal-400 mt-2 shrink-0';
      const text = document.createElement('span');
      text.textContent = item;
      li.append(bullet, text);
      return li;
    }));

    if (modalCta) {
      modalCta.dataset.service = card.dataset.service || '';
    }

    projectModal.classList.remove('hidden');
    projectModal.classList.add('flex');
    document.body.style.overflow = 'hidden';
    document.querySelectorAll('body > header, body > main, body > footer, #backTop, .sr-only[href]').forEach(el => el.inert = true);
    modalTrigger = btn;
    projectModal.firstElementChild.scrollTop = 0;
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
      updateRequirements();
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
function showToast(msg, error = false) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.classList.toggle('toast-error', error);
  toast.textContent = msg;
  toast.classList.remove('translate-y-20', 'opacity-0');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add('translate-y-20', 'opacity-0');
  }, msg.length > 55 ? 7500 : 3000);
}

// Click-to-copy contact helper
window.copyText = function (text, message) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => showToast(message)).catch(() => showToast(text));
  } else {
    showToast(text);
  }
};

// The existing mail draft remains available offline and on static-only hosts.
const contactForm = document.getElementById('contactForm');
const submit = contactForm.querySelector('[type="submit"]');
const website = contactForm.elements.website;
let direct = false;
function updateRequirements() {
  website.required = serviceSelect.value === 'SEO Audit';
  website.setCustomValidity(website.value && !/^https?:\/\//i.test(website.value)
    ? 'Please enter a website starting with https:// or http://.' : '');
}
serviceSelect.addEventListener('change', updateRequirements);
website.addEventListener('input', updateRequirements);
updateRequirements();
document.querySelectorAll('[data-audit-cta]').forEach(cta => {
  cta.addEventListener('click', () => {
    serviceSelect.value = 'SEO Audit';
    updateRequirements();
  });
});
function useDraft() {
  direct = false;
  submit.firstChild.data = 'Open Email Draft ';
}
if (location.protocol === 'https:' || location.hostname === 'localhost') {
  fetch('/api/contact', {cache:'no-store'}).then(async response => {
    if (response.ok && (await response.json()).message === 'ready' && !submit.disabled) {
      direct = true;
      submit.firstChild.data = 'Send Request ';
    }
  }).catch(useDraft);
}
contactForm.addEventListener('invalid', event => {
  if (event.target === contactForm.querySelector(':invalid')) {
    showToast(event.target.labels[0].textContent + ' â€” ' + event.target.validationMessage, true);
  }
}, true);
contactForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  const fields = Object.fromEntries(new FormData(contactForm));
  if (!fields.message.trim() || !fields.name.trim()) {
    showToast('Please enter your name, service and target location.', true);
    contactForm.elements[fields.name.trim() ? 'message' : 'name'].focus();
    return;
  }
  submit.disabled = true;
  submit.setAttribute('aria-busy', 'true');
  try {
    if (direct) {
      const response = await fetch('/api/contact', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify(fields), signal:AbortSignal.timeout(12000)
      });
      if (response.status === 429) return showToast('Please wait a minute before trying again.', true);
      if (response.status === 422) return showToast('Please check your website and contact details.', true);
      if (!response.ok || (await response.json()).message !== 'accepted') throw Error('Delivery not confirmed');
      showToast('Your request was accepted for delivery.');
    } else {
      const subject = 'SEO enquiry: ' + fields.service;
      const body = ['Name: ' + fields.name, 'Email: ' + fields.email,
        'Website: ' + fields.website, '', fields.message].join('\r\n');
      window.location.href = contactForm.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      showToast('Send the draft in your mail app. If it doesnâ€™t open, email info@sagartamang1.com.np.');
    }
  } catch {
    useDraft();
    showToast('Delivery could not be confirmed. Your details are saved in the form. Use Open Email Draft to send manually.', true);
  } finally {
    submit.disabled = false;
    submit.removeAttribute('aria-busy');
  }
});


// =========================================================
// Interactive Himalayan Night Sky Canvas + Shooting Stars
// =========================================================
(function initSkyCanvas() {
  const canvas = document.getElementById('skyCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const stillSky = () => reduced.matches || innerWidth < 768;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let stars = [];
  let shootingStars = [];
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
    dpr = Math.min(window.devicePixelRatio || 1, innerWidth < 768 ? 1 : 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();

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
    const still = stillSky();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const twinkle = still ? 1 : 0.55 + 0.45 * Math.sin(time * s.speed * 0.06 + s.phase);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.globalAlpha = Math.min(1, s.alpha * twinkle);
      ctx.fillStyle = s.tint;
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (!still) {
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

  // Keep the same sky, with a single static frame on small screens.
  let previous = 0;
  function loop(time) {
    if (time - previous >= 32) {
      render(time);
      previous = time;
    }
    rafId = requestAnimationFrame(loop);
  }
  function syncSky() {
    cancelAnimationFrame(rafId);
    if (document.hidden || document.documentElement.classList.contains('light')) return;
    render(performance.now());
    if (!stillSky()) rafId = requestAnimationFrame(loop);
  }
  window.addEventListener('resize', () => { resize(); syncSky(); }, { passive: true });
  document.addEventListener('visibilitychange', syncSky);
  reduced.addEventListener('change', syncSky);
  themeToggle.addEventListener('click', syncSky);
  resize();
  syncSky();
})();

// Card Cursor Spotlight Glow
// =========================================================
document.querySelectorAll('.service-card, .project-card').forEach((card) => {
  card.addEventListener('pointermove', (e) => {
    if (reduced.matches || e.pointerType !== 'mouse') return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, { passive: true });
});
