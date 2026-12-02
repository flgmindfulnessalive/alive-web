/* leads.js · Origen: ALIVE para GLUS, MANGROUP y ENLACE (diciembre 2026). Sin dependencias.
   Envía cualquier formulario al receptor de leads con el mismo contrato en las cinco marcas.

   Uso:
     <form data-lead data-marca="TECHMAN" data-formulario="visita-tecnica"
           data-endpoint="https://RECEPTOR/api/leads" data-gracias="/gracias.html"
           data-wa="51924901883" novalidate> … </form>
     <script src="/leads.js" defer></script>      (también en la página de gracias)

   Qué hace:
   - Guarda el origen de la primera visita de la sesión (UTM, gclid, gbraid, wbraid, fbclid, página de entrada y referente).
   - Valida con las reglas del propio HTML (required, type, pattern) y marca los campos con aria-invalid.
   - Normaliza nombres de campo (name→nombre, email→correo, telefono→celular…) para que el receptor reciba siempre lo mismo.
   - Solo da por enviado si el receptor responde 2xx. Si falla, ofrece WhatsApp y nunca dice «enviado».
   - Dispara generate_lead (dataLayer) una sola vez: en la página de gracias o, si no hay, al mostrar el mensaje de éxito.
   - Mide los contactos fuera del formulario: evento «contacto» con canal whatsapp, calendly, telefono o correo.
     WhatsApp empieza con «[Ref. CODIGO-FUENTE]» y Calendly con UTM (y gclid/fbclid en utm_content) para cargarlos en el CRM con su origen.
   Atributos opcionales del form: data-msg-ok, data-msg-error, data-wa-texto, data-wa-enlace (para la versión en inglés u otros textos). */
