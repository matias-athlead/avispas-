/* ============================================
   AVISPAS RACING — Motion & Interactions
   Auto-hide Pill Nav · Scroll Route · Parallax
   ============================================ */

document.body.style.overflow = 'hidden';

window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => {
        if (loader) loader.classList.add('hidden');
        document.body.style.overflow = '';
        initReveal();
        initInteractiveRoute();
    }, 850);
});

// ===== SCROLL ENGINE =====
const navShell = document.getElementById('nav-shell');
const parallaxEls = document.querySelectorAll('[data-parallax]');
const navAnchors = document.querySelectorAll('.nav-links a');

let lastScrollY = window.scrollY;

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

// ===== INTERACTIVE MOVIE-STYLE ROUTE WITH REAL LEAFLET MAP =====
function initInteractiveRoute() {
    const stageCards = Array.from(document.querySelectorAll('.stage-card'));
    const stageImg = document.getElementById('route-stage-img');
    const stageKm = document.getElementById('route-stage-km');
    const stageLoc = document.getElementById('route-stage-loc');
    const routeCounter = document.getElementById('route-counter');
    const playBtn = document.getElementById('route-play-btn');
    const playIcon = document.getElementById('route-play-icon');
    const playLabel = document.getElementById('route-play-label');
    const mapContainer = document.getElementById('leaflet-route-map');

    if (!stageCards.length || !stageImg) return;

    const coords = stageCards.map(c => [parseFloat(c.dataset.lat), parseFloat(c.dataset.lng)]);
    let map = null;
    let activeLine = null;
    let markers = [];
    let currentIdx = 0;
    let playTimer = null;

    if (mapContainer && typeof L !== 'undefined') {
        map = L.map(mapContainer, {
            zoomControl: false,
            scrollWheelZoom: false,
            attributionControl: true
        }).setView(coords[0], 6);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 18,
            attribution: '© OpenStreetMap © CARTO'
        }).addTo(map);

        // Full dashed planned route
        L.polyline(coords, {
            color: 'rgba(255,255,255,0.22)',
            weight: 2.5,
            dashArray: '6, 8'
        }).addTo(map);

        // Active glowing route line
        activeLine = L.polyline([coords[0]], {
            color: '#FFD600',
            weight: 3.5,
            opacity: 0.95
        }).addTo(map);

        markers = coords.map((pt, i) => {
            const m = L.circleMarker(pt, {
                radius: i === 0 ? 8 : 5,
                color: '#080809',
                weight: 2,
                fillColor: i === 0 ? '#FFD600' : '#FF7A00',
                fillOpacity: 1
            }).addTo(map);
            m.on('click', () => {
                stopPlay();
                activateStage(stageCards[i]);
            });
            return m;
        });
    }

    const activateStage = (card) => {
        const idx = parseInt(card.dataset.stage, 10);
        currentIdx = idx;

        stageCards.forEach(c => c.classList.toggle('active', c === card));
        if (routeCounter) routeCounter.textContent = `0${idx + 1} / 0${stageCards.length}`;

        if (stageImg.getAttribute('src') !== card.dataset.img) {
            stageImg.style.opacity = '0.3';
            setTimeout(() => {
                stageImg.src = card.dataset.img;
                stageImg.style.opacity = '1';
            }, 150);
        }
        if (stageKm) stageKm.textContent = card.dataset.km || '';
        if (stageLoc) stageLoc.textContent = card.dataset.loc || '';

        if (map) {
            const zoom = parseInt(card.dataset.zoom || '7', 10);
            map.flyTo(coords[idx], zoom, { duration: 1.35, easeLinearity: 0.25 });
            if (activeLine) activeLine.setLatLngs(coords.slice(0, idx + 1));
            markers.forEach((m, i) => {
                m.setStyle({
                    radius: i === idx ? 8 : 5,
                    fillColor: i <= idx ? '#FFD600' : '#55555a'
                });
            });
        }
    };

    const stopPlay = () => {
        if (!playTimer) return;
        clearInterval(playTimer);
        playTimer = null;
        if (playIcon) playIcon.textContent = '▶';
        if (playLabel) {
            playLabel.textContent = lang === 'es' ? 'Reproducir ruta' : 'Play route';
        }
    };

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (playTimer) {
                stopPlay();
                return;
            }
            if (playIcon) playIcon.textContent = '⏸';
            if (playLabel) playLabel.textContent = lang === 'es' ? 'Pausar ruta' : 'Pause route';

            const next = (currentIdx + 1) % stageCards.length;
            activateStage(stageCards[next]);

            playTimer = setInterval(() => {
                const n = (currentIdx + 1) % stageCards.length;
                activateStage(stageCards[n]);
            }, 3200);
        });
    }

    stageCards.forEach(card => {
        card.addEventListener('click', () => {
            stopPlay();
            activateStage(card);
        });
    });

    if (window.matchMedia('(min-width: 1025px)').matches) {
        const stageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !playTimer) {
                    activateStage(entry.target);
                }
            });
        }, { rootMargin: '-38% 0px -45% 0px', threshold: 0.1 });

        stageCards.forEach(card => stageObserver.observe(card));
    }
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

    document.querySelectorAll('.mobile-link, .mobile-social, .mobile-cta').forEach(link => {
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
    const target = new Date('2027-02-06T08:00:00').getTime();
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

// ===== ON-SCROLL REVEAL & PROGRESS BARS =====
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, idx) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;

            setTimeout(() => {
                el.classList.add('visible');
                el.querySelectorAll('.prog-fill').forEach((bar, i) => {
                    setTimeout(() => bar.classList.add('animated'), i * 100);
                });
            }, idx * 40);

            observer.unobserve(el);
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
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

// ===== CONTACT FORM → Google Apps Script (Sheets + email) =====
const form = document.getElementById('contact-form');

if (form) {
    const endpoint = (form.dataset.endpoint || '').trim();
    const okBox = document.getElementById('form-ok');
    const errBox = document.getElementById('form-error');
    const invalidBox = document.getElementById('form-invalid');
    const errMail = document.getElementById('form-error-mail');
    const btn = form.querySelector('button[type="submit"]');
    const btnLabel = btn.querySelector('span');
    const isEn = () => document.documentElement.getAttribute('lang') === 'en';
    const show = (el) => [okBox, errBox, invalidBox].forEach(b => { if (b) b.hidden = b !== el; });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            show(invalidBox);
            form.reportValidity();
            return;
        }

        const data = new FormData(form);
        data.append('lang', isEn() ? 'en' : 'es');
        data.append('page', location.href);

        const prevLabel = btnLabel.textContent;
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
        btnLabel.textContent = isEn() ? 'Sending…' : 'Enviando…';
        show(null);

        let ok = false;
        if (endpoint) {
            try {
                // Petición "simple" (sin cabeceras propias) para que Apps Script no exija preflight CORS.
                const res = await fetch(endpoint, { method: 'POST', body: new URLSearchParams(data) });
                const json = await res.json().catch(() => ({}));
                ok = res.ok && json.ok === true;
            } catch { ok = false; }
        }

        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        btnLabel.textContent = prevLabel;

        if (ok) {
            form.reset();
            show(okBox);
            okBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            if (errMail) errMail.href = mailtoFrom(data);
            show(errBox);
        }
    });
}

function mailtoFrom(data) {
    const enc = (k) => encodeURIComponent(data.get(k) || '');
    return `mailto:broggimanuel@gmail.com?subject=Avispas%20Racing%20-%20${enc('type')}&body=Nombre:%20${enc('name')}%0AEmail:%20${enc('email')}%0A%0A${enc('message')}`;
}
