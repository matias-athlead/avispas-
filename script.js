/* ============================================
   AVISPAS RACING — Motion Graphics & Interactions
   Auto-hide Pill Nav · Scroll Route · Car Decal Sim
   ============================================ */

document.body.style.overflow = 'hidden';

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        if (loader) loader.classList.add('hidden');
        document.body.style.overflow = '';
        initReveal();
        initRouteDraw();
        initInteractiveRoute();
    }, 850);
});

// ===== SCROLL ENGINE =====
const navShell = document.getElementById('nav-shell');
const scrollProgress = document.getElementById('scroll-progress');
const parallaxEls = document.querySelectorAll('[data-parallax]');
const navAnchors = document.querySelectorAll('.nav-links a');
const routeSection = document.getElementById('route');
const routePath = document.getElementById('route-scroll-path');

let lastScrollY = window.scrollY;
let routeLen = 0;

function initRouteDraw() {
    if (!routePath) return;
    routeLen = routePath.getTotalLength();
    routePath.style.strokeDasharray = routeLen;
    routePath.style.strokeDashoffset = routeLen;
    updateScrollEffects();
}

let rafPending = false;
window.addEventListener('scroll', () => {
    if (!rafPending) {
        requestAnimationFrame(() => {
            updateScrollEffects();
            rafPending = false;
        });
        rafPending = true;
    }
}, { passive: true });

function updateScrollEffects() {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;

    if (scrollProgress && docH > 0) {
        scrollProgress.style.width = `${Math.min(100, (y / docH) * 100)}%`;
    }

    // Auto-hide pill header on scroll down, show on scroll up
    if (navShell) {
        const delta = y - lastScrollY;
        if (y > 140 && delta > 6) {
            navShell.classList.add('is-hidden');
        } else if (delta < -4 || y <= 80) {
            navShell.classList.remove('is-hidden');
        }
        lastScrollY = y;
    }

    // Hero parallax
    parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax || '0.15');
        if (y < window.innerHeight * 1.2) {
            const scale = 1 + (y / window.innerHeight) * 0.08;
            el.style.transform = `translate3d(0, ${y * speed}px, 0) scale(${scale})`;
        }
    });

    // Scroll-drawn SVG route path
    if (routeSection && routePath && routeLen > 0) {
        const rect = routeSection.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.min(1, Math.max(0, (vh * 0.8 - rect.top) / (rect.height * 0.72)));
        routePath.style.strokeDashoffset = routeLen * (1 - progress);
    }

    // Active section highlight
    const pos = y + 160;
    document.querySelectorAll('section[id]').forEach(sec => {
        const top = sec.offsetTop;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');
        if (pos >= top && pos < top + height) {
            navAnchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
        }
    });
}

// ===== INTERACTIVE SCROLL ROUTE =====
function initInteractiveRoute() {
    const stageCards = document.querySelectorAll('.stage-card');
    const stageImg = document.getElementById('route-stage-img');
    const stageKm = document.getElementById('route-stage-km');
    const stageLoc = document.getElementById('route-stage-loc');
    const mapDots = document.querySelectorAll('.map-dot');

    if (!stageCards.length || !stageImg) return;

    const activateStage = (card) => {
        const idx = card.dataset.stage;
        stageCards.forEach(c => c.classList.toggle('active', c === card));
        mapDots.forEach(d => d.classList.toggle('active', d.dataset.dot === idx));

        if (stageImg.getAttribute('src') !== card.dataset.img) {
            stageImg.style.opacity = '0.35';
            setTimeout(() => {
                stageImg.src = card.dataset.img;
                stageImg.style.opacity = '1';
            }, 140);
        }
        if (stageKm) stageKm.textContent = card.dataset.km || '';
        if (stageLoc) stageLoc.textContent = card.dataset.loc || '';
    };

    stageCards.forEach(card => {
        card.addEventListener('click', () => activateStage(card));
    });

    // Auto-switch stage photo on scroll on desktop
    if (window.matchMedia('(min-width: 1025px)').matches) {
        const stageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) activateStage(entry.target);
            });
        }, { rootMargin: '-38% 0px -45% 0px', threshold: 0.1 });

        stageCards.forEach(card => stageObserver.observe(card));
    }
}

// ===== INTERACTIVE CAR SPONSOR SIMULATOR =====
const simTabs = document.querySelectorAll('.sim-tab');
const simStage = document.querySelector('.sim-stage');
const simInput = document.getElementById('sim-brand-input');
const simCaption = document.getElementById('sim-caption');
const decalTexts = document.querySelectorAll('.decal-brand-text');

const simDescriptions = {
    es: {
        bronze: 'Nivel Bronce: Pegatina en aleta delantera/trasera + logo en web y mención en redes.',
        gold: 'Nivel Oro: Vinilo protagonista en la puerta lateral + dorsal #60 + mención y vídeo dedicado.',
        platinum: 'Nivel Platino: Macro-logo principal en todo el capó + parasol delantero + lateral completo.'
    },
    en: {
        bronze: 'Bronze Tier: Sticker on front/rear fender + website logo and social media mention.',
        gold: 'Gold Tier: Prominent side door vinyl + #60 number + dedicated desert video.',
        platinum: 'Platinum Tier: Main macro-logo across the hood + windshield banner + full side branding.'
    }
};

