// Ejecución inmediata antes de renderizar el body para evitar parpadeos de tema
(function () {
  try {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme !== 'light') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
