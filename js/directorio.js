/* =========================================================
   ELPUNTOTECH - MÓDULO DE CLIENTES, PROVEEDORES Y CONFIGURACIÓN
   ========================================================= */

(function () {
  function iniciarModuloDirectorio() {
    const state = window.ElPuntoState;
    const notify = window.mostrarNotificacionPOS;
    if (!state) return;

    function renderizarDirectorio() {
      const cont = document.getElementById('lista-directorio-pc');
      if (!cont) return;
      const filtrados = state.directorio.filter(function (item) {
        return state.filtroDirectorio === 'todos' || item.tipo === state.filtroDirectorio;
      });

      cont.innerHTML = filtrados
        .map(function (ent) {
          const etiquetaTipo = ent.tipo === 'cliente' ? 'Cliente' : 'Proveedor';
          return (
            '<div class="fila-entidad-pc">' +
            '<div class="info-entidad-izq">' +
            '<div class="avatar-circular-entidad">' +
            ent.nombre.charAt(0).toUpperCase() +
            '</div>' +
            '<div>' +
            '<div style="display:flex;align-items:center;gap:0.5rem;">' +
            '<strong style="color:var(--text-primary);">' +
            ent.nombre +
            '</strong>' +
            '<span class="badge-mono">' +
            etiquetaTipo +
            '</span>' +
            '</div>' +
            '<span style="font-size:0.82rem;color:var(--text-secondary);">' +
            ent.documento +
            ' · ' +
            ent.direccion +
            '</span>' +
            '</div>' +
            '</div>' +
            '<div style="display:flex;gap:0.45rem;">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-ent="' +
            ent.id +
            '"><i class="material-icons" style="font-size:1rem;">edit</i>Editar</button>' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-ent="' +
            ent.id +
            '"><i class="material-icons" style="font-size:1rem;">delete</i>Borrar</button>' +
            '</div>' +
            '</div>'
          );
        })
        .join('');

      cont.querySelectorAll('[data-editar-ent]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = Number(btn.dataset.editarEnt);
          const ent = state.directorio.find(function (e) {
            return e.id === id;
          });
          if (!ent) return;
          state.entidadEditandoId = ent.id;
          document.getElementById('titulo-form-entidad').textContent = 'Editar Registro';
          document.getElementById('ent-tipo').value = ent.tipo;
          document.getElementById('ent-nombre').value = ent.nombre;
          document.getElementById('ent-documento').value = ent.documento;
          document.getElementById('ent-direccion').value = ent.direccion;
          document.getElementById('ent-contacto').value = ent.contacto;
        });
      });

      cont.querySelectorAll('[data-borrar-ent]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const id = Number(btn.dataset.borrarEnt);
          state.directorio = state.directorio.filter(function (e) {
            return e.id !== id;
          });
          renderizarDirectorio();
          notify('Registro eliminado del directorio', 'delete');
        });
      });
    }

    document.querySelectorAll('[data-filtro-dir]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.filtroDirectorio = btn.dataset.filtroDir;
        document.querySelectorAll('[data-filtro-dir]').forEach(function (b) {
          b.className =
            b.dataset.filtroDir === state.filtroDirectorio
              ? 'btn-pos-primario btn-pos-sm'
              : 'btn-pos-secundario btn-pos-sm';
        });
        renderizarDirectorio();
      });
    });

    const btnNuevoDir = document.getElementById('btn-nuevo-directorio');
    const formDirectorio = document.getElementById('form-directorio-pc');
    const btnDescartarDir = document.getElementById('btn-descartar-entidad');

    function limpiarFormDirectorio() {
      state.entidadEditandoId = null;
      if (formDirectorio) formDirectorio.reset();
      const t = document.getElementById('titulo-form-entidad');
      if (t) t.textContent = 'Crear Nuevo Registro';
    }

    if (btnNuevoDir) btnNuevoDir.addEventListener('click', limpiarFormDirectorio);
    if (btnDescartarDir) btnDescartarDir.addEventListener('click', limpiarFormDirectorio);

    if (formDirectorio) {
      formDirectorio.addEventListener('submit', function (e) {
        e.preventDefault();
        const tipo = document.getElementById('ent-tipo').value;
        const nombre = document.getElementById('ent-nombre').value.trim();
        const documento = document.getElementById('ent-documento').value.trim();
        const direccion = document.getElementById('ent-direccion').value.trim();
        const contacto = document.getElementById('ent-contacto').value.trim();

        if (!nombre) {
          notify('Ingresa el nombre del cliente o proveedor', 'warning');
          return;
        }

        if (state.entidadEditandoId !== null) {
          const idx = state.directorio.findIndex(function (item) {
            return item.id === state.entidadEditandoId;
          });
          if (idx !== -1) {
            state.directorio[idx] = {
              id: state.entidadEditandoId,
              tipo: tipo,
              nombre: nombre,
              documento: documento || 'Sin documento',
              direccion: direccion || 'Sin dirección',
              contacto: contacto || 'Sin contacto'
            };
          }
          notify('Registro actualizado correctamente', 'save');
        } else {
          state.directorio.unshift({
            id: Date.now(),
            tipo: tipo,
            nombre: nombre,
            documento: documento || 'Sin documento',
            direccion: direccion || 'Sin dirección',
            contacto: contacto || 'Sin contacto'
          });
          notify('Nuevo registro guardado en el directorio', 'person_add');
        }
        limpiarFormDirectorio();
        renderizarDirectorio();
      });
    }

    // --- Subpaneles de Opciones y Configuración ---
    document.querySelectorAll('[data-opcion-panel]').forEach(function (card) {
      card.addEventListener('click', function () {
        const objetivo = card.dataset.opcionPanel;
        document.querySelectorAll('[data-opcion-panel]').forEach(function (c) {
          c.classList.toggle('activa', c.dataset.opcionPanel === objetivo);
        });
        document.querySelectorAll('.subpanel-opcion-pc').forEach(function (panel) {
          panel.style.display = panel.id === 'subpanel-' + objetivo ? 'block' : 'none';
        });
      });
    });

    const formConfigDian = document.getElementById('form-config-dian');
    if (formConfigDian) {
      formConfigDian.addEventListener('submit', function (e) {
        e.preventDefault();
        notify('Parámetros empresariales y de facturación DIAN guardados', 'verified');
      });
    }

    window.ElPuntoDirectorio = {
      renderizarDirectorio: renderizarDirectorio
    };
  }

  window.iniciarModuloDirectorio = iniciarModuloDirectorio;
})();
