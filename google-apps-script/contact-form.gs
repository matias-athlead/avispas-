// Avispas Racing - formulario de contacto -> Google Sheets + aviso por email.
// Pegar en: Google Sheets > Extensiones > Apps Script (sustituye todo el contenido).
// Publicar: Implementar > Nueva implementacion > Aplicacion web
//           Ejecutar como: Yo / Quien tiene acceso: Cualquier usuario

// Email que recibe los avisos. Vacio = la cuenta de Google duena de esta hoja.
var NOTIFY_EMAIL = '';

var SHEET_NAME = 'Contactos';
var HEADERS = ['Fecha', 'Nombre / Empresa', 'Email', 'Tipo de contacto', 'Mensaje', 'Idioma', 'Pagina'];
var TYPE_LABELS = {
  'no-collab-question': 'Solo pregunta',
  'sponsor-bronze': 'Sponsor Bronce (100-300 EUR)',
  'sponsor-gold': 'Sponsor Oro (500-1000 EUR)',
  'sponsor-platinum': 'Sponsor Platino (1000+ EUR)',
  'material': 'Donacion de material'
};

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var p = (e && e.parameter) ? e.parameter : {};

    // Trampa anti-spam: los humanos no rellenan este campo oculto.
    if (p.website) {
      return jsonOut({ ok: true });
    }

    var name = cleanText(p.name, 120);
    var email = cleanText(p.email, 160);
    var type = TYPE_LABELS[p.type] || cleanText(p.type, 60) || 'Sin especificar';
    var message = cleanText(p.message, 5000);
    var lang = cleanText(p.lang, 5);
    var page = cleanText(p.page, 300);

    if (!name || !message || !isEmail(email)) {
      return jsonOut({ ok: false, error: 'invalid' });
    }

    getSheet().appendRow([new Date(), safeCell(name), safeCell(email), safeCell(type), safeCell(message), lang, page]);

    var sheetUrl = SpreadsheetApp.getActiveSpreadsheet().getUrl();
    var to = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();

    var text = 'Nombre / Empresa: ' + name + '\n' +
               'Email: ' + email + '\n' +
               'Tipo: ' + type + '\n\n' +
               message + '\n\n' +
               'Ver todos en Google Sheets: ' + sheetUrl;

    var html = '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">' +
               '<h2>Nuevo mensaje desde la web</h2>' +
               '<p><b>Nombre / Empresa:</b> ' + escapeHtml(name) + '<br>' +
               '<b>Email:</b> ' + escapeHtml(email) + '<br>' +
               '<b>Tipo:</b> ' + escapeHtml(type) + '</p>' +
               '<p style="white-space:pre-wrap;background:#F4EBDA;padding:14px">' + escapeHtml(message) + '</p>' +
               '<p>Responde a este email para contestarle directamente.<br>' +
               '<a href="' + sheetUrl + '">Ver todos en Google Sheets</a></p></div>';

    MailApp.sendEmail({
      to: to,
      replyTo: email,
      name: 'Web Avispas Racing',
      subject: 'Avispas Racing - ' + type + ' - ' + name,
      body: text,
      htmlBody: html
    });

    return jsonOut({ ok: true });
  } catch (err) {
    console.error(err);
    return jsonOut({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

// Abrir la URL /exec en el navegador debe mostrar {"ok":true,...}
function doGet() {
  return jsonOut({ ok: true, service: 'avispas-contact' });
}

// Ejecutar UNA vez desde el editor (boton Ejecutar) para dar permisos y recibir un email de prueba.
function probar() {
  var res = doPost({ parameter: {
    name: 'Prueba',
    email: 'prueba@example.com',
    type: 'no-collab-question',
    message: 'Mensaje de prueba del formulario.',
    lang: 'es',
    page: 'editor'
  } });
  console.log(res.getContent());
}

function getSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#F5B800');
    sh.setFrozenRows(1);
    sh.setColumnWidth(5, 420);
  }
  return sh;
}

function cleanText(v, max) {
  var s = (v === undefined || v === null) ? '' : String(v);
  return s.trim().slice(0, max);
}

function isEmail(s) {
  var at = s.indexOf('@');
  var dot = s.lastIndexOf('.');
  return s.length > 4 && at > 0 && dot > at + 1 && dot < s.length - 1 && s.indexOf(' ') === -1;
}

// Evita que un texto que empiece por = + - o arroba se ejecute como formula en Sheets.
function safeCell(v) {
  var first = v.charAt(0);
  if (first === '=' || first === '+' || first === '-' || first === '@') {
    return "'" + v;
  }
  return v;
}

function escapeHtml(v) {
  return String(v)
    .split('&').join('&amp;')
    .split('<').join('&lt;')
    .split('>').join('&gt;')
    .split('"').join('&quot;');
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
