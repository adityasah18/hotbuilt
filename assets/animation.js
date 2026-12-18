gsap.registerPlugin(ScrollTrigger);

/* ── Helper: Reduced motion & tab visibility ── */
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) {
  document.querySelectorAll(
    '#hbadge,#htitle-left,#bottle-showcase,#htitle-right,#hsub,#hcta,#bottle-dots,#bottle-label'
  ).forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
}

document.addEventListener('visibilitychange', () => {
  document.hidden ? gsap.globalTimeline.pause() : gsap.globalTimeline.resume();
});

/* ── Hero entrance ── */
if (!prefersReducedMotion) {
  gsap.set('#hbadge', { y: 30, opacity: 0 });
  gsap.set('#htitle-left', { x: -40, opacity: 0 });
  gsap.set('#bottle-showcase', { scale: 0.8, y: 40, opacity: 0 });
  gsap.set('#htitle-right', { x: 40, y: 80, opacity: 0 });
  gsap.set(['#hsub', '#hcta', '#bottle-dots', '#bottle-label'], { y: 30, opacity: 0 });

  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .to('#hbadge', { opacity: 1, y: 0, duration: 0.6, delay: 0.3 })
    .to('#htitle-left', { opacity: 1, x: 0, duration: 0.8 }, '-=0.2')
    .to('#bottle-showcase', { opacity: 1, scale: 1, y: 0, duration: 0.9 }, '-=0.7')
    .to('#htitle-right', { opacity: 1, x: 0, duration: 0.8 }, '-=0.8')
    .to('#bottle-label', { opacity: 1, y: 0, duration: 0.5 }, '-=0.3')
    .to('#bottle-dots', { opacity: 1, y: 0, duration: 0.5 }, '-=0.4')
    .to('#hsub', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3')
    .to('#hcta', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3');
}

/* ── Bottle carousel (state + input helpers + GSAP transitions) ── */
const bottleData = [
  { label: 'Red Chilli Sauce',   glow: 'rgba(224,42,42,0.45)' },
  { label: 'Mustard Sauce',      glow: 'rgba(220,180,30,0.45)' },
  { label: 'Green Chilli Sauce', glow: 'rgba(80,200,60,0.45)' },
];
let current = 0;
const slots = document.querySelectorAll('.bottle-slot');
const dots = document.querySelectorAll('.bottle-dot');
const labelEl = document.getElementById('bottle-label');
const glowEl = document.getElementById('hero-glow');
const total = slots.length;

function getClass(i) {
  const d = (i - current + total) % total;
  if (d === 0) return 'active';
  if (d === 1) return 'next';
  if (d === total - 1) return 'prev';
  return 'hidden';
}

function applySlide(idx) {
  current = ((idx % total) + total) % total;
  slots.forEach((s, i) => s.className = 'bottle-slot ' + getClass(i));
  dots.forEach((d, i) => d.classList.toggle('active', i === current));

  gsap.to(labelEl, {
    opacity: 0, y: -8, duration: 0.2,
    onComplete: () => {
      labelEl.textContent = bottleData[current].label;
      gsap.to(labelEl, { opacity: 1, y: 0, duration: 0.3 });
    }
  });

  gsap.to(glowEl, {
    background: `radial-gradient(circle, ${bottleData[current].glow} 50%, transparent 70%)`,
    duration: 0.5
  });
}

slots.forEach((s, i) =>
  s.addEventListener('click', () => applySlide(i === current ? current + 1 : i))
);
dots.forEach(d =>
  d.addEventListener('click', () => applySlide(+d.dataset.index))
);
dots.forEach((d, i) => {
  d.setAttribute('tabindex', '0');
  d.setAttribute('role', 'button');
  d.setAttribute('aria-label', bottleData[i].label);
  d.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applySlide(i); }
  });
});

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') applySlide(current + 1);
  if (e.key === 'ArrowLeft') applySlide(current - 1);
});

let touchStartX = 0;
const showcase = document.getElementById('bottle-showcase');
if (showcase) {
  showcase.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  showcase.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) applySlide(diff > 0 ? current + 1 : current - 1);
  }, { passive: true });
}

let carouselTimer = setInterval(() => applySlide(current + 1), 3500);
if (showcase) {
  showcase.addEventListener('mouseenter', () => clearInterval(carouselTimer));
  showcase.addEventListener('mouseleave', () => {
    carouselTimer = setInterval(() => applySlide(current + 1), 3500);
  });
}

/* ── Floating peppers ── */
document.querySelectorAll('.pepper-bg').forEach((p, i) => {
  gsap.to(p, {
    y: i % 2 === 0 ? -20 : 20,
    x: i % 2 === 0 ? 10 : -10,
    duration: 4 + i,
    repeat: -1, yoyo: true, ease: 'sine.inOut'
  });
});

