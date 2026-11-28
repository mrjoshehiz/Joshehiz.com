const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');

const about = document.querySelector('.about-copy');
if (about && motion.matches && 'IntersectionObserver' in window) {
  const words = about.textContent.trim().split(/\s+/);
  const content = document.createDocumentFragment();
  words.forEach((word, index) => {
    const span = document.createElement('span');
    span.textContent = word;
    span.style.setProperty('--word-delay', 320 + index * 55 + 'ms');
    content.append(span, index < words.length - 1 ? ' ' : '');
  });
  about.replaceChildren(content);
}

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('on-screen');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.13 });

  const sections = document.querySelectorAll('.section-head, .film, .about-inner, .about-copy, .projects-heading, .services-panel h2, .service-list > div');
  sections.forEach((section) => reveal.observe(section));
}

const strip = document.querySelector('.motion-strip');
const stage = document.querySelector('.studio-stage');
if (motion.matches && strip && stage) {
  let frame = 0;
  let lastTime = 0;
  let currentX = 0;
  let currentY = 0;
  let currentStrip = 0;
  let targetX = 0;
  let targetY = 0;
  let targetStrip = 0;

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function animate(time) {
    const dt = lastTime ? Math.min(40, time - lastTime) : 16;
    const blend = 1 - Math.exp(-dt / 116);
    lastTime = time;
    currentX += (targetX - currentX) * blend;
    currentY += (targetY - currentY) * blend;
    currentStrip += (targetStrip - currentStrip) * blend;
    stage.style.setProperty('--camera-x', currentX.toFixed(2) + 'px');
    stage.style.setProperty('--camera-y', currentY.toFixed(2) + 'px');
    strip.style.setProperty('--strip-shift', currentStrip.toFixed(2) + 'px');
    frame = 0;
    if (Math.abs(targetX - currentX) + Math.abs(targetY - currentY) + Math.abs(targetStrip - currentStrip) > .08) {
      schedule();
    } else {
      lastTime = 0;
    }
  }

  function updateStrip() {
    const box = strip.getBoundingClientRect();
    targetStrip = Math.max(0, Math.min(220, (innerHeight - box.top) * .22));
    schedule();
  }

  function resetCamera() {
    targetX = 0;
    targetY = 0;
    schedule();
  }

  window.addEventListener('scroll', updateStrip, { passive: true });
  window.addEventListener('resize', updateStrip, { passive: true });
  if (window.matchMedia('(pointer: fine)').matches) {
    stage.addEventListener('pointermove', (event) => {
      const bounds = stage.getBoundingClientRect();
      targetX = ((event.clientX - bounds.left) / bounds.width - .5) * 26;
      targetY = ((event.clientY - bounds.top) / bounds.height - .5) * 18;
      schedule();
    });
    stage.addEventListener('pointerleave', resetCamera);
  }
  updateStrip();
}

function updateMotionPreference() {
  document.documentElement.dataset.motion = motion.matches ? 'on' : 'off';
}
updateMotionPreference();
motion.addEventListener('change', updateMotionPreference);

const contact = document.querySelector('#contact-panel');
if (contact && typeof contact.showModal === 'function') {
  const email = contact.querySelector('#contact-email');
  const status = contact.querySelector('.contact-status');
  const copy = contact.querySelector('#copy-email');

  document.querySelectorAll('[data-contact]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      status.textContent = '';
      contact.showModal();
    });
  });

  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email.value);
      status.textContent = 'Email copied.';
    } catch {
      email.focus();
      email.select();
      status.textContent = 'Email selected. Use Copy on your device.';
    }
  });
}

const showreel = document.querySelector('#showreel-dialog');
const showreelTrigger = document.querySelector('[data-showreel]');
if (showreel && showreelTrigger && typeof showreel.showModal === 'function') {
  const player = showreel.querySelector('video');
  showreelTrigger.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showreel.showModal();
    player.play().catch(() => { /* Native controls remain available. */ });
  });
  showreel.addEventListener('close', () => {
    player.pause();
    showreelTrigger.focus();
  });
  window.addEventListener('pagehide', () => {
    if (showreel.open) showreel.close();
  });
}

if (contact && typeof contact.showModal === 'function' && new URLSearchParams(location.search).get('project') === '1') {
  contact.showModal();
}
