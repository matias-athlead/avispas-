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

// ===== ZONA DE DONAR: contador en directo de GoFundMe + importe libre =====
(() => {
    const panel = document.getElementById('dz-panel');
    if (!panel) return;

    const CAMPAIGN_DONATE = 'https://www.gofundme.com/f/uniraid-2027-y72jq/donate';
    const DEPARTURE = new Date('2027-02-06T08:00:00+01:00');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = (id) => document.getElementById(id);
    const fmt = (n) => Math.round(n).toLocaleString('es-ES');
    const pctFmt = (p) => (p > 0 && p < 1 ? p.toFixed(1).replace('.', ',') : String(Math.round(p)));

    const data = {
        raised: Number(panel.dataset.raised) || 0,
        goal: Number(panel.dataset.goal) || 1,
        donations: Number(panel.dataset.donations) || 0
    };
    let shown = 0;            // cifra mostrada ahora mismo en el contador
    let visible = false;      // la sección ya ha entrado en pantalla
    let amount = 20;          // importe elegido

    const pct = () => Math.min(100, (data.raised / data.goal) * 100);

    function tween(from, to, ms, onStep) {
        if (reduce || ms === 0) { onStep(to); return; }
        const t0 = performance.now();
        const step = (now) => {
            const k = Math.min(1, (now - t0) / ms);
            const e = 1 - Math.pow(2, -10 * k);         // easeOutExpo
            onStep(from + (to - from) * (k === 1 ? 1 : e));
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    function renderStatic() {
        const p = pct();
        $('dz-goal').textContent = fmt(data.goal);
        $('dz-goal-scale').textContent = `${fmt(data.goal)} €`;
        $('dz-pct').textContent = pctFmt(p);
        $('dz-count').textContent = fmt(data.donations);
        $('dz-left').textContent = fmt(Math.max(0, data.goal - data.raised));
        $('dz-bar').setAttribute('aria-valuenow', String(Math.round(p)));
        document.querySelectorAll('[data-live="raised"]').forEach(el => { el.textContent = `${fmt(data.raised)} €`; });
        document.querySelectorAll('[data-live="goal"]').forEach(el => { el.textContent = `${fmt(data.goal)} €`; });
        // Botón flotante: anillo con el % recaudado y objetivo
        const ring = $('fab-progress');
        if (ring) ring.style.strokeDashoffset = String(131.95 * (1 - Math.max(4, p) / 100));
        const meta = $('fab-meta');
        if (meta) meta.textContent = `Objetivo ${fmt(data.goal)} €`;
        renderPreview();
    }

    function renderBar() {
        const p = pct();
        $('dz-fill').style.width = `${p}%`;
        $('dz-marker').style.left = `${p}%`;
        const m = $('dz-marker');
        m.classList.remove('is-bump'); void m.offsetWidth; m.classList.add('is-bump');
        tween(shown, data.raised, 1800, v => { shown = v; $('dz-raised').textContent = fmt(v); });
        renderPreview();
    }

    function renderPreview() {
        const p = pct();
        const add = Math.min(100 - p, (amount / data.goal) * 100);
        const prev = $('dz-preview');
        prev.style.left = `${p}%`;
        prev.style.width = amount > 0 ? `${add}%` : '0';
        const after = Math.min(100, p + (amount / data.goal) * 100);
        $('dz-impact').innerHTML = amount > 0
            ? (after >= 100
                ? `Con <strong>${fmt(amount)} €</strong> llegaríamos al objetivo.`
                : `Con <strong>${fmt(amount)} €</strong> la barra pasaría del ${pctFmt(p)} % al ${pctFmt(after)} %.`)
            : 'Elige una cantidad o escribe la tuya.';
        const go = $('dz-go');
        go.href = amount > 0 ? `${CAMPAIGN_DONATE}?amount=${Math.round(amount)}` : CAMPAIGN_DONATE;
        $('dz-go-label').textContent = amount > 0 ? `Donar ${fmt(amount)} € en GoFundMe` : 'Donar en GoFundMe';
    }

    // Días para la salida
    const days = Math.max(0, Math.ceil((DEPARTURE - Date.now()) / 86400000));
    $('dz-days').textContent = fmt(days);

    // Selector de importe
    const other = $('dz-other');
    const radios = document.querySelectorAll('input[name="dz-amount"]');
    const pop = () => {
        const go = $('dz-go');
        go.classList.remove('is-pop'); void go.offsetWidth; go.classList.add('is-pop');
    };
    radios.forEach(r => r.addEventListener('change', () => {
        amount = Number(r.value);
        other.value = '';
        other.classList.remove('is-set');
        renderPreview(); pop();
    }));
    other.addEventListener('input', () => {
        const v = Math.min(100000, Math.max(0, Math.round(Number(other.value.replace(',', '.')) || 0)));
        radios.forEach(r => { r.checked = false; });
        other.classList.toggle('is-set', v > 0);
        amount = v;
        renderPreview();
    });
    other.addEventListener('change', pop);

    // Chispas al pulsar Donar (solo decoración)
    $('dz-go').addEventListener('click', (e) => {
        if (amount <= 0) { e.preventDefault(); other.focus(); return; }
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        for (let i = 0; i < 18; i++) {
            const s = document.createElement('span');
            s.className = 'dz-spark';
            document.body.appendChild(s);
            const a = (Math.PI * 2 * i) / 18 + Math.random() * 0.4;
            const d = 60 + Math.random() * 70;
            s.animate([
                { transform: `translate(${cx}px, ${cy}px) rotate(0deg)`, opacity: 1 },
                { transform: `translate(${cx + Math.cos(a) * d}px, ${cy + Math.sin(a) * d}px) rotate(${180 + Math.random() * 180}deg)`, opacity: 0 }
            ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }).onfinish = () => s.remove();
        }
    });

    // Arranca la animación cuando el panel entra en pantalla
    renderStatic();
    if (!reduce) $('dz-raised').textContent = '0';
    new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        visible = true;
        renderBar();
        obs.disconnect();
    }, { threshold: 0.35 }).observe(panel);

    // Datos en directo (función de Vercel): al cargar, cada 30 s con la pestaña
    // visible y al volver a la pestaña. Si falla, se quedan los últimos conocidos.
    let loading = false;
    function load() {
        if (loading) return;
        loading = true;
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 8000);
        fetch('/api/gofundme', { signal: ctrl.signal, cache: 'no-store' })
            .then(r => (r.ok ? r.json() : Promise.reject(r.status)))
            .then(d => {
                if (!(d.goal > 0)) return;
                const changed = d.raised !== data.raised || d.goal !== data.goal;
                const newDonor = d.donations > data.donations;
                data.raised = d.raised; data.goal = d.goal; data.donations = d.donations;
                $('dz-updated').textContent = `En directo desde GoFundMe · actualizado a las ${new Date(d.updated).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}.`;
                renderStatic();
                if (visible && changed) renderBar();
                if (newDonor) {
                    const c = $('dz-count');
                    c.classList.remove('is-new'); void c.offsetWidth; c.classList.add('is-new');
                }
            })
            .catch(() => {
                $('dz-updated').textContent = 'Últimos datos conocidos de GoFundMe.';
            })
            .finally(() => { clearTimeout(timer); loading = false; });
    }
    load();
    setInterval(() => { if (!document.hidden) load(); }, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();

// ===== BOTÓN FLOTANTE DE DONAR =====
(() => {
    const fab = document.getElementById('donate-fab');
    const hero = document.getElementById('top');
    const zone = document.getElementById('donar');
    if (!fab || !hero || !zone) return;
    fab.hidden = false;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pastHero = false, inZone = false;
    const update = () => {
        const show = pastHero && !inZone;
        fab.classList.toggle('is-visible', show);
        fab.setAttribute('aria-hidden', String(!show));
        fab.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting; update(); }, { threshold: 0.15 }).observe(hero);
    new IntersectionObserver(([e]) => { inZone = e.isIntersecting; update(); }, { threshold: 0.2 }).observe(zone);
    update();
    if (!reduce) {
        setInterval(() => {
            if (document.hidden || !fab.classList.contains('is-visible')) return;
            fab.classList.remove('is-buzz'); void fab.offsetWidth; fab.classList.add('is-buzz');
        }, 7000);
    }
})();

// ===== FORMULARIO → Google Apps Script (Sheets + email) =====
const form = document.getElementById('contact-form');

if (form) {
    const endpoint = (form.dataset.endpoint || '').trim();
    const okBox = document.getElementById('form-ok');
    const invalidBox = document.getElementById('form-invalid');
    const btn = form.querySelector('button[type="submit"]');
    const btnLabel = btn.querySelector('span');
    const show = (el) => [okBox, invalidBox].forEach(b => { if (b) b.hidden = b !== el; });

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
            // Sin conexión con Google: abrimos el email de la persona con el mensaje ya escrito.
            window.location.href = mailtoFrom(data);
        }
    });
}

function mailtoFrom(data) {
    const enc = (k) => encodeURIComponent(data.get(k) || '');
    return `mailto:broggimanuel@gmail.com?subject=Avispas%20Racing%20-%20${enc('type')}&body=Nombre:%20${enc('name')}%0AEmail:%20${enc('email')}%0A%0A${enc('message')}`;
}
