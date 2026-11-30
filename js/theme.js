// Ejecución inmediata antes de renderizar el body para evitar parpadeos de tema y sidebar
(function () {
  try {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    if (localStorage.getItem('elpuntotech_sidebar_colapsado') === '1') {
      document.documentElement.classList.add('sidebar-colapsado');
    }
  } catch (e) {}
})();