(function () {
  'use strict';
  if (window.__aliveLeads) return;
  window.__aliveLeads = true;

  var ORIGEN = 'lead_origen', OK = 'lead_ok', ULTIMO = 'lead_ultimo_envio';
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  var ALIAS = { name: 'nombre', nombres: 'nombre', apellidos: 'apellido', email: 'correo', phone: 'celular', telefono: 'celular',
    message: 'mensaje', website: 'empresa_web', acepta: 'acepta_privacidad', acepto: 'acepta_privacidad', ok: 'acepta_privacidad' };
  var TRAMPA = 'empresa_web';
  var ESPERA_MS = 20000;

  function almacen() { try { return window.sessionStorage; } catch (e) { return null; } }
  function leer(k) { var s = almacen(); try { return JSON.parse((s && s.getItem(k)) || 'null'); } catch (e) { return null; } }
  function guardar(k, v) { var s = almacen(); try { if (s) { if (v === null) s.removeItem(k); else s.setItem(k, JSON.stringify(v)); } } catch (e) { } }
  function nuevoId() {
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { }
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }
  function limpiar(v) { return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, 2000); }
  function empujar(datos) { window.dataLayer = window.dataLayer || []; window.dataLayer.push(datos); }

  // 1 · Origen: se fija en la primera página de la sesión y no se pisa después
  var origen = leer(ORIGEN);
  if (!origen) {
    origen = { pagina_entrada: location.pathname, referente: document.referrer || '' };
    try {
      var q = new URLSearchParams(location.search);
      PARAMS.forEach(function (k) { var v = q.get(k); if (v) origen[k] = limpiar(v).slice(0, 300); });
    } catch (e) { }
    guardar(ORIGEN, origen);
  }

  // 2 · Página de gracias: conversión una sola vez (recargar no la repite)
  var pendiente = leer(OK);
  if (pendiente && pendiente.gracias && location.pathname === pendiente.gracias) {
    guardar(OK, null);
    empujar({ event: 'generate_lead', event_id: pendiente.event_id, marca: pendiente.marca, formulario: pendiente.formulario });
  }

  function textoDeEtiqueta(el) {
    var lab = el.closest('label') || (el.id && document.querySelector('label[for="' + el.id + '"]'));
    return lab ? limpiar(lab.textContent.replace(/\s+/g, ' ')) : 'sí';
  }

  // Convierte el formulario en el objeto del contrato
  function datosDe(form) {
    var d = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.disabled || el.type === 'submit' || el.type === 'button' || el.type === 'file') return;
      if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
      var k = ALIAS[el.name] || el.name;
      if (k === TRAMPA) return;
      var v;
      if (el.type === 'checkbox' && /^acepta_/.test(k)) v = true;
      else if (el.type === 'checkbox' && !el.hasAttribute('value')) v = textoDeEtiqueta(el); // ENLACE: el texto traducido viaja tal cual
      else if (el.tagName === 'SELECT' && el.multiple) v = Array.prototype.filter.call(el.options, function (o) { return o.selected; }).map(function (o) { return limpiar(o.value); });
      else v = limpiar(el.value);
      if (v === '' || (Array.isArray(v) && !v.length)) return;
      if (el.type === 'checkbox' && !/^acepta_/.test(k)) { d[k] = (d[k] || []).concat(v); return; }
      d[k] = v;
    });
    ['acepta_privacidad', 'acepta_comunicaciones'].forEach(function (k) { if (!d[k]) d[k] = false; });
    return d;
  }

  function validar(form) {
    var primero = null;
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.willValidate || el.name === TRAMPA) return;
      var ok = el.checkValidity() && !(el.required && typeof el.value === 'string' && el.type !== 'checkbox' && el.type !== 'radio' && !el.value.trim());
      if (el.type === 'tel' && el.value.trim() && el.value.replace(/\D/g, '').length < 7) ok = false;
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok && !primero) primero = el;
    });
    return primero;
  }

  function prepararTrampa(form) {
    if (form.querySelector('[name="' + TRAMPA + '"],[name="website"]')) return;
    var w = document.createElement('div');
    w.setAttribute('aria-hidden', 'true');
    w.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden';
    var i = document.createElement('input');
    i.type = 'text'; i.name = TRAMPA; i.tabIndex = -1; i.autocomplete = 'off';
    w.appendChild(i); form.appendChild(w);
  }

  function zonaEstado(form) {
    var e = form.querySelector('[data-lead-estado]');
    if (!e) { e = document.createElement('p'); e.setAttribute('data-lead-estado', ''); form.appendChild(e); }
    e.setAttribute('role', 'status'); e.setAttribute('aria-live', 'polite');
    return e;
  }

  function avisar(e, texto, tipo, wa, waTexto, waEnlace) {
    e.textContent = texto;
    e.setAttribute('data-tipo', tipo || '');
    if (wa) {
      var a = document.createElement('a');
      a.href = 'https://wa.me/' + String(wa).replace(/\D/g, '') + '?text=' + encodeURIComponent(waTexto || 'Hola, quiero hacer una consulta.');
      a.target = '_blank'; a.rel = 'noopener';
      a.textContent = ' ' + (waEnlace || 'escríbenos por WhatsApp.');
      e.appendChild(a);
    }
  }

  function preparar(form) {
    form.noValidate = true;
    prepararTrampa(form);
    var estado = zonaEstado(form);

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (form.getAttribute('aria-busy') === 'true') return;
      var cfg = form.dataset;
      var malo = validar(form);
      if (malo) { avisar(estado, 'Revisa los campos marcados.', 'error'); malo.focus(); return; }

      var trampa = form.querySelector('[name="' + TRAMPA + '"],[name="website"]');
      if (trampa && trampa.value) { avisar(estado, cfg.msgOk || 'Gracias. Te contactaremos pronto.', 'ok'); form.reset(); return; }

      var ultimo = leer(ULTIMO) || 0;
      if (Date.now() - ultimo < ESPERA_MS) { avisar(estado, 'Espera unos segundos antes de volver a enviar.', 'error'); return; }

      var datos = datosDe(form), id = nuevoId();
      datos.marca = cfg.marca; datos.formulario = cfg.formulario;
      Object.keys(origen).forEach(function (k) { if (!datos[k]) datos[k] = origen[k]; });
      datos.pagina = location.origin + location.pathname;
      datos.idioma = document.documentElement.lang || '';
      datos.event_id = id;
      datos.enviado_en = new Date().toISOString();
      var waTexto = cfg.waTexto || ('Hola ' + (cfg.marca || '') + ', soy ' + (datos.nombre || '') + '. Quiero hacer una consulta.');

      if (!cfg.endpoint) { avisar(estado, 'Vista previa: no se envió. Falta conectar el formulario al CRM.', 'error'); return; }

      var boton = form.querySelector('[type="submit"]');
      form.setAttribute('aria-busy', 'true'); if (boton) boton.disabled = true;
      avisar(estado, 'Enviando…', 'enviando');
      guardar(ULTIMO, Date.now());

      var ctrl = window.AbortController ? new AbortController() : null;
      var reloj = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      fetch(cfg.endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(datos), signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        clearTimeout(reloj);
        if (r.ok) return r;
        return r.json().catch(function () { return {}; }).then(function (j) { var err = new Error(r.status); err.campos = j && j.errores; throw err; });
      }).then(function () {
        var marca = { event_id: id, marca: cfg.marca, formulario: cfg.formulario };
        if (cfg.gracias) {
          var destino = new URL(cfg.gracias, location.href);
          marca.gracias = destino.pathname; guardar(OK, marca);
          location.assign(destino.href);
          return;
        }
        empujar({ event: 'generate_lead', event_id: id, marca: cfg.marca, formulario: cfg.formulario });
        form.reset();
        form.removeAttribute('aria-busy'); if (boton) boton.disabled = false;
        avisar(estado, cfg.msgOk || 'Recibimos tu solicitud. Te contactaremos pronto.', 'ok');
      }).catch(function (err) {
        clearTimeout(reloj);
        guardar(ULTIMO, null);
        form.removeAttribute('aria-busy'); if (boton) boton.disabled = false;
        var campos = err && err.campos;
        if (campos && typeof campos === 'object') {
          Object.keys(campos).forEach(function (k) {
            var el = form.querySelector('[name="' + k + '"]');
            if (!el) Object.keys(ALIAS).forEach(function (a) { if (ALIAS[a] === k && !el) el = form.querySelector('[name="' + a + '"]'); });
            if (el) el.setAttribute('aria-invalid', 'true');
          });
          avisar(estado, 'Revisa los campos marcados.', 'error');
          return;
        }
        if (cfg.wa) avisar(estado, cfg.msgError || 'No pudimos enviar tu solicitud. Inténtalo de nuevo o', 'error', cfg.wa, waTexto, cfg.waEnlace);
        else avisar(estado, cfg.msgError || 'No pudimos enviar tu solicitud. Inténtalo de nuevo en unos minutos.', 'error');
      });
    }, true);
  }


  // 3 · Contactos fuera del formulario (WhatsApp, Calendly, teléfono y correo)
  // Cada clic dispara el evento «contacto» con su canal, para medirlo como conversión secundaria.
  // WhatsApp sale con un código de referencia y Calendly con los UTM, para que el contacto entre a LeadFlow con su origen.
  // El <body> puede llevar data-marca="ENLACE" y data-ref="SMART-HUNTING" (si no, se toman del primer formulario).
  function fuente() {
    var o = origen || {}, s = String(o.utm_source || '').toLowerCase();
    if (o.gclid || o.gbraid || o.wbraid || /google/.test(s)) return 'GOOGLE';
    if (o.fbclid || /facebook|instagram|meta|^fb$|^ig$/.test(s)) return 'META';
    if (/linkedin/.test(s)) return 'LINKEDIN';
    return s ? s.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 20) : 'WEB';
  }
  function canalDe(href) {
    if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) return 'whatsapp';
    if (/^https:\/\/calendly\.com\//i.test(href)) return 'calendly';
    if (/^tel:/i.test(href)) return 'telefono';
    if (/^mailto:/i.test(href)) return 'correo';
    return '';
  }
  function marcar(a) {
    var href = a.getAttribute('href') || '', canal = canalDe(href);
    if (!canal || a.__aliveContacto) return;
    a.__aliveContacto = true;
    var f = document.querySelector('form[data-lead]'), b = document.body.dataset;
    var marca = b.marca || (f && f.dataset.marca) || '', ref = b.ref || (f && f.dataset.formulario) || 'WEB';
    var codigo = (String(ref).toUpperCase() + '-' + fuente()).replace(/\s+/g, '-');
    try {
      var u = new URL(href);
      if (canal === 'whatsapp') {
        var t = u.searchParams.get('text') || ('Hola ' + marca + ', quiero hacer una consulta.');
        if (t.indexOf('[Ref. ') < 0) u.searchParams.set('text', '[Ref. ' + codigo + '] ' + t);
        a.setAttribute('href', u.toString());
      } else if (canal === 'calendly') {
        var o = origen || {};
        var utm = { utm_source: o.utm_source || (fuente() === 'WEB' ? 'web' : fuente().toLowerCase()), utm_medium: o.utm_medium || (o.gclid || o.gbraid || o.wbraid || o.fbclid ? 'cpc' : 'landing'),
          utm_campaign: o.utm_campaign || String(ref).toLowerCase(), utm_term: o.utm_term || '',
          utm_content: o.utm_content || (o.gclid ? 'gclid:' + o.gclid : o.fbclid ? 'fbclid:' + o.fbclid : '') };
        Object.keys(utm).forEach(function (k) { if (utm[k]) u.searchParams.set(k, String(utm[k]).slice(0, 255)); });
        a.setAttribute('href', u.toString());
      }
    } catch (e) { }
    a.addEventListener('click', function () {
      empujar({ event: 'contacto', canal: canal, marca: marca, ref: codigo, pagina: location.pathname });
    });
  }
  function contactos() { Array.prototype.forEach.call(document.querySelectorAll('a[href]'), marcar); }

  function iniciar() { Array.prototype.forEach.call(document.querySelectorAll('form[data-lead]'), preparar); contactos(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
