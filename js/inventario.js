/* =========================================================
   ELPUNTOTECH - MÓDULO DE INVENTARIO Y CATÁLOGO (CRUD)
   ========================================================= */

(function () {
  function iniciarModuloInventario() {
    const state = window.ElPuntoState;
    const notify = window.mostrarNotificacionPOS;
    if (!state) return;

    function actualizarMetricasCatalogo() {
      const metricaSku = document.getElementById('metrica-referencias-catalogo');
      if (metricaSku) {
        metricaSku.textContent = state.productos.length + ' SKU';
      }
    }

    function generarSiguienteSku() {
      let maxNum = 100;
      state.productos.forEach(function (p) {
        const match = p.id.match(/(\d+)$/);
        if (match) {
          const num = parseInt(match[1], 10);
          if (num > maxNum) maxNum = num;
        }
      });
      return 'SKU-EL-' + (maxNum + 1);
    }

    function seleccionarDetalleCatalogo(prod) {
      const iconoEl = document.getElementById('detalle-cat-icono');
      const nombreEl = document.getElementById('detalle-cat-nombre');
      const catEl = document.getElementById('detalle-cat-categoria');
      const skuEl = document.getElementById('detalle-cat-sku');
      const precioEl = document.getElementById('detalle-cat-precio');
      const descEl = document.getElementById('detalle-cat-desc');
      const stockEl = document.getElementById('detalle-cat-stock');

      if (!prod) {
        state.productoSeleccionadoSku = null;
        if (iconoEl) iconoEl.textContent = 'inventory_2';
        if (skuEl) skuEl.textContent = 'SIN SKU';
        if (catEl) catEl.textContent = 'Catálogo vacío';
        if (nombreEl) nombreEl.textContent = 'No hay productos registrados';
        if (descEl) descEl.textContent = 'Usa el formulario de la derecha para registrar un producto en inventario.';
        if (precioEl) precioEl.textContent = '$ 0';
        if (stockEl) stockEl.textContent = '0 und. disponibles';
        return;
      }

      state.productoSeleccionadoSku = prod.id;
      if (iconoEl) iconoEl.textContent = prod.icono;
      if (nombreEl) nombreEl.textContent = prod.nombre;
      if (catEl) catEl.textContent = prod.categoria;
      if (skuEl) skuEl.textContent = prod.id;
      if (precioEl) precioEl.textContent = state.formatoCOP(prod.precio);
      if (descEl) descEl.textContent = prod.descripcion;
      if (stockEl) {
        stockEl.textContent =
          prod.stock + (prod.stock === 1 ? ' und. disponible' : ' und. disponibles');
      }
    }

    function cargarProductoEnFormulario(prod) {
      if (!prod) return;
      state.productoEditandoSku = prod.id;
      const tituloForm = document.getElementById('titulo-form-producto');
      if (tituloForm) tituloForm.textContent = 'Editar Producto (' + prod.id + ')';

      document.getElementById('prod-sku').value = prod.id;
      document.getElementById('prod-nombre').value = prod.nombre;
      document.getElementById('prod-categoria').value = prod.categoria;
      document.getElementById('prod-icono').value = prod.icono;
      document.getElementById('prod-precio').value = prod.precio;
      document.getElementById('prod-stock').value = prod.stock;
      document.getElementById('prod-descripcion').value = prod.descripcion;
    }

    function limpiarFormProducto() {
      state.productoEditandoSku = null;
      const formProd = document.getElementById('form-producto-pc');
      if (formProd) formProd.reset();
      const tituloForm = document.getElementById('titulo-form-producto');
      if (tituloForm) tituloForm.textContent = 'Crear Nuevo Producto';
      const inputSku = document.getElementById('prod-sku');
      if (inputSku) inputSku.value = generarSiguienteSku();
    }

    function renderizarCatalogo(filtro) {
      const tbody = document.getElementById('tabla-productos-catalogo');
      if (!tbody) return;
      const q = (filtro || '').toLowerCase();
      const lista = state.productos.filter(function (p) {
        return (
          p.nombre.toLowerCase().includes(q) ||
          p.categoria.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q)
        );
      });

      const actual =
        lista.find(function (p) {
          return p.id === state.productoSeleccionadoSku;
        }) || lista[0] || null;

      seleccionarDetalleCatalogo(actual);
      actualizarMetricasCatalogo();

      if (lista.length === 0) {
        tbody.innerHTML =
          '<tr><td colspan="6" style="text-align:center;padding:1.75rem;color:var(--text-secondary);">No se encontraron productos que coincidan con la búsqueda.</td></tr>';
        return;
      }

      tbody.innerHTML = lista
        .map(function (p) {
          const claseFila =
            p.id === state.productoSeleccionadoSku ? 'fila-catalogo-seleccionada' : '';
          const claseStock = p.stock <= 5 ? 'stock-bajo-texto' : '';
          return (
            '<tr class="' +
            claseFila +
            '" style="cursor:pointer;" data-ver-prod="' +
            p.id +
            '">' +
            '<td class="celda-codigo">' +
            p.id +
            '</td>' +
            '<td><strong style="color:var(--text-primary);">' +
            p.nombre +
            '</strong></td>' +
            '<td>' +
            p.categoria +
            '</td>' +
            '<td class="' +
            claseStock +
            '">' +
            p.stock +
            ' und.</td>' +
            '<td class="celda-codigo">' +
            state.formatoCOP(p.precio) +
            '</td>' +
            '<td>' +
            '<div class="acciones-tabla-catalogo">' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" data-editar-prod="' +
            p.id +
            '" title="Editar producto"><i class="material-icons" style="font-size:0.95rem;">edit</i></button>' +
            '<button type="button" class="btn-pos-secundario btn-pos-sm" style="color:#ef4444;" data-borrar-prod="' +
            p.id +
            '" title="Eliminar producto"><i class="material-icons" style="font-size:0.95rem;">delete</i></button>' +
            '</div>' +
            '</td>' +
            '</tr>'
          );
        })
        .join('');

      tbody.querySelectorAll('[data-ver-prod]').forEach(function (fila) {
        fila.addEventListener('click', function (e) {
          if (e.target.closest('button')) return;
          const encontrado = state.productos.find(function (item) {
            return item.id === fila.dataset.verProd;
          });
          if (encontrado) {
            seleccionarDetalleCatalogo(encontrado);
            tbody.querySelectorAll('tr').forEach(function (tr) {
              tr.classList.remove('fila-catalogo-seleccionada');
            });
            fila.classList.add('fila-catalogo-seleccionada');
          }
        });
      });

      tbody.querySelectorAll('[data-editar-prod]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const encontrado = state.productos.find(function (item) {
            return item.id === btn.dataset.editarProd;
          });
          if (encontrado) {
            seleccionarDetalleCatalogo(encontrado);
            cargarProductoEnFormulario(encontrado);
          }
        });
      });

      tbody.querySelectorAll('[data-borrar-prod]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const skuBorrar = btn.dataset.borrarProd;
          const prodBorrar = state.productos.find(function (item) {
            return item.id === skuBorrar;
          });
          if (!prodBorrar) return;

          state.productos = state.productos.filter(function (item) {
            return item.id !== skuBorrar;
          });
          state.carritoFactura = state.carritoFactura.filter(function (item) {
            return item.id !== skuBorrar;
          });

          if (state.productoEditandoSku === skuBorrar) {
            limpiarFormProducto();
          }

          const inputBuscarPos = document.getElementById('buscador-productos-pos');
          renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
          if (window.ElPuntoFacturacion) {
            window.ElPuntoFacturacion.renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
            window.ElPuntoFacturacion.renderizarTicketFactura();
          }
          notify('Producto "' + prodBorrar.nombre + '" eliminado', 'delete');
        });
      });
    }

    const inputBuscarCat = document.getElementById('buscador-catalogo-pc');
    if (inputBuscarCat) {
      inputBuscarCat.addEventListener('input', function () {
        renderizarCatalogo(inputBuscarCat.value);
      });
    }

    const btnNuevoProducto = document.getElementById('btn-nuevo-producto');
    if (btnNuevoProducto) {
      btnNuevoProducto.addEventListener('click', function () {
        limpiarFormProducto();
        const inputNombre = document.getElementById('prod-nombre');
        if (inputNombre) inputNombre.focus();
      });
    }

    const btnEditarPreviewCat = document.getElementById('btn-editar-preview-cat');
    if (btnEditarPreviewCat) {
      btnEditarPreviewCat.addEventListener('click', function () {
        const prod = state.productos.find(function (p) {
          return p.id === state.productoSeleccionadoSku;
        });
        if (prod) cargarProductoEnFormulario(prod);
      });
    }

    const btnDescartarProd = document.getElementById('btn-descartar-producto');
    if (btnDescartarProd) {
      btnDescartarProd.addEventListener('click', limpiarFormProducto);
    }

    const formProducto = document.getElementById('form-producto-pc');
    if (formProducto) {
      limpiarFormProducto();

      formProducto.addEventListener('submit', function (e) {
        e.preventDefault();
        const sku = document.getElementById('prod-sku').value.trim().toUpperCase();
        const nombre = document.getElementById('prod-nombre').value.trim();
        const categoria = document.getElementById('prod-categoria').value;
        const icono = document.getElementById('prod-icono').value;
        const precio = Number(document.getElementById('prod-precio').value);
        const stock = parseInt(document.getElementById('prod-stock').value, 10);
        const descripcion = document.getElementById('prod-descripcion').value.trim();

        if (!sku || !nombre) {
          notify('Completa el código SKU y el nombre del producto', 'warning');
          return;
        }
        if (isNaN(precio) || precio <= 0) {
          notify('Ingresa un precio unitario válido mayor a $ 0', 'warning');
          return;
        }
        if (isNaN(stock) || stock < 0) {
          notify('El stock disponible debe ser 0 o mayor', 'warning');
          return;
        }

        const skuDuplicado = state.productos.some(function (p) {
          return p.id.toUpperCase() === sku && p.id !== state.productoEditandoSku;
        });
        if (skuDuplicado) {
          notify('Ya existe un producto registrado con el código ' + sku, 'warning');
          return;
        }

        const datosProducto = {
          id: sku,
          nombre: nombre,
          categoria: categoria,
          icono: icono,
          precio: precio,
          stock: stock,
          descripcion: descripcion || 'Componente electrónico disponible en inventario.'
        };

        if (state.productoEditandoSku !== null) {
          const idx = state.productos.findIndex(function (p) {
            return p.id === state.productoEditandoSku;
          });
          if (idx !== -1) {
            state.productos[idx] = datosProducto;
          }
          const itemCarrito = state.carritoFactura.find(function (c) {
            return c.id === state.productoEditandoSku;
          });
          if (itemCarrito) {
            itemCarrito.id = datosProducto.id;
            itemCarrito.nombre = datosProducto.nombre;
            itemCarrito.precio = datosProducto.precio;
            if (itemCarrito.cantidad > datosProducto.stock) {
              itemCarrito.cantidad = Math.max(1, datosProducto.stock);
            }
          }
          state.productoSeleccionadoSku = datosProducto.id;
          notify('Producto ' + datosProducto.id + ' actualizado', 'save');
        } else {
          state.productos.unshift(datosProducto);
          state.productoSeleccionadoSku = datosProducto.id;
          notify('Producto ' + datosProducto.id + ' agregado al catálogo', 'add_circle');
        }

        const inputBuscarPos = document.getElementById('buscador-productos-pos');
        limpiarFormProducto();
        renderizarCatalogo(inputBuscarCat ? inputBuscarCat.value : '');
        if (window.ElPuntoFacturacion) {
          window.ElPuntoFacturacion.renderizarProductosFacturacion(inputBuscarPos ? inputBuscarPos.value : '');
          window.ElPuntoFacturacion.renderizarTicketFactura();
        }
      });
    }

    window.ElPuntoInventario = {
      renderizarCatalogo: renderizarCatalogo
    };
  }

  window.iniciarModuloInventario = iniciarModuloInventario;
})();