/* ── Features scroll ── */
gsap.set(['#feat-label', '#feat-title'], { y: 20, opacity: 0 });
ScrollTrigger.create({
  trigger: '#features', start: 'top 80%',
  onEnter: () => {
    gsap.to(['#feat-label', '#feat-title'], { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out' });
    gsap.to(['#c1', '#c2', '#c3', '#c4'], { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, delay: 0.2, ease: 'power3.out' });
  }
});

/* ── Kits scroll + heat meter fill + hover scale ── */
gsap.set(['#kits-label', '#kits-title'], { y: 20, opacity: 0 });
ScrollTrigger.create({
  trigger: '#kits', start: 'top 80%',
  onEnter: () => {
    gsap.to(['#kits-label', '#kits-title'], { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out' });
    gsap.to('.kit-card', { opacity: 1, scale: 1, duration: 0.7, stagger: 0.12, delay: 0.2, ease: 'back.out(1.4)' });
    document.querySelectorAll('.heat-fill').forEach(el => { el.style.width = el.dataset.width; });
  }
});

document.querySelectorAll('.kit-card').forEach(el => {
  el.addEventListener('mouseenter', () => gsap.to(el, { scale: 1.025, duration: 0.3, ease: 'power2.out' }));
  el.addEventListener('mouseleave', () => gsap.to(el, { scale: 1, duration: 0.3, ease: 'power2.out' }));
});

/* ── Process scroll ── */
gsap.set(['#proc-label', '#proc-title'], { y: 20, opacity: 0 });
ScrollTrigger.create({
  trigger: '#process', start: 'top 80%',
  onEnter: () => {
    gsap.to(['#proc-label', '#proc-title'], { opacity: 1, y: 0, duration: 0.6, stagger: 0.15, ease: 'power3.out' });
    gsap.to(['#s1', '#s2', '#s3', '#s4'], { opacity: 1, x: 0, duration: 0.6, stagger: 0.15, delay: 0.2, ease: 'power3.out' });
  }
});

/* ── CTA scroll ── */
gsap.set(['#cta-eyebrow', '#cta-title', '#cta-sub', '#cta-buttons', '#cta-trust'], { y: 30, opacity: 0 });
ScrollTrigger.create({
  trigger: '#cta', start: 'top 80%',
  onEnter: () => {
    gsap.to(['#cta-eyebrow', '#cta-title', '#cta-sub', '#cta-buttons', '#cta-trust'], {
      opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out'
    });
  }
});

/* ── Canvas fire particles + IntersectionObserver / resize helpers ── */
(function () {
  const SECTIONS = ['#features', '#process'];

  SECTIONS.forEach(sel => {
    const section = document.querySelector(sel);
    if (!section) return;

    if (window.getComputedStyle(section).position === 'static')
      section.style.position = 'relative';

    const canvas = document.createElement('canvas');
    canvas.style.cssText =
      'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:0.45;';
    section.insertBefore(canvas, section.firstChild);

    const ctx = canvas.getContext('2d');
    let W, H, particles = [];

    let resizeTimer;
    function resize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        W = canvas.width = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
        spawnParticles();
      }, 150);
    }
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    window.addEventListener('resize', resize, { passive: true });

    function Particle() {
      this.reset = function () {
        this.x = Math.random() * W;
        this.y = H + Math.random() * 40;
        this.vx = (Math.random() - 0.5) * 0.6;
        this.vy = -(0.6 + Math.random() * 1.6);
        this.life = 0;
        this.maxLife = 80 + Math.random() * 120;
        this.size = 1.5 + Math.random() * 3.5;
        this.wobble = Math.random() * Math.PI * 2;
        this.wobbleSpeed = 0.04 + Math.random() * 0.04;
      };
      this.reset();
      this.y = H - Math.random() * H;
      this.life = Math.random() * this.maxLife;
    }

    function spawnParticles() {
      const count = Math.max(30, Math.floor((W * H) / 60000));
      particles = Array.from({ length: count }, () => new Particle());
    }
    spawnParticles();

    function update(p) {
      p.life++;
      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.35;
      p.y += p.vy;
      p.vy *= 0.995;
      if (p.life >= p.maxLife || p.y < -10) p.reset();
    }

    function draw(p) {
      const t = p.life / p.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;

      let r, g, b;
      if (t < 0.25) {
        r = 255; g = 220 + (1 - t / 0.25) * 35 | 0; b = 180 + (1 - t / 0.25) * 75 | 0;
      } else if (t < 0.55) {
        const f = (t - 0.25) / 0.30;
        r = 255; g = (220 - f * 120) | 0; b = Math.max(0, (180 - f * 180) | 0);
      } else {
        const f = (t - 0.55) / 0.45;
        r = (255 - f * 80) | 0; g = Math.max(0, (100 - f * 100) | 0); b = 0;
      }

      const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * (1 + (1 - t)));
      grad.addColorStop(0, `rgba(${r},${g},${b},${alpha * 0.9})`);
      grad.addColorStop(0.4, `rgba(${r},${Math.max(0, g - 40)},0,${alpha * 0.55})`);
      grad.addColorStop(1, `rgba(${r},0,0,0)`);

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.2 + (1 - t) * 0.6), 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }

    let rafId;
    function loop() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(p => { update(p); draw(p); });
      rafId = requestAnimationFrame(loop);
    }

    window.addEventListener('beforeunload', () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { if (!rafId) loop(); }
        else { cancelAnimationFrame(rafId); rafId = null; }
      });
    }, { rootMargin: '200px' });
    observer.observe(section);
  });
})();