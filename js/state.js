/* =========================================================
   ELPUNTOTECH - ESTADO GLOBAL, DATOS INICIALES Y UTILIDADES
   ========================================================= */

(function () {
  const CUENTAS_DEMO = {
    'caja.mostrador01': {
      usuario: 'caja.mostrador01',
      clave: '1234',
      nombre: 'Mostrador 01',
      rol: 'Empleado de Caja',
      permisos: 'Facturación · Catálogo · Clientes'
    },
    'admin.elpuntotech': {
      usuario: 'admin.elpuntotech',
      clave: '1234',
      nombre: 'Admin Sistema',
      rol: 'Administrador',
      permisos: 'Inventario · Roles · Proveedores · Caja'
    },
    'gerencia.general': {
      usuario: 'gerencia.general',
      clave: '1234',
      nombre: 'Gerencia General',
      rol: 'Gerente',
      permisos: 'Reportes · DIAN · Control Total'
    }
  };

  const PRODUCTOS_INICIALES = [
    {
      id: 'SKU-EL-101',
      nombre: 'Kit Desarrollo ESP32 Wi-Fi + BT',
      categoria: 'Microcontroladores',
      precio: 42000,
      stock: 28,
      icono: 'memory',
      descripcion: 'Placa dual-core con módulo inalámbrico integrado y cable USB de programación.'
    },
    {
      id: 'SKU-EL-204',
      nombre: 'Multímetro Digital True-RMS',
      categoria: 'Instrumentación',
      precio: 135000,
      stock: 14,
      icono: 'speed',
      descripcion: 'Medición precisa AC/DC, corriente, resistencia, continuidad y capacitancia.'
    },
    {
      id: 'SKU-EL-309',
      nombre: 'Estación de Soldadura 60W',
      categoria: 'Herramientas',
      precio: 189000,
      stock: 9,
      icono: 'precision_manufacturing',
      descripcion: 'Control regulable de temperatura, soporte metálico y puntas intercambiables.'
    },
    {
      id: 'SKU-EL-412',
      nombre: 'Fuente DC Regulable 30V 5A',
      categoria: 'Laboratorio',
      precio: 320000,
      stock: 6,
      icono: 'electrical_services',
      descripcion: 'Fuente de laboratorio de alta estabilidad con pantalla digital y protección.'
    },
    {
      id: 'SKU-EL-518',
      nombre: 'Kit Protoboard 830 Puntos + Jumpers',
      categoria: 'Prototipado',
      precio: 26500,
      stock: 45,
      icono: 'developer_board',
      descripcion: 'Protoboard sin soldadura con fuente 5V/3.3V y 65 cables macho-macho.'
    },
    {
      id: 'SKU-EL-625',
      nombre: 'Osciloscopio Digital Portátil 100MHz',
      categoria: 'Instrumentación',
      precio: 485000,
      stock: 4,
      icono: 'show_chart',
      descripcion: 'Pantalla TFT a color, sonda 10x incluida y captura de formas de onda en tiempo real.'
    }
  ];

  const DIRECTORIO_INICIAL = [
    {
      id: 1,
      tipo: 'cliente',
      nombre: 'Ingeniería ValleTech S.A.S.',
      documento: 'NIT 901.442.810-3',
      direccion: 'Cra. 26 # 28-14, Tuluá',
      contacto: 'compras@valletech.co · 312 458 9012'
    },
    {
      id: 2,
      tipo: 'cliente',
      nombre: 'Carlos Andrés Mejía (Mayorista)',
      documento: 'CC 1.116.245.890',
      direccion: 'Calle 25 # 21-40, Tuluá',
      contacto: 'cmejia.elec@gmail.com · 315 889 1024'
    },
    {
      id: 3,
      tipo: 'proveedor',
      nombre: 'ElectroComponentes Colombia',
      documento: 'NIT 800.193.440-1',
      direccion: 'Zona Industrial Acopi, Yumbo',
      contacto: 'pedidos@electrocomp.com.co · (602) 485 1120'
    },
    {
      id: 4,
      tipo: 'proveedor',
      nombre: 'Importadora Instrumentos Pro',
      documento: 'NIT 900.774.129-8',
      direccion: 'Av. El Dorado # 68C-61, Bogotá',
      contacto: 'ventas@instrumentospro.co · 310 772 3341'
    }
  ];

  const TITULOS_VISTAS = {
    bienvenida: 'Inicio / Bienvenida del Sistema',
    facturacion: 'Ventas / Facturación en Mostrador',
    catalogo: 'Inventario / Catálogo y Vista Previa',
    directorio: 'Directorio / Clientes y Proveedores',
    opciones: 'Sistema / Opciones y Configuración'
  };

  function formatoCOP(valor) {
    return '$ ' + Math.round(valor).toLocaleString('es-CO');
  }

  function calcularDescuentoFactura(subtotal, tipo, valor) {
    const val = Math.max(0, Number(valor) || 0);
    if (tipo === 'fijo') {
      const monto = Math.min(subtotal, val);
      const pctAprox = subtotal > 0 ? Math.round((monto / subtotal) * 100) : 0;
      return {
        monto: monto,
        etiqueta: subtotal > 0 ? pctAprox + '% aprox.' : 'Monto fijo',
        total: Math.max(0, subtotal - monto)
      };
    }
    const pct = Math.min(100, val);
    const monto = subtotal * (pct / 100);
    return {
      monto: monto,
      etiqueta: pct + '%',
      total: Math.max(0, subtotal - monto)
    };
  }

  window.ElPuntoState = {
    CUENTAS_DEMO: CUENTAS_DEMO,
    TITULOS_VISTAS: TITULOS_VISTAS,
    productos: PRODUCTOS_INICIALES.map(function (p) { return Object.assign({}, p); }),
    carritoFactura: [],
    descuentoTipo: 'porcentaje',
    descuentoValor: 0,
    descuentoMotivo: '',
    consecutivoFactura: 101,
    ventasHoyTotal: 0,
    facturasHoyCount: 0,
    directorio: DIRECTORIO_INICIAL.map(function (d) { return Object.assign({}, d); }),
    filtroDirectorio: 'todos',
    entidadEditandoId: null,
    productoSeleccionadoSku: PRODUCTOS_INICIALES.length > 0 ? PRODUCTOS_INICIALES[0].id : null,
    productoEditandoSku: null,
    formatoCOP: formatoCOP,
    calcularDescuentoFactura: calcularDescuentoFactura
  };
})();
