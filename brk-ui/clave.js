/* Cambiar contraseña (mismo archivo en todas). Cada app define window.brkClave(actual, nueva). */
(function () {
  function el(tag, cls, txt) { var n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  var menu = null;
  function cerrarMenu() { if (menu) { menu.remove(); menu = null; } }

  function formulario() {
    var d = el('dialog', 'brk-dlg'), f = el('form'), err = el('p', 'brk-dlg-err'), bar = el('div', 'brk-dlg-btns');
    d.setAttribute('aria-label', 'Cambiar contraseña'); f.noValidate = true;
    f.appendChild(el('h2', 'brk-dlg-t', 'Cambiar contraseña'));
    f.appendChild(el('p', 'brk-dlg-m', 'Quedará igual en todas las apps BRK.'));
    var campos = [['Contraseña actual', 'current-password'], ['Nueva (mínimo 8 caracteres)', 'new-password'], ['Repetir nueva', 'new-password']].map(function (c) {
      var i = el('input', 'brk-dlg-in'); i.type = 'password'; i.placeholder = c[0]; i.autocomplete = c[1]; i.setAttribute('aria-label', c[0]); f.appendChild(i); return i;
    });
    err.setAttribute('role', 'alert'); f.appendChild(err);
    var no = el('button', 'brk-dlg-no', 'Cancelar'), si = el('button', 'brk-dlg-ok', 'Guardar');
    no.type = 'button'; si.type = 'submit'; bar.appendChild(no); bar.appendChild(si); f.appendChild(bar); d.appendChild(f);
    no.addEventListener('click', function () { d.close(); });
    d.addEventListener('close', function () { d.remove(); });
    d.addEventListener('keydown', function (e) { e.stopPropagation(); });
    d.addEventListener('click', function (e) { e.stopPropagation(); });
    f.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopPropagation();
      var a = campos[0].value, n = campos[1].value;
      if (!a || !n) { err.textContent = 'Completa los tres campos.'; return; }
      if (n.length < 8) { err.textContent = 'La nueva contraseña debe tener mínimo 8 caracteres.'; return; }
      if (n !== campos[2].value) { err.textContent = 'Las contraseñas nuevas no coinciden.'; return; }
      err.textContent = ''; si.disabled = true; si.textContent = 'Guardando…';
      Promise.resolve().then(function () { return window.brkClave(a, n); }).then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || 'No se pudo cambiar la contraseña.');
        d.close();
        window.brk.alert('Tu contraseña cambió en todas tus apps BRK.\nLas demás sesiones abiertas se cerraron.', { titulo: 'Listo' });
      }).catch(function (x) {
        si.disabled = false; si.textContent = 'Guardar';
        err.textContent = /^RPC|fetch|network/i.test(x.message) ? 'No se pudo conectar. Intenta de nuevo.' : x.message;
      });
    });
    document.body.appendChild(d); d.showModal(); campos[0].focus();
  }

  function abrirMenu(caja) {
    if (menu) return cerrarMenu();
    var r = caja.getBoundingClientRect();
    menu = el('div', 'brk-menu');
    var b = el('button', 'brk-menu-op', 'Cambiar contraseña'); b.type = 'button';
    b.addEventListener('click', function () { cerrarMenu(); formulario(); });
    menu.appendChild(b); document.body.appendChild(menu);
    menu.style.top = (r.bottom + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(r.right - menu.offsetWidth, window.innerWidth - menu.offsetWidth - 8)) + 'px';
    b.focus();
  }

  function preparar() {
    var caja = document.querySelector('.brk-hd .brk-user');
    if (!caja || caja.querySelector('.brk-mas')) return;
    var mas = el('button', 'brk-mas', '▾'); mas.type = 'button';
    mas.setAttribute('aria-label', 'Opciones de usuario'); mas.title = 'Cambiar contraseña';
    caja.appendChild(mas); caja.classList.add('brk-con-menu');
    caja.addEventListener('click', function (e) {
      var salir = e.target.closest('button:not(.brk-mas)');
      if (salir) return cerrarMenu();
      e.stopPropagation(); abrirMenu(caja);
    });
  }

  document.addEventListener('click', function (e) { if (menu && !menu.contains(e.target)) cerrarMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') cerrarMenu(); });
  window.addEventListener('resize', cerrarMenu);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', preparar); else preparar();
})();
