/* =========================================================
   AVISPAS RACING — interacción
   Menú móvil · pase de fotos del hero · formulario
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

// ===== HERO: pase automático de fotos =====
(() => {
    const slides = document.querySelectorAll('.hero-slide');
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    setInterval(() => {
        if (document.hidden) return;
        slides[i].classList.remove('is-active');
        i = (i + 1) % slides.length;
        slides[i].classList.add('is-active');
    }, 6000);
})();

// ===== ENLACES QUE PRESELECCIONAN EL MOTIVO DEL FORMULARIO =====
document.querySelectorAll('[data-prefill]').forEach(link => {
    link.addEventListener('click', () => {
        const select = document.getElementById('f-type');
        if (select) select.value = link.dataset.prefill;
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
    const show = (el) => [okBox, errBox, invalidBox].forEach(b => { if (b) b.hidden = b !== el; });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!form.checkValidity()) {
            show(invalidBox);
            form.reportValidity();
            return;
        }

        const data = new FormData(form);
        data.append('lang', 'es');
        data.append('page', location.href);

        const prevLabel = btnLabel.textContent;
        btn.disabled = true;
        btn.setAttribute('aria-busy', 'true');
        btnLabel.textContent = 'Enviando…';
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
