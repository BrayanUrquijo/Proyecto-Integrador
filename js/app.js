/* =========================================================
   ELPUNTOTECH - ORQUESTADOR PRINCIPAL, LOGIN DEMO Y NAVEGACIÓN
   ========================================================= */

(function () {
  document.addEventListener('DOMContentLoaded', function () {
    // 1. Inicializar UI global (funciona en index.html y páginas secundarias)
    if (window.ElPuntoUI) {
      window.ElPuntoUI.iniciarTema();
      window.ElPuntoUI.iniciarMenuColapsable();
      window.ElPuntoUI.iniciarPaginasInformativas();
    }

    const pantallaLogin = document.getElementById('pantalla-login');
    const appPC = document.getElementById('app-pc');
    if (!pantallaLogin || !appPC) return;

    const state = window.ElPuntoState;
    const notify = window.mostrarNotificacionPOS;

    // 2. Inicializar módulos funcionales del POS
    if (window.iniciarModuloFacturacion) window.iniciarModuloFacturacion();
    if (window.iniciarModuloInventario) window.iniciarModuloInventario();
    if (window.iniciarModuloDirectorio) window.iniciarModuloDirectorio();

    // 3. Navegación interna entre vistas del workspace (sin recargar página)
    function activarVistaWorkspace(nombreVista) {
      const destino = state.TITULOS_VISTAS[nombreVista] ? nombreVista : 'bienvenida';
      document.querySelectorAll('.vista-workspace').forEach(function (sec) {
        sec.style.display = sec.dataset.vista === destino ? 'block' : 'none';
      });
      document.querySelectorAll('.item-nav-lateral[data-nav-vista]').forEach(function (btn) {
        btn.classList.toggle('activo', btn.dataset.navVista === destino);
      });
      const rutaEl = document.getElementById('ruta-actual-topbar');
      if (rutaEl) {
        rutaEl.textContent = state.TITULOS_VISTAS[destino] || 'Panel Principal';
      }
    }

    document.querySelectorAll('[data-nav-vista]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        if (el.tagName === 'A') {
          e.preventDefault();
        }
        const destino = el.dataset.navVista;
        activarVistaWorkspace(destino);
        if (window.location.hash !== '#' + destino) {
          window.location.hash = destino;
        }
      });
    });

    window.addEventListener('hashchange', function () {
      const vistaHash = (window.location.hash || '').replace('#', '').toLowerCase();
      if (state.TITULOS_VISTAS[vistaHash] && !appPC.classList.contains('oculto')) {
        activarVistaWorkspace(vistaHash);
      }
    });

    // 4. Control de sesión demo
    function entrarAlSistema(cuenta) {
      try {
        sessionStorage.setItem('elpuntotech_sesion', JSON.stringify(cuenta));
      } catch (e) {}

      pantallaLogin.classList.add('oculto');
      appPC.classList.remove('oculto');

      const saludoRol = document.getElementById('bienvenida-saludo-rol');
      const userTop = document.getElementById('topbar-usuario-nombre');
      const rolTop = document.getElementById('topbar-usuario-rol');

      if (saludoRol) {
        saludoRol.textContent =
          'Sesión activa: ' + cuenta.nombre + ' · Rol: ' + cuenta.rol;
      }
      if (userTop) userTop.textContent = cuenta.nombre;
      if (rolTop) rolTop.textContent = cuenta.rol;

      const hashInicial = (window.location.hash || '').replace('#', '').toLowerCase();
      if (state.TITULOS_VISTAS[hashInicial]) {
        activarVistaWorkspace(hashInicial);
      } else {
        activarVistaWorkspace('bienvenida');
      }

      if (window.ElPuntoFacturacion) {
        window.ElPuntoFacturacion.renderizarProductosFacturacion('');
        window.ElPuntoFacturacion.renderizarTicketFactura();
      }
      if (window.ElPuntoInventario) {
        window.ElPuntoInventario.renderizarCatalogo('');
      }
      if (window.ElPuntoDirectorio) {
        window.ElPuntoDirectorio.renderizarDirectorio();
      }
    }

    function cerrarSesionDemo() {
      try {
        sessionStorage.removeItem('elpuntotech_sesion');
      } catch (e) {}
      appPC.classList.add('oculto');
      pantallaLogin.classList.remove('oculto');
      window.location.hash = '';
      notify('Sesión cerrada correctamente', 'logout');
    }

    const btnCerrarSesion = document.getElementById('btn-cerrar-sesion');
    if (btnCerrarSesion) {
      btnCerrarSesion.addEventListener('click', cerrarSesionDemo);
    }

    // 5. Eventos del formulario de Login y Tabla Demo
    const formLogin = document.getElementById('form-login-demo');
    const inputUsuario = document.getElementById('login-usuario');
    const inputClave = document.getElementById('login-clave');
    const alertaLogin = document.getElementById('alerta-login-error');

    document.querySelectorAll('[data-demo-rellenar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cuenta = state.CUENTAS_DEMO[btn.dataset.demoRellenar];
        if (!cuenta) return;
        inputUsuario.value = cuenta.usuario;
        inputClave.value = cuenta.clave;
        if (alertaLogin) alertaLogin.classList.remove('visible');
        notify('Credenciales cargadas: ' + cuenta.rol, 'person');
      });
    });

    document.querySelectorAll('[data-demo-entrar]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const cuenta = state.CUENTAS_DEMO[btn.dataset.demoEntrar];
        if (!cuenta) return;
        entrarAlSistema(cuenta);
        notify('Bienvenido a ElPuntoTech (' + cuenta.rol + ')', 'verified_user');
      });
    });

    if (formLogin) {
      formLogin.addEventListener('submit', function (e) {
        e.preventDefault();
        const u = (inputUsuario.value || '').trim().toLowerCase();
        const c = (inputClave.value || '').trim();
        const cuenta = state.CUENTAS_DEMO[u];

        if (!cuenta || cuenta.clave !== c) {
          if (alertaLogin) {
            alertaLogin.textContent =
              'Usuario o contraseña incorrectos. Usa una cuenta de la tabla demo (clave: 1234).';
            alertaLogin.classList.add('visible');
          }
          return;
        }
        if (alertaLogin) alertaLogin.classList.remove('visible');
        entrarAlSistema(cuenta);
        notify('Bienvenido a ElPuntoTech (' + cuenta.rol + ')', 'verified_user');
      });
    }

    // 6. Restaurar sesión si ya estaba abierta en sessionStorage
    try {
      const sesionPrevia = JSON.parse(sessionStorage.getItem('elpuntotech_sesion') || 'null');
      if (sesionPrevia && sesionPrevia.usuario) {
        entrarAlSistema(sesionPrevia);
      }
    } catch (e) {}
  });
})();
