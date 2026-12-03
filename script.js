/* =========================================================
   AVISPAS RACING — interacción
   Menú móvil · idioma ES/EN · carrusel · formulario
   ========================================================= */

// ===== MENÚ MÓVIL =====
const menuBtn = document.getElementById('menu-btn');
const mobileNav = document.getElementById('mobile-nav');

function setMenu(open) {
    if (!menuBtn || !mobileNav) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    mobileNav.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
}

if (menuBtn && mobileNav) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    mobileNav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            menuBtn.focus();
        }
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) setMenu(false); });
}

// ===== IDIOMA ES / EN =====
let lang = 'es';
const langBtn = document.getElementById('lang-btn');

if (langBtn) {
    langBtn.addEventListener('click', () => {
        lang = lang === 'es' ? 'en' : 'es';
        langBtn.textContent = lang === 'es' ? 'EN' : 'ES';
        langBtn.setAttribute('aria-label', lang === 'es' ? 'Switch to English' : 'Cambiar a español');
        document.documentElement.setAttribute('lang', lang);
        document.documentElement.setAttribute('data-lang', lang);

        document.querySelectorAll('[data-es][data-en]').forEach(el => {
            const val = el.getAttribute(`data-${lang}`);
            if (!val) return;
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') el.placeholder = val;
            else el.textContent = val;
        });
    });
}

// ===== ENLACES QUE PRESELECCIONAN EL MOTIVO DEL FORMULARIO =====
document.querySelectorAll('[data-prefill]').forEach(link => {
    link.addEventListener('click', () => {
        const select = document.getElementById('f-type');
        if (select) select.value = link.dataset.prefill;
    });
});

// ===== CARRUSEL DE SPONSORS: pausa / reanudar (WCAG 2.2.2) =====
document.querySelectorAll('.sponsors-carousel').forEach(carousel => {
    const btn = carousel.querySelector('.sponsors-pause');
    if (!btn) return;
    btn.addEventListener('click', () => {
        const paused = btn.getAttribute('aria-pressed') !== 'true';
        btn.setAttribute('aria-pressed', String(paused));
        carousel.classList.toggle('is-paused', paused);
    });
});

// ===== FORMULARIO → Google Apps Script (Sheets + email) =====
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
