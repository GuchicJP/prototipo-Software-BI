// Personalización local del prototipo. Solo el administrador puede cambiar el color.
const sidebarColorKey = 'tuquipu.sidebar.color';
const sidebarDefaultColor = '#183B4B';
const sidebarPalette = [
  ['Azul profundo','#183B4B','#EEF3F5','#E4EEF2'],
  ['Azul','#277DA1','#EDF6FA','#E3F1F7'],
  ['Verde','#43AA8B','#EEF8F3','#E4F4EC'],
  ['Naranja','#F3722C','#FFF4EB','#FCEADC'],
  ['Dorado','#F9C74F','#FFF9E9','#FFF1CC'],
  ['Azul pizarra','#577590','#F1F4F8','#E7EDF4'],
  ['Verde oliva','#90BE6D','#F5F9ED','#EAF3DC'],
  ['Violeta','#7934DF','#F4EFFC','#EDE2FB'],
  ['Índigo','#4F46E5','#F0F0FE','#E5E4FD'],
  ['Coral','#D85B6A','#FDF0F1','#F9E1E4'],
  ['Turquesa','#087E8B','#ECF7F8','#DDF0F2']
];
function sidebarValidColor(value){return typeof value==='string'&&/^#[0-9a-f]{6}$/i.test(value.trim())}
function sidebarStoredColor(){try{const value=localStorage.getItem(sidebarColorKey);return sidebarValidColor(value)?value.toUpperCase():sidebarDefaultColor}catch{return sidebarDefaultColor}}
let sidebarCurrentColor=sidebarStoredColor();
function sidebarLuminance(hex){const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]}
function sidebarMix(hex,other,ratio){const a=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)),b=[1,3,5].map(i=>parseInt(other.slice(i,i+2),16));return '#'+a.map((v,i)=>Math.round(v*(1-ratio)+b[i]*ratio).toString(16).padStart(2,'0')).join('')}
function sidebarHsl(hex){
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
  let hue=0;
  if(delta){if(max===r)hue=((g-b)/delta)%6;else if(max===g)hue=(b-r)/delta+2;else hue=(r-g)/delta+4}
  const light=(max+min)/2;
  return {hue:(hue*60+360)%360,saturation:delta?delta/(1-Math.abs(2*light-1)):0};
}
function sidebarReadableAccent(hex){let accent=hex;while(1.05/(sidebarLuminance(accent)+.05)<4.5)accent=sidebarMix(accent,'#000000',.10);return accent}
function sidebarApplyColor(hex){
  sidebarCurrentColor=hex.toUpperCase();
  const root=document.documentElement.style;
  const body=document.body.style;
  const light=sidebarLuminance(sidebarCurrentColor)>.28;
  const text=light?'#183044':'#FFFFFF';
  const palette=sidebarPalette.find(([,color])=>color===sidebarCurrentColor);
  const canvas=palette?.[2]||sidebarMix(sidebarCurrentColor,'#FFFFFF',.92);
  const soft=palette?.[3]||sidebarMix(sidebarCurrentColor,'#FFFFFF',.84);
  const line=sidebarMix(sidebarCurrentColor,'#FFFFFF',.72);
  const accent=sidebarReadableAccent(sidebarCurrentColor);
  root.setProperty('--sidebar-color',sidebarCurrentColor);
  root.setProperty('--sidebar-text',text);
  root.setProperty('--sidebar-muted',light?'#365466':'#D4E3E6');
  root.setProperty('--sidebar-panel',sidebarMix(sidebarCurrentColor,'#FFFFFF',light?.36:.09));
  root.setProperty('--sidebar-border',sidebarMix(sidebarCurrentColor,light?'#183044':'#FFFFFF',light?.22:.25));
  root.setProperty('--sidebar-hover',sidebarMix(sidebarCurrentColor,light?'#183044':'#FFFFFF',light?.12:.15));
  root.setProperty('--sidebar-active',light?'#183B4B':sidebarMix(sidebarCurrentColor,'#000000',.28));
  root.setProperty('--sidebar-active-text','#FFFFFF');
  root.setProperty('--sidebar-accent',light?'#F3722C':'#F9C74F');
  root.setProperty('--ui-canvas',canvas);
  root.setProperty('--ui-soft',soft);
  root.setProperty('--ui-surface','#FFFFFF');
  root.setProperty('--ui-line',line);
  root.setProperty('--ui-accent',accent);
  root.setProperty('--ui-accent-hover',sidebarMix(accent,'#000000',.16));
  const colorWheel=sidebarHsl(sidebarCurrentColor);
  const offsets=[0,12,-12,24,-24,36,-36,6,-6,42];
  offsets.forEach((offset,index)=>{
    const hue=(colorWheel.hue+offset+360)%360;
    const saturation=Math.max(48,Math.min(78,Math.round(colorWheel.saturation*100)+8));
    const lightness=index%3===0?42:index%3===1?48:45;
    root.setProperty('--chart-series-'+(index+1),`hsl(${Math.round(hue)} ${saturation}% ${lightness}%)`);
  });
  root.setProperty('--chart-fill',sidebarMix(sidebarCurrentColor,'#FFFFFF',.68));
  root.setProperty('--chart-grid',sidebarMix(sidebarCurrentColor,'#FFFFFF',.85));
  root.setProperty('--login-story-accent',light?accent:sidebarMix(sidebarCurrentColor,'#FFFFFF',.72));
  for(let index=1;index<=5;index++)root.setProperty('--login-dot-'+index,sidebarMix(sidebarCurrentColor,light?'#183044':'#FFFFFF',light?.45-index*.065:.32+index*.12));
  body.setProperty('--module-accent',sidebarCurrentColor);
  body.setProperty('--module-ink',accent);
  body.setProperty('--module-canvas',canvas);
  body.setProperty('--module-surface','#FFFFFF');
  body.setProperty('--module-band',soft);
  body.setProperty('--module-border',line);
  body.setProperty('--module-soft',soft);
  const picker=document.getElementById('sidebar-color-picker');if(picker)picker.value=sidebarCurrentColor.toLowerCase();
  const hexInput=document.getElementById('sidebar-color-hex');if(hexInput)hexInput.value=sidebarCurrentColor;
  const current=document.getElementById('sidebar-color-current');if(current)current.textContent=sidebarCurrentColor;
  document.querySelectorAll('[data-sidebar-color]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.sidebarColor===sidebarCurrentColor)));
}
function sidebarSaveColor(value){
  if(!sidebarValidColor(value))return false;
  sidebarApplyColor(value.trim());
  try{localStorage.setItem(sidebarColorKey,sidebarCurrentColor)}catch{}
  const error=document.getElementById('sidebar-color-error');if(error)error.textContent='';
  notify('Color de navegación y fondo actualizado');
  return true;
}
sidebarApplyColor(sidebarCurrentColor);

const sidebarSettingsPage=pages.configuracion;
pages.configuracion=function(){
  const html=sidebarSettingsPage();
  if(state.role!=='Administrador')return html;
  const preview=`<svg viewBox="0 0 100 72" aria-hidden="true" focusable="false"><rect class="preview-back" x="1" y="1" width="98" height="70" rx="11"/><rect x="15" y="10" width="57" height="49" rx="5" fill="#cbd4d8" opacity=".65"/><rect x="12" y="8" width="57" height="49" rx="5" fill="#fff" stroke="#d9e1e5"/><path class="preview-header" d="M17 8h47a5 5 0 0 1 5 5v10H12V13a5 5 0 0 1 5-5Z"/><path class="preview-logo" d="M17 12h6l6 6h-6Zm8 0h6v6h-6Zm-8 8h6v-5l6 6h-6v5Z"/><rect x="19" y="29" width="28" height="3" rx="1.5" fill="#e3e9ec"/><rect x="19" y="35" width="18" height="3" rx="1.5" fill="#e3e9ec"/><path class="preview-chart-fill" d="M18 52 29 49 38 43 48 46 57 38 65 39v13Z"/><path class="preview-chart-line" d="M18 52 29 49 38 43 48 46 57 38 65 39" fill="none" stroke-width="3" stroke-linejoin="round"/><rect x="57" y="23" width="31" height="42" rx="6" fill="#cbd4d8"/><rect x="55" y="21" width="31" height="42" rx="6" fill="#fff" stroke="#d9e1e5"/><path class="preview-header" d="M61 21h19a6 6 0 0 1 6 6v7H55v-7a6 6 0 0 1 6-6Z"/><path class="preview-logo" d="M60 25h4l4 4h-4Zm5 0h4v4h-4Zm-5 5h4v-3l4 4h-4v3Z"/><rect x="61" y="39" width="17" height="2.5" rx="1" fill="#e3e9ec"/><path class="preview-chart-fill" d="m60 54 7-2 5-5 5 2 5-6v13H60Z"/><path class="preview-chart-line" d="m60 54 7-2 5-5 5 2 5-6" fill="none" stroke-width="2.5" stroke-linejoin="round"/><rect x="61" y="58" width="14" height="2.5" rx="1" fill="#e3e9ec"/></svg>`;
  const presets=sidebarPalette.map(([name,color,canvas])=>`<button type="button" class="sidebar-color-preset" style="--preview-color:${color};--preview-tint:${canvas}" data-sidebar-color="${color}" aria-label="Usar ${esc(name)} ${color}" aria-pressed="${color===sidebarCurrentColor}">${preview}<span class="preview-caption">${esc(name)}</span><span class="preview-hex">${color}</span></button>`).join('');
  const content=`<p class="subtle">Cada opción combina el menú con un fondo suave. También puedes elegir cualquier otro color; el cambio se guarda en este navegador.</p><div class="sidebar-color-presets" role="group" aria-label="Colores de la paleta">${presets}</div><form id="sidebar-color-form"><div class="sidebar-color-controls"><label for="sidebar-color-picker">Color libre<input type="color" id="sidebar-color-picker" value="${sidebarCurrentColor}"></label><label for="sidebar-color-hex">Código hexadecimal<input class="input" type="text" id="sidebar-color-hex" value="${sidebarCurrentColor}" maxlength="7" spellcheck="false" required pattern="#[0-9a-fA-F]{6}" title="Usa el formato #RRGGBB"></label><button type="submit" class="btn primary">Aplicar color</button><button type="button" class="btn" id="sidebar-color-reset">Restaurar original</button></div><p class="sidebar-color-error" id="sidebar-color-error" role="alert"></p></form><span class="sidebar-color-current"><i aria-hidden="true"></i>Color actual: <strong id="sidebar-color-current">${sidebarCurrentColor}</strong></span>`;
  return html.replace(/<\/div>\s*$/,`<div class="section-top">${panel('Color de navegación y fondo','Paleta visual de TuQuipu',content)}</div></div>`);
};

document.addEventListener('click',event=>{
  if(!currentAccount||state.role!=='Administrador'||state.page!=='configuracion')return;
  const preset=event.target.closest('[data-sidebar-color]');
  if(preset){sidebarSaveColor(preset.dataset.sidebarColor);return}
  if(event.target.closest('#sidebar-color-reset'))sidebarSaveColor(sidebarDefaultColor);
});
document.addEventListener('change',event=>{
  if(event.target.id==='sidebar-color-picker'&&currentAccount?.role==='Administrador'&&state.page==='configuracion')sidebarSaveColor(event.target.value);
});
document.addEventListener('submit',event=>{
  if(event.target.id!=='sidebar-color-form')return;
  event.preventDefault();
  if(currentAccount?.role!=='Administrador'||state.page!=='configuracion')return;
  const value=document.getElementById('sidebar-color-hex').value.trim();
  if(!sidebarSaveColor(value))document.getElementById('sidebar-color-error').textContent='Introduce un color válido, por ejemplo #277DA1.';
});
