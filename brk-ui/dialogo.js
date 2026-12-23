/* Ventanas BRK: reemplazan confirm, alert y prompt del navegador (mismo archivo en todas las apps).
   brk.confirm(msg, {titulo, ok, peligro}) → Promise<true|false>
   brk.alert(msg, {titulo}) → Promise
   brk.prompt(msg, {titulo, ok, valor, tipo}) → Promise<texto|null> */
(function () {
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function abrir(clase, msg, o) {
    o = o || {};
    return new Promise(function (listo) {
      var d = el('dialog', 'brk-dlg'), f = el('form'), bar = el('div', 'brk-dlg-btns'), campo = null, acepto = false;
      d.setAttribute('aria-label', o.titulo || 'Aviso');
      f.noValidate = true;
      f.appendChild(el('h2', 'brk-dlg-t', o.titulo || (clase === 'alert' ? 'Aviso' : 'Confirmar')));
      f.appendChild(el('p', 'brk-dlg-m', msg));
      if (clase === 'prompt') {
        campo = el('input', 'brk-dlg-in'); campo.type = o.tipo || 'text'; campo.value = o.valor || ''; campo.setAttribute('aria-label', msg);
        f.appendChild(campo);
      }
      var no = null;
      if (clase !== 'alert') {
        no = el('button', 'brk-dlg-no', 'Cancelar'); no.type = 'button';
        no.addEventListener('click', function () { d.close(); }); bar.appendChild(no);
      }
      var si = el('button', o.peligro ? 'brk-dlg-del' : 'brk-dlg-ok', o.ok || (clase === 'alert' ? 'Entendido' : 'Confirmar'));
      si.type = 'submit'; bar.appendChild(si); f.appendChild(bar); d.appendChild(f);
      f.addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); acepto = true; d.close(); });
      d.addEventListener('keydown', function (e) { e.stopPropagation(); });
      d.addEventListener('click', function (e) { e.stopPropagation(); });
      d.addEventListener('close', function () {
        var v = campo ? campo.value : null; d.remove();
        listo(clase === 'prompt' ? (acepto ? v : null) : acepto);
      });
      document.body.appendChild(d); d.showModal();
      (campo || (o.peligro && no) || si).focus();
    });
  }
  window.brk = window.brk || {};
  window.brk.confirm = function (m, o) { return abrir('confirm', m, o); };
  window.brk.alert = function (m, o) { return abrir('alert', m, o); };
  window.brk.prompt = function (m, o) { return abrir('prompt', m, o); };
})();

/* Indicador de carga: todo bloque que diga "Cargando …" muestra el mismo giro Neón */
(function () {
  var RE = /^\s*Cargando[^\n]{0,60}(…|\.\.\.)\s*$/;
  function revisar(n) {
    if (!n || n.nodeType !== 1 || /^(BUTTON|OPTION|SELECT|INPUT|TEXTAREA|SCRIPT|STYLE)$/.test(n.tagName)) return;
    var es = !n.children.length && RE.test(n.textContent) && !n.closest('.brk-login,button,.toast,.notification') &&
      getComputedStyle(n).display !== 'inline' && !n.parentElement.querySelector('[class*="spin"],[class*="loader"]');
    n.classList.toggle('brk-cargando', es);
  }
  function arbol(n) {
    if (n.nodeType === 3) return revisar(n.parentElement);
    if (n.nodeType !== 1) return;
    revisar(n); Array.prototype.forEach.call(n.getElementsByTagName('*'), function (h) { if (!h.children.length && (h.textContent.indexOf('Cargando') > -1 || h.classList.contains('brk-cargando'))) revisar(h); });
  }
  function iniciar() {
    arbol(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') return revisar(m.target.parentElement);
        revisar(m.target); Array.prototype.forEach.call(m.addedNodes, arbol);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
})();
