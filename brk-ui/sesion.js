/* Sesión BRK: se cierra sola a las 12 horas en todas las apps (mismo archivo en todas). */
(function () {
  var K = 'brk_inicio_sesion', MAX = 12 * 60 * 60 * 1000;
  var A = 'brk_sesion_vencida';
  function avisar() {
    var m = document.querySelector('.brk-login .brk-msg');
    if (!m || !m.getClientRects().length && !document.querySelector('.brk-login input[type=password]')) return;
    try { if (!sessionStorage.getItem(A)) return; } catch (e) { return; }
    m.textContent = 'Tu sesión venció (12 horas). Ingresa de nuevo.'; m.classList.remove('hidden');
  }
  function revisar() {
    var b = document.querySelector('.brk-hd .brk-user button:not(.brk-mas)');
    if (!b || !b.getClientRects().length) return; // no hay sesión abierta en pantalla
    try {
      var t = Number(sessionStorage.getItem(K));
      if (!t) { sessionStorage.setItem(K, Date.now()); return; }
      if (Date.now() - t < MAX) return;
      sessionStorage.removeItem(K);
    } catch (e) { return; }
    try { sessionStorage.setItem(A, '1'); } catch (e) {}
    document.querySelectorAll('dialog.brk-dlg').forEach(function (d) { d.close(); });
    b.click(); // mismo cierre que el botón SALIR de cada app (algunas recargan la página)
    setTimeout(avisar, 400);
  }
  function reiniciar() { try { sessionStorage.removeItem(K); sessionStorage.removeItem(A); } catch (e) {} }
  // Al escribir la contraseña de ingreso o al salir, el conteo empieza de cero
  document.addEventListener('input', function (e) { if (e.target.type === 'password' && e.target.closest('.brk-login')) reiniciar(); }, true);
  document.addEventListener('submit', function (e) { if (e.target.closest('.brk-login')) reiniciar(); }, true);
  document.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    if (e.target.closest('.brk-login button')) reiniciar();
    // SALIR manual: también reinicia (el cierre automático ya borró el conteo antes)
    else if (e.isTrusted && e.target.closest('.brk-hd .brk-user button:not(.brk-mas)')) reiniciar();
  }, true);
  window.addEventListener('load', function () { setTimeout(avisar, 300); setTimeout(revisar, 1500); });
  setInterval(revisar, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revisar(); });
})();
