/**
 * Avispas Racing — formulario de contacto → Google Sheets + aviso por email.
 *
 * Pegar en: Google Sheets › Extensiones › Apps Script (sustituye todo el contenido de Code.gs).
 * Publicar: Implementar › Nueva implementación › Aplicación web
 *           Ejecutar como: Yo · Quién tiene acceso: Cualquier usuario
 * La URL que termina en /exec es la que va en la web.
 */

// Email que recibe los avisos. Vacío = la cuenta de Google dueña de esta hoja.
const NOTIFY_EMAIL = '';

const SHEET_NAME = 'Contactos';
const HEADERS = ['Fecha', 'Nombre / Empresa', 'Email', 'Tipo de contacto', 'Mensaje', 'Idioma', 'Página'];
const TYPE_LABELS = {
  'no-collab-question': 'Solo pregunta',
  'sponsor-bronze': 'Sponsor Bronce (100–300€)',
  'sponsor-gold': 'Sponsor Oro (500–1.000€)',
  'sponsor-platinum': 'Sponsor Platino (1.000€+)',
  'material': 'Donación de material'
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const p = (e && e.parameter) || {};

    // Trampa anti-spam: los humanos no rellenan este campo oculto.
    if (p.website) return json_({ ok: true });

    const name = clean_(p.name, 120);
    const email = clean_(p.email, 160);
    const type = TYPE_LABELS[p.type] || clean_(p.type, 60) || 'Sin especificar';
    const message = clean_(p.message, 5000);
    const lang = clean_(p.lang, 5);
    const page = clean_(p.page, 300);

    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ ok: false, error: 'invalid' });
    }

    getSheet_().appendRow([new Date(), safe_(name), safe_(email), safe_(type), safe_(message), lang, page]);

    const to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: to,
      replyTo: email,
      name: 'Web Avispas Racing',
      subject: 'Avispas Racing · ' + type + ' · ' + name,
      body: 'Nombre / Empresa: ' + name + '\nEmail: ' + email + '\nTipo: ' + type + '\n\n' + message +
            '\n\n— Guardado en Google Sheets: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl(),
      htmlBody:
        '<div style="font-family:Arial,sans-serif;font-size:15px;color:#141414;line-height:1.5">' +
        '<h2 style="margin:0 0 12px">Nuevo mensaje desde la web</h2>' +
        '<p><b>Nombre / Empresa:</b> ' + esc_(name) + '<br>' +
        '<b>Email:</b> <a href="mailto:' + esc_(email) + '">' + esc_(email) + '</a><br>' +
        '<b>Tipo:</b> ' + esc_(type) + '</p>' +
        '<p style="white-space:pre-wrap;background:#F4EBDA;padding:14px;border-radius:8px">' + esc_(message) + '</p>' +
        '<p style="font-size:13px;color:#5A4A35">Responde a este email para contestarle directamente. ' +
        '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">Ver todos en Google Sheets</a></p></div>'
    });

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

// Abrir la URL /exec en el navegador debe mostrar {"ok":true,...}
function doGet() {
  return json_({ ok: true, service: 'avispas-contact' });
}

// Ejecutar UNA vez desde el editor (botón ▶) para dar permisos y recibir un email de prueba.
function probar() {
  doPost({ parameter: { name: 'Prueba', email: 'prueba@example.com', type: 'no-collab-question', message: 'Mensaje de prueba del formulario.', lang: 'es', page: 'editor' } });
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F5B800');
    sh.setFrozenRows(1);
    sh.setColumnWidth(5, 420);
  }
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, max);
}

// Evita que un texto que empiece por = + - @ se ejecute como fórmula en Sheets.
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function esc_(v) {
  return String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
