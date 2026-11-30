/* ============================================
   AVISPAS RACING — Motion Graphics & Interactions
   Auto-hide Pill Nav · Scroll-driven SVG & Parallax
   ============================================ */

document.body.style.overflow = 'hidden';

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        if (loader) loader.classList.add('hidden');
        document.body.style.overflow = '';
        initReveal();
        initRouteDraw();
    }, 850);
});

// ===== SCROLL ENGINE: PROGRESS, AUTO-HIDE PILL NAV, PARALLAX, ACTIVE LINKS =====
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

    // 1. Top progress bar
    if (scrollProgress && docH > 0) {
        scrollProgress.style.width = `${Math.min(100, (y / docH) * 100)}%`;
    }

    // 2. Auto-hide floating pill header on scroll down, reveal on scroll up
    if (navShell) {
        const delta = y - lastScrollY;
        if (y > 140 && delta > 6) {
            navShell.classList.add('is-hidden');
        } else if (delta < -4 || y <= 80) {
            navShell.classList.remove('is-hidden');
        }
        lastScrollY = y;
    }

    // 3. Scroll-linked hero parallax + subtle scale
    parallaxEls.forEach(el => {
        const speed = parseFloat(el.dataset.parallax || '0.15');
        if (y < window.innerHeight * 1.2) {
            const scale = 1 + (y / window.innerHeight) * 0.08;
            el.style.transform = `translate3d(0, ${y * speed}px, 0) scale(${scale})`;
        }
    });

    // 4. Scroll-driven SVG route path drawing
    if (routeSection && routePath && routeLen > 0) {
        const rect = routeSection.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.min(1, Math.max(0, (vh * 0.85 - rect.top) / (rect.height * 0.7)));
        routePath.style.strokeDashoffset = routeLen * (1 - progress);
    }

    // 5. Active section highlight in pill nav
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
            }, idx * 45);

            observer.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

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