let activeSimTier = 'gold';

simTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        activeSimTier = tab.dataset.tier;
        simTabs.forEach(t => {
            const on = t === tab;
            t.classList.toggle('active', on);
            t.setAttribute('aria-selected', String(on));
        });
        if (simStage) simStage.setAttribute('data-active-tier', activeSimTier);
        if (simCaption) simCaption.textContent = simDescriptions[lang][activeSimTier];
    });
});

if (simInput) {
    simInput.addEventListener('input', () => {
        const val = (simInput.value || 'TU EMPRESA').toUpperCase();
        decalTexts.forEach(el => { el.textContent = val; });
    });
}

// ===== MOBILE MENU =====
const menuBtn = document.getElementById('menu-btn');
const mobileNav = document.getElementById('mobile-nav');

if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => {
        const active = menuBtn.classList.toggle('active');
        mobileNav.classList.toggle('active', active);
        menuBtn.setAttribute('aria-expanded', String(active));
        mobileNav.setAttribute('aria-hidden', String(!active));
        document.body.style.overflow = active ? 'hidden' : '';
    });

    document.querySelectorAll('.mobile-link, .mobile-cta').forEach(link => {
        link.addEventListener('click', () => {
            menuBtn.classList.remove('active');
            mobileNav.classList.remove('active');
            menuBtn.setAttribute('aria-expanded', 'false');
            mobileNav.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        });
    });
}

// ===== COUNTDOWN TO FEB 2027 =====
function updateCountdown() {
    const target = new Date('2027-02-01T08:00:00').getTime();
    const diff = Math.max(0, target - Date.now());

    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    const elD = document.getElementById('cd-d');
    const elH = document.getElementById('cd-h');
    const elM = document.getElementById('cd-m');
    const elS = document.getElementById('cd-s');

    if (elD) elD.textContent = String(d).padStart(3, '0');
    if (elH) elH.textContent = String(h).padStart(2, '0');
    if (elM) elM.textContent = String(m).padStart(2, '0');
    if (elS) elS.textContent = String(s).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// ===== ON-SCROLL REVEAL, COUNTERS & PROGRESS BARS =====
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;

            setTimeout(() => {
                el.classList.add('visible');
                el.querySelectorAll('[data-count]').forEach(animateCount);
                if (el.hasAttribute('data-count')) animateCount(el);

                el.querySelectorAll('.prog-fill').forEach((bar, i) => {
                    setTimeout(() => bar.classList.add('animated'), i * 100);
                });
            }, idx * 40);

            observer.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

function animateCount(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    const duration = 1400;

    const tick = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = Math.floor(eased * target).toLocaleString('es-ES');
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = target.toLocaleString('es-ES');
    };
    requestAnimationFrame(tick);
}

// ===== FAQ ACCORDION =====
document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
        const item = btn.parentElement;
        const wasOpen = item.classList.contains('active');

        document.querySelectorAll('.faq-item').forEach(i => {
            i.classList.remove('active');
            const q = i.querySelector('.faq-q');
            if (q) q.setAttribute('aria-expanded', 'false');
        });

        if (!wasOpen) {
            item.classList.add('active');
            btn.setAttribute('aria-expanded', 'true');
        }
    });
});

// ===== LANGUAGE SWITCHER (ES / EN) =====
let lang = 'es';
const langBtn = document.getElementById('lang-btn');

if (langBtn) {
    langBtn.addEventListener('click', () => {
        lang = lang === 'es' ? 'en' : 'es';
        langBtn.textContent = lang === 'es' ? 'EN' : 'ES';
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('data-lang', lang);

        document.querySelectorAll('[data-es][data-en]').forEach(el => {
            const val = el.getAttribute(`data-${lang}`);
            if (!val) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = val;
            } else {
                el.textContent = val;
            }
        });

        if (simCaption) simCaption.textContent = simDescriptions[lang][activeSimTier];
    });
}

// ===== CONTACT FORM =====
const form = document.getElementById('contact-form');
const formOk = document.getElementById('form-ok');

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = new FormData(form);
        const btn = form.querySelector('button[type="submit"]');
        const prev = btn.innerHTML;
        btn.disabled = true;

        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: data,
                headers: { 'Accept': 'application/json' }
            });
            if (res.ok) {
                form.reset();
                if (formOk) formOk.classList.add('visible');
                setTimeout(() => formOk && formOk.classList.remove('visible'), 5000);
            } else {
                fallbackMail(data);
            }
        } catch {
            fallbackMail(data);
        }

        btn.innerHTML = prev;
        btn.disabled = false;
    });
}

function fallbackMail(data) {
    const name = encodeURIComponent(data.get('name') || '');
    const email = encodeURIComponent(data.get('email') || '');
    const type = encodeURIComponent(data.get('type') || '');
    const msg = encodeURIComponent(data.get('message') || '');
    window.location.href = `mailto:avispasracing@gmail.com?subject=Avispas%20Racing%20-%20${type}&body=Nombre:%20${name}%0AEmail:%20${email}%0A%0A${msg}`;
}
