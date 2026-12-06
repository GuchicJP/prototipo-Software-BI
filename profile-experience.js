// Personalización del perfil. Todos los datos siguen siendo locales a esta sesión.
const profilePortrait=user=>user.id===1?'assets/avatars/perfil-foto-muestra.webp':user.id<=5?`assets/avatars/perfil-foto-${user.id}.webp`:'assets/avatars/perfil-foto-muestra.webp';
const profileAwards={
 month:{icon:'★',name:'Empleado del mes',detail:'Reconocimiento destacado · marzo 2026'},
 team:{icon:'✦',name:'Trabajo en equipo',detail:'Colaboración entre áreas'},
 ideas:{icon:'✧',name:'Ideas que suman',detail:'Aportes para mejorar procesos'}
};
const profileDemoAwards={1:['month','team','ideas'],2:['month','team'],3:['team','ideas'],4:['ideas','team'],5:['team']};
const profileCovers=['oceano','menta','arena'];
let enhancedDraftPhoto=null,profileReadRequest=0;
function profileEarned(user=currentAccount){return profileDemoAwards[user.id]||[]}
function profileAward(id,featured=false){const award=profileAwards[id];return `<span class="profile-award ${featured?'is-featured':''}"><span class="profile-award-symbol" aria-hidden="true">${award.icon}</span><span><strong>${award.name}</strong><small>${award.detail}</small></span></span>`}
function profileAvatarChoice(value,label,src,selected){return `<label class="profile-avatar-choice"><input type="radio" name="profile-avatar" value="${value}" ${selected?'checked':''}><img src="${src}" alt=""><span>${label}</span></label>`}
pages.perfil=function(){
 const user=currentAccount;enhancedDraftPhoto=user.photo||null;
 const avatar=user.avatar||(user.id<=5?'portrait':((user.id-1)%5+1));
 const cover=profileCovers.includes(user.coverTheme)?user.coverTheme:'oceano';
 const earned=profileEarned(user),featured=earned.includes(user.featuredAward)?user.featuredAward:earned[0];
 return shell(header('CUENTA PERSONAL','Mi perfil','Dale un toque personal a tu espacio y muestra tus reconocimientos.')+`<div class="profile-layout"><aside class="panel profile-summary"><div class="profile-cover theme-${cover}" id="profile-cover-preview"></div><img class="profile-portrait" id="profile-summary-photo" src="${profileImage()}" alt="Imagen de tu perfil"><h2>${esc(user.name)}</h2><p class="profile-summary-role">${esc(user.job||user.role)} · ${esc(user.area||'Acme Empresa')}</p>${user.bio?`<p class="profile-summary-bio">${esc(user.bio)}</p>`:''}<div id="profile-featured-preview">${featured?profileAward(featured,true):''}</div><nav class="profile-section-links" aria-label="Secciones de mi perfil"><a href="#profile-personal">Datos personales</a><a href="#profile-photo">Foto y estilo</a><a href="#profile-badges">Insignias</a><a href="#profile-access">Acceso</a></nav><p class="note">Los cambios se conservan durante esta sesión de demostración.</p></aside><form id="enhanced-profile-form" class="profile-sections"><section class="panel" id="profile-personal"><div class="panel-head"><div><h2>Preséntate a tu equipo</h2><small>Información que se muestra en tu perfil</small></div></div><div class="profile-field-grid">${ownField('own-name','Nombre completo',user.name)}${ownField('own-email','Correo electrónico',user.email,'email')}${ownField('own-phone','Teléfono (opcional)',user.phone,'tel')}${ownField('own-job','Cargo (opcional)',user.job)}${ownField('own-area','Área o equipo (opcional)',user.area)}</div><div class="form-row"><label for="own-bio">Acerca de mí (opcional)</label><textarea class="input profile-bio-input" id="own-bio" maxlength="160" placeholder="Cuenta brevemente en qué trabajas o qué te motiva">${esc(user.bio||'')}</textarea><small>Máximo 160 caracteres.</small></div></section><section class="panel" id="profile-photo"><div class="panel-head"><div><h2>Foto y estilo</h2><small>Elige cómo quieres aparecer en tu espacio</small></div></div><div class="profile-photo-upload"><img id="profile-photo-preview" src="${profileImage()}" alt="Vista previa de tu imagen"><div><label class="profile-label" for="enhanced-photo">Subir mi foto</label><input class="input" id="enhanced-photo" type="file" accept="image/png,image/jpeg,image/webp"><p class="note">PNG, JPG o WebP · hasta 2 MB. Se usa solo en esta sesión.</p></div></div><fieldset class="avatar-picker"><legend>O elige una imagen de muestra</legend><div>${profileAvatarChoice('portrait','Foto profesional',profilePortrait(user),avatar==='portrait')}${[1,2,3,4,5].map(n=>profileAvatarChoice(n,`Avatar ${n}`,`assets/avatars/perfil-${n}.svg`,Number(avatar)===n)).join('')}</div></fieldset><fieldset class="profile-cover-picker"><legend>Color de portada</legend><div>${profileCovers.map((value,index)=>`<label><input type="radio" name="cover-theme" value="${value}" ${cover===value?'checked':''}><span class="profile-cover-swatch theme-${value}" aria-hidden="true"></span><span>${['Océano','Menta','Arena'][index]}</span></label>`).join('')}</div></fieldset><p id="profile-photo-error" role="alert"></p></section><section class="panel" id="profile-badges"><div class="panel-head"><div><h2>Mis insignias</h2><small>Reconocimientos de ejemplo para destacar en el perfil</small></div></div><p class="profile-badge-intro">✦ &nbsp;Elige cuál de tus insignias quieres destacar. Estos reconocimientos son datos ficticios del prototipo.</p><fieldset class="profile-badge-picker"><legend>Insignia destacada</legend><div>${earned.map(id=>`<label><input type="radio" name="featured-award" value="${id}" ${featured===id?'checked':''}>${profileAward(id)}</label>`).join('')}</div></fieldset></section><section class="panel" id="profile-access"><div class="panel-head"><div><h2>Acceso de la cuenta</h2><small>Consulta el alcance asignado a tu usuario</small></div></div><div class="profile-field-grid"><div class="detail-box"><strong>Perfil de acceso</strong>${esc(user.role)}</div><div class="detail-box"><strong>Empresa</strong>Acme Empresa</div></div><p class="note">Los permisos se administran desde Usuarios y permisos. El acceso a este prototipo usa la cuenta genérica de administrador.</p></section><div class="profile-save"><p id="enhanced-profile-error" role="alert"></p><div class="actions"><button class="btn" type="button" id="profile-discard">Volver sin guardar</button><button class="btn primary" type="submit">Guardar cambios</button></div></div></form></div>`)
};
document.addEventListener('change',event=>{
 const target=event.target;
 if(target.matches('#enhanced-profile-form [name="profile-avatar"]')){profileReadRequest++;enhancedDraftPhoto=null;document.querySelector('#enhanced-photo').value='';document.querySelector('#profile-photo-preview').src=target.value==='portrait'?profilePortrait(currentAccount):`assets/avatars/perfil-${target.value}.svg`;document.querySelector('#profile-photo-error').textContent=''}
 if(target.matches('#enhanced-profile-form [name="cover-theme"]'))document.querySelector('#profile-cover-preview').className=`profile-cover theme-${target.value}`;
 if(target.matches('#enhanced-profile-form [name="featured-award"]'))document.querySelector('#profile-featured-preview').innerHTML=profileAward(target.value,true);
 if(target.id==='enhanced-photo'){
  const file=target.files[0];if(!file)return;
  const error=document.querySelector('#profile-photo-error');
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){error.textContent='Elige una imagen PNG, JPG o WebP de hasta 2 MB.';target.value='';return}
  const request=++profileReadRequest,reader=new FileReader();
  reader.onload=()=>{if(state.page!=='perfil'||request!==profileReadRequest)return;enhancedDraftPhoto=reader.result;document.querySelector('#profile-photo-preview').src=reader.result;error.textContent=''};
  reader.readAsDataURL(file)
 }
});
document.addEventListener('click',event=>{if(event.target.closest('#profile-discard'))profileReadRequest++},true);
document.addEventListener('submit',event=>{
 if(event.target.id!=='enhanced-profile-form')return;
 event.preventDefault();event.stopImmediatePropagation();
 const form=event.target,name=form.querySelector('#own-name').value.trim(),email=form.querySelector('#own-email').value.trim(),error=form.querySelector('#enhanced-profile-error');
 if(!name||!email){error.textContent='Completa tu nombre y correo electrónico.';return}
 if(accounts.some(user=>user.id!==currentAccount.id&&user.email.toLowerCase()===email.toLowerCase())){error.textContent='Este correo ya está registrado.';return}
 const avatar=form.querySelector('[name="profile-avatar"]:checked')?.value||'portrait',coverTheme=form.querySelector('[name="cover-theme"]:checked')?.value||'oceano',featuredAward=form.querySelector('[name="featured-award"]:checked')?.value;
 if(!profileCovers.includes(coverTheme)||featuredAward&&!profileEarned().includes(featuredAward)){error.textContent='Revisa las opciones de personalización.';return}
 Object.assign(currentAccount,{name,email,phone:form.querySelector('#own-phone').value.trim(),job:form.querySelector('#own-job').value.trim(),area:form.querySelector('#own-area').value.trim(),bio:form.querySelector('#own-bio').value.trim(),avatar,photo:enhancedDraftPhoto,coverTheme,featuredAward});
 render();notify('Perfil guardado durante esta sesión')
},true);
