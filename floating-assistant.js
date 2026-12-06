// Asistente persistente de demostración, disponible desde cualquier módulo autorizado.
let floatingAssistantOpen=false;
let floatingAssistantDraft='';
function syncFloatingAssistant(){
 document.querySelector('#navigation [data-nav="asistente"]')?.remove();
 let root=document.getElementById('floating-assistant');
 if(!currentAccount||!canModule('asistente')){root?.remove();floatingAssistantOpen=false;return}
 if(!root){root=document.createElement('div');root.id='floating-assistant';document.body.append(root)}
 const messages=state.messages.map(m=>`<div class="fa-message fa-user">${esc(m)}</div><div class="fa-message fa-answer">${responseFor(m)}</div>`).join('');
 root.innerHTML=`<section class="fa-panel" id="fa-panel" aria-label="Asistente financiero" ${floatingAssistantOpen?'':'hidden'}><header class="fa-header"><div><strong>✦ Asistente financiero</strong><small>Consultas con datos de ejemplo</small></div><button type="button" class="fa-close" aria-label="Cerrar asistente">×</button></header><div class="fa-conversation" role="log" aria-live="polite"><div class="fa-message fa-answer">Hola, puedo ayudarte a consultar los indicadores y reportes disponibles para tu perfil.</div>${messages}</div><div class="fa-prompts"><button type="button" data-fa-prompt="¿Cómo evolucionaron los ingresos?">Ingresos</button><button type="button" data-fa-prompt="¿Qué alertas hay?">Alertas</button><button type="button" data-action="voice" ${caseState.voice==='Deshabilitado'?'disabled title="Servicio de voz deshabilitado"':''}>◉ Voz</button></div><form id="floating-chat-form"><label class="fa-label" for="floating-question">Consulta financiera</label><div class="fa-compose"><input id="floating-question" placeholder="Escribe tu consulta..." value="${esc(floatingAssistantDraft)}" required><button type="submit" aria-label="Enviar consulta">➤</button></div></form></section><button type="button" class="fa-launcher" aria-label="${floatingAssistantOpen?'Cerrar asistente financiero':'Abrir asistente financiero'}" aria-controls="fa-panel" aria-expanded="${floatingAssistantOpen}">✦</button>`;
 if(floatingAssistantOpen){const log=root.querySelector('.fa-conversation');log.scrollTop=log.scrollHeight}
}
const floatingPreviousRender=render;
render=function(){floatingPreviousRender();syncFloatingAssistant()};
const floatingPreviousLogin=showLogin;
showLogin=function(...args){floatingAssistantOpen=false;floatingAssistantDraft='';state.messages=[];document.getElementById('floating-assistant')?.remove();return floatingPreviousLogin(...args)};
function floatingSend(text){if(!currentAccount||!canModule('asistente')||!text.trim())return;state.messages.push(text.trim());floatingAssistantDraft='';floatingAssistantOpen=true;syncFloatingAssistant()}
document.addEventListener('input',e=>{if(e.target.id==='floating-question')floatingAssistantDraft=e.target.value});
document.addEventListener('submit',e=>{if(e.target.id!=='floating-chat-form')return;e.preventDefault();e.stopImmediatePropagation();floatingSend(e.target.querySelector('input').value)},true);
document.addEventListener('click',e=>{
 const toggle=e.target.closest('.fa-launcher,.fa-close');if(toggle){floatingAssistantOpen=!floatingAssistantOpen;syncFloatingAssistant();if(floatingAssistantOpen)document.getElementById('floating-question')?.focus();return}
 const prompt=e.target.closest('[data-fa-prompt]');if(prompt){floatingSend(prompt.dataset.faPrompt);return}
 const actionEl=e.target.closest('[data-action="go:asistente"],[data-action="ask-context"],[data-action="assistant-summary"]');const explain=e.target.closest('[data-explain]');
 if(!actionEl&&!explain)return;
 e.preventDefault();e.stopImmediatePropagation();if(!currentAccount||!canModule('asistente')){notify('Este perfil no tiene acceso al asistente');return}
 if(explain)floatingSend('Explícame '+explain.dataset.explain);else if(actionEl.dataset.action==='ask-context')floatingSend('Explícame el resultado neto');else if(actionEl.dataset.action==='assistant-summary')floatingSend('Resumen ejecutivo del dashboard');else{floatingAssistantOpen=true;syncFloatingAssistant();document.getElementById('floating-question')?.focus()}
},true);
if(currentAccount)syncFloatingAssistant();

