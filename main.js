const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

const header = document.querySelector('#siteHeader');
const scrollProgressBar = document.querySelector('#scrollProgress');
const hero = document.querySelector('#gestao-360');
const heroBg = document.querySelector('#heroBg');
const heroVideo = document.querySelector('#heroVideo');
const scaleVisual = document.querySelector('#scaleVisual');
const navLinks = [...document.querySelectorAll('.desktop-nav a')];

/* Header scroll state, reading progress & active nav highlight */
const sectionIds = ['gestao-360', 'negocios', 'operacoes', 'servicos', 'clientes', 'contato'];
const sections = sectionIds
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function updateHeader() {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 36);

  if (scrollProgressBar) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(1, Math.max(0, y / maxScroll));
    scrollProgressBar.style.transform = `scaleX(${pct})`;
  }

  const offset = y + 180;
  let currentId = sectionIds[0];
  for (const section of sections) {
    if (section.offsetTop <= offset) {
      currentId = section.id;
    }
  }
  navLinks.forEach((link) => {
    const active = link.getAttribute('href') === `#${currentId}`;
    link.classList.toggle('is-active', active);
  });
}

/* Hero background video graceful fade-in & reduced-motion guard */
if (heroVideo) {
  if (reduceMotion) {
    heroVideo.pause();
    heroVideo.removeAttribute('autoplay');
  } else {
    const markReady = () => heroVideo.classList.add('is-ready');
    if (heroVideo.readyState >= 2) {
      markReady();
    } else {
      heroVideo.addEventListener('canplay', markReady, { once: true });
    }
    heroVideo.play?.().catch(() => {});
  }
}

/* Subtle Hero parallax & notebook scroll float */
let pointerX = 0;
let pointerY = 0;
let motionRaf = 0;

function renderScrollMotion() {
  motionRaf = 0;
  if (reduceMotion) return;

  if (heroBg && hero) {
    const rect = hero.getBoundingClientRect();
    if (rect.bottom >= 0) {
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      const ty = progress * 16 + pointerY * 4;
      const tx = pointerX * 6;
      const scale = 1 + progress * 0.02;
      heroBg.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
    }
  }

  if (scaleVisual && scaleVisual.classList.contains('is-visible')) {
    const rect = scaleVisual.getBoundingClientRect();
    const vh = window.innerHeight;
    if (rect.bottom > 0 && rect.top < vh) {
      const norm = (rect.top + rect.height / 2 - vh / 2) / vh;
      const floatY = Math.max(-14, Math.min(14, norm * 22));
      scaleVisual.style.transform = `translate3d(0, ${floatY}px, 0)`;
    }
  }
}

function scheduleMotion() {
  if (!motionRaf && !reduceMotion) {
    motionRaf = requestAnimationFrame(renderScrollMotion);
  }
}

window.addEventListener(
  'scroll',
  () => {
    updateHeader();
    scheduleMotion();
  },
  { passive: true }
);

if (!isCoarsePointer && !reduceMotion) {
  window.addEventListener(
    'pointermove',
    (event) => {
      pointerX = event.clientX / window.innerWidth - 0.5;
      pointerY = event.clientY / window.innerHeight - 0.5;
      scheduleMotion();
    },
    { passive: true }
  );
}

/* Interactive cursor spotlight on "O que entregamos" cards */
if (!isCoarsePointer && !reduceMotion) {
  document.querySelectorAll('.deliver-item').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    });
  });
}

updateHeader();
scheduleMotion();

/* Mobile menu */
const menuToggle = document.querySelector('#menuToggle');
const mobileNav = document.querySelector('#mobileNav');

function closeMenu() {
  if (!menuToggle || !mobileNav) return;
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  mobileNav.classList.remove('is-open');
  mobileNav.inert = true;
}

menuToggle?.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  mobileNav.inert = !open;
  mobileNav.classList.toggle('is-open', open);
});

mobileNav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', closeMenu);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMenu();
});

/* Testimonials carousel with smooth transition */
const track = document.querySelector('#testimonialsTrack');
const slides = [...document.querySelectorAll('.testimonial-card')];
const dots = [...document.querySelectorAll('#carouselDots button')];
const prevBtn = document.querySelector('#carouselPrev');
const nextBtn = document.querySelector('#carouselNext');

let currentSlide = 0;

function syncCarousel() {
  slides.forEach((slide, idx) => {
    slide.classList.toggle('is-mobile-active', idx === currentSlide);
  });
  dots.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === currentSlide);
  });
}

function stepCarousel(direction) {
  currentSlide = (currentSlide + direction + slides.length) % slides.length;
  if (track && !reduceMotion) {
    track.classList.add('is-switching');
    window.setTimeout(() => {
      if (window.innerWidth > 820 && slides.length === 2) {
        track.appendChild(track.firstElementChild);
      }
      syncCarousel();
      track.classList.remove('is-switching');
    }, 170);
  } else {
    if (window.innerWidth > 820 && track && slides.length === 2) {
      track.appendChild(track.firstElementChild);
    }
    syncCarousel();
  }
}

prevBtn?.addEventListener('click', () => stepCarousel(-1));
nextBtn?.addEventListener('click', () => stepCarousel(1));
dots.forEach((dot) => {
  dot.addEventListener('click', () => {
    currentSlide = Number(dot.dataset.dot) || 0;
    syncCarousel();
  });
});

syncCarousel();

/* Scroll reveal animations */
const revealEls = [...document.querySelectorAll('.reveal')];
if (!reduceMotion && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-motion');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -16px 0px' }
  );
  revealEls.forEach((el) => observer.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

/* Contact form validation, WhatsApp mask and feedback */
const contactForm = document.querySelector('#contactForm');
const nameInput = document.querySelector('#leadName');
const whatsappInput = document.querySelector('#leadWhatsapp');
const emailInput = document.querySelector('#leadEmail');
const feedback = document.querySelector('#formFeedback');

whatsappInput?.addEventListener('input', () => {
  const digits = whatsappInput.value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) {
    whatsappInput.value = digits;
  } else if (digits.length <= 6) {
    whatsappInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  } else if (digits.length <= 10) {
    whatsappInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  } else {
    whatsappInput.value = `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const fields = [nameInput, whatsappInput, emailInput];
  fields.forEach((f) => f?.classList.remove('is-invalid'));
  feedback.classList.remove('is-error');

  const name = nameInput.value.trim();
  const whatsappDigits = whatsappInput.value.replace(/\D/g, '');
  const email = emailInput.value.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (name.length < 2) {
    nameInput.classList.add('is-invalid');
    nameInput.focus();
    feedback.classList.add('is-error');
    feedback.textContent = 'Por favor, informe seu nome.';
    return;
  }
  if (whatsappDigits.length < 10) {
    whatsappInput.classList.add('is-invalid');
    whatsappInput.focus();
    feedback.classList.add('is-error');
    feedback.textContent = 'Informe um número de WhatsApp válido com DDD.';
    return;
  }
  if (!emailOk) {
    emailInput.classList.add('is-invalid');
    emailInput.focus();
    feedback.classList.add('is-error');
    feedback.textContent = 'Informe um endereço de e-mail válido.';
    return;
  }

  feedback.textContent = `Obrigado, ${name}! Recebemos seus dados e entraremos em contato em breve.`;
  contactForm.reset();
});
