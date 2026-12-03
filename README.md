# 🐝 Avispas Racing — UniRaid 2027

**Rally Solidario Barcelona → Marruecos**

Página web oficial del equipo Avispas Racing para el UniRaid 2027. Un rally solidario donde cruzamos el desierto de Marruecos en un Peugeot 205 distribuyendo material humanitario.

## 🚀 Stack

- **HTML5** puro (sin frameworks)
- **CSS3** editorial (papel cálido, serif Newsreader + Manrope), responsive
- **JavaScript** vanilla: menú, pase de fotos del hero y formulario
- **Deploy**: GitHub + Vercel

## 📱 Features

- ✅ Responsive (móvil, tablet, iPad, desktop)
- ✅ Enfoque solidario: qué llevamos, por qué y cómo ayudar
- ✅ Zona de donar: contador en directo (función /api/gofundme), importe libre
- ✅ Carrusel de sponsors
- ✅ Seguridad: CSP estricta, cabeceras, fuentes alojadas, sin cookies
- ✅ Botón flotante de donar con progreso en directo
- ✅ Página 404 propia
- ✅ Secciones: Portada con pase de fotos, Por qué, Qué llevamos, Donar (contador en directo de GoFundMe), Cómo ayudar, Entregas, Empresas, Ruta, Equipo, Contacto
- ✅ Paquetes de sponsorship (Bronce, Oro, Platino)
- ✅ Formulario de contacto funcional
- ✅ Motion graphics (parallax, tilt cards, magnetic buttons, cursor glow)
- ✅ Animaciones scroll con IntersectionObserver
- ✅ SEO optimizado con Open Graph tags
- ✅ Accesibilidad (prefers-reduced-motion, aria labels)

## 🛠️ Setup

1. Clona el repo
2. Conecta con Vercel desde el dashboard
3. Configura la URL del Apps Script en `data-endpoint` del formulario (ver abajo)
4. ¡Deploy!

## 📧 Formulario de Contacto

El formulario envía a un **Google Apps Script** (`google-apps-script/contact-form.gs`) que:
- guarda cada mensaje como fila en la hoja **Contactos** de Google Sheets,
- avisa por email al dueño de la hoja (responder al email contesta al remitente).

Para activarlo, pega la URL `/exec` del Apps Script en `data-endpoint` del `<form id="contact-form">` en `index.html`.
Si falla, la web muestra un aviso con un enlace `mailto:` de respaldo.

## 📂 Estructura

```
avispas-/
├── index.html          # Página principal
├── styles.css          # Estilos (sistema editorial, responsive)
├── script.js           # Interactividad y animaciones
├── vercel.json         # Configuración de deploy
├── assets/
│   └── images/
│       ├── car-hero.jpg
│       └── ...
└── README.md
```

## 🔗 Links

- **Instagram**: [@avispasracing](https://www.instagram.com/avispasracing)
- **GoFundMe**: [gofund.me/cc8a4b1bc](https://gofund.me/cc8a4b1bc)

---

© 2025 Avispas Racing. Hecho con 🐝 y mucha gasolina.
