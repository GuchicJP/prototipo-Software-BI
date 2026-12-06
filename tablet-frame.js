// La pantalla del dispositivo es el contenedor que se desplaza.
// Al cambiar de módulo, lleva la nueva vista al inicio de esa pantalla.
let tabletRenderedPage = null;
const renderBeforeTabletFrame = render;
render = function () {
  renderBeforeTabletFrame();
  if (!currentAccount) return;
  if (tabletRenderedPage !== state.page || state.page === 'inicio') {
    document.querySelector('.main')?.scrollTo(0, 0);
  }
  tabletRenderedPage = state.page;
};

const showLoginBeforeTabletFrame = showLogin;
showLogin = function (...args) {
  showLoginBeforeTabletFrame(...args);
  document.getElementById('access-screen')?.scrollTo(0, 0);
};
