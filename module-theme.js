// Familias de color de la guía Tu Quipu, aplicadas por módulo.
const moduleColors={resumen:'blue',dashboards:'blue',constructor:'blue',contabilidad:'teal',tareas:'orange',conciliacion:'orange',kpis:'yellow',integraciones:'teal',reportes:'green',asistente:'slate',usuarios:'lime',configuracion:'slate',automatizaciones:'yellow',aceptacion:'green',auditoria:'slate',planes:'blue',perfil:'blue'};
const beforeModuleTheme=render;
render=function(){beforeModuleTheme();document.body.dataset.module=state.page;document.body.dataset.theme=moduleColors[state.page]||'blue'};
if(currentAccount)render();
