// Pizarra del constructor visual. Conserva el formulario, las visualizaciones y
// los flujos de permisos y publicación existentes.
const boardCanvasBasePage = pages.constructor;
pages.constructor = function(){
  const template = document.createElement('template');
  template.innerHTML = boardCanvasBasePage();
  const page = template.content;
  const heading = page.querySelector('.page-header');
  heading.querySelector('.eyebrow').textContent = 'ESTUDIO DE TABLEROS';
  heading.querySelector('h1').textContent = 'Tu pizarra financiera';
  heading.querySelector('p').textContent = 'Combina indicadores y gráficos para contar la historia de tus datos.';

  const banner = page.querySelector('.builder-banner');
  banner.classList.add('board-project-bar');
  banner.innerHTML = `<div class="board-project-identity"><span class="board-project-icon" aria-hidden="true">▦</span><div><small>PROYECTO ACTIVO / TABLERO 01</small><strong>${esc(state.dashboardName||'Mi tablero financiero')}</strong><span>TuQuipu ERP · Información ficticia para explorar el diseño</span></div></div><span class="board-project-status ${state.draft?'':'is-published'}"><i aria-hidden="true"></i>${state.draft?'Borrador en edición':'Versión publicada'}</span>`;

  const controls = page.querySelector('.builder-controls');
  const form = controls.querySelector('#chart-form');
  controls.classList.add('board-palette');
  controls.innerHTML = `<div class="board-palette-head"><span class="board-step">01 / ELIGE TUS PIEZAS</span><h2>Bandeja de elementos</h2><p>Define qué quieres mostrar y coloca la pieza en la pizarra.</p></div><div class="board-palette-form"></div><div class="board-palette-tip"><span aria-hidden="true">✳</span><p><strong>Consejo de lectura</strong>Empieza con un indicador clave, añade una tendencia y termina con el detalle.</p></div>`;
  controls.querySelector('.board-palette-form').append(form);
  form.querySelector('.btn[type="submit"]').textContent = '+ Colocar en la pizarra';
  form.querySelector('.note').textContent = 'Datos ficticios. El tablero se conserva durante esta sesión de demostración.';

  const work = page.querySelector('.builder-work');
  work.classList.add('board-workspace');
  const title = work.querySelector('.builder-title');
  const widgets = work.querySelector('.builder-widgets');
  work.innerHTML = `<div class="board-workspace-bar"><div class="board-workspace-name"><span class="board-step">02 / ORGANIZA TU HISTORIA</span><strong>Área de trabajo</strong></div><div class="board-workspace-meta"><span><i class="board-meta-dot" aria-hidden="true"></i> Lienzo editable</span><span>Vista de escritorio</span></div></div><div class="board-paper"><div class="board-paper-top"></div><div class="board-paper-widgets"></div><div class="board-paper-bottom"><span>▦ TU QUIPU <i> / </i> FINANZAS</span><span>Datos de ejemplo · ${state.widgets.length} piezas</span></div></div>`;
  const paperTop = work.querySelector('.board-paper-top');
  paperTop.append(title);
  title.querySelector('.eyebrow').textContent = 'PIZARRA / COMPOSICIÓN 01';
  title.querySelector('h2').textContent = 'Así se verá tu tablero';
  work.querySelector('.board-paper-widgets').append(widgets);
  widgets.querySelectorAll('.viz-card').forEach((card,index)=>{
    card.classList.add('board-tile');
    card.dataset.boardIndex = index;
    card.insertAdjacentHTML('afterbegin',`<div class="board-tile-rail"><span data-board-grip="${index}" title="Arrastra para ordenar"><i aria-hidden="true">⠿</i> PIEZA ${String(index+1).padStart(2,'0')}</span><div class="board-tile-order"><button type="button" data-board-move="-1" data-index="${index}" aria-label="Mover visualización ${index+1} hacia atrás" ${index===0?'disabled':''}>←</button><button type="button" data-board-move="1" data-index="${index}" aria-label="Mover visualización ${index+1} hacia adelante" ${index===state.widgets.length-1?'disabled':''}>→</button></div></div>`);
  });
  if(state.widgets.length){
    widgets.insertAdjacentHTML('beforeend','<div class="board-next-slot" aria-hidden="true"><span>＋</span><strong>Tu siguiente idea va aquí</strong><small>Elige una visualización en la bandeja</small></div>');
  }
  return template.innerHTML;
};

const boardCanvasBaseRender = render;
render = function(){
  boardCanvasBaseRender();
  if(state.page!=='constructor'||!currentAccount)return;
  const editable = canDesignBoard();
  document.querySelectorAll('#view .board-tile').forEach(card=>{
    card.querySelectorAll('[data-board-move]').forEach(button=>{
      if(!editable){button.disabled=true;button.title='Tu perfil solo tiene acceso de consulta'}
    });
    const grip=card.querySelector('[data-board-grip]');
    if(grip&&!editable){grip.removeAttribute('data-board-grip');grip.removeAttribute('title')}
  });
};

function boardMove(from,to){
  if(state.page!=='constructor'||!canDesignBoard())return;
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=state.widgets.length||to>=state.widgets.length||from===to)return;
  const [piece] = state.widgets.splice(from,1);
  state.widgets.splice(to,0,piece);
  state.draft=true;
  render();
  notify('Orden del tablero actualizado en esta sesión');
}

document.addEventListener('click',event=>{
  const button=event.target.closest('#view [data-board-move]');
  if(button){event.preventDefault();boardMove(Number(button.dataset.index),Number(button.dataset.index)+Number(button.dataset.boardMove))}
});
let boardDrag=null;
function boardDragClean(){
  document.querySelectorAll('#view .board-tile.is-drop-target,.board-tile.is-dragging').forEach(tile=>tile.classList.remove('is-drop-target','is-dragging'));
  boardDrag=null;
}
document.addEventListener('pointerdown',event=>{
  const grip=event.target.closest?.('#view [data-board-grip]');
  if(!grip||event.button!==0||!canDesignBoard())return;
  boardDrag={index:Number(grip.dataset.boardGrip),pointerId:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  grip.setPointerCapture(event.pointerId);
});
document.addEventListener('pointermove',event=>{
  if(!boardDrag||event.pointerId!==boardDrag.pointerId)return;
  if(!boardDrag.moved&&Math.hypot(event.clientX-boardDrag.x,event.clientY-boardDrag.y)<6)return;
  boardDrag.moved=true;
  event.preventDefault();
  document.querySelector(`#view .board-tile[data-board-index="${boardDrag.index}"]`)?.classList.add('is-dragging');
  document.querySelectorAll('#view .board-tile.is-drop-target').forEach(tile=>tile.classList.remove('is-drop-target'));
  const target=document.elementFromPoint(event.clientX,event.clientY)?.closest('.board-tile');
  if(target&&Number(target.dataset.boardIndex)!==boardDrag.index)target.classList.add('is-drop-target');
});
document.addEventListener('pointerup',event=>{
  if(!boardDrag||event.pointerId!==boardDrag.pointerId)return;
  const target=boardDrag.moved?document.elementFromPoint(event.clientX,event.clientY)?.closest('.board-tile'):null;
  const from=boardDrag.index,to=target?Number(target.dataset.boardIndex):from;
  boardDragClean();
  boardMove(from,to);
});
document.addEventListener('pointercancel',boardDragClean);

if(currentAccount)render();
