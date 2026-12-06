// Apply the same composition around each module without replacing its controls or forms.
const beforeModuleLayout=render;
render=function(){
 beforeModuleLayout();
 if(!currentAccount||state.page==='resumen')return;
 const content=document.querySelector('#view > .content');
 if(!content||content.querySelector(':scope > .module-layout'))return;
 const originalHeader=content.querySelector(':scope > .page-header');
 if(!originalHeader)return;
 const wrapper=document.createElement('div');wrapper.className='module-layout';wrapper.dataset.page=state.page;
 const intro=document.createElement('section');intro.className='module-layout-intro';
 const body=document.createElement('div');body.className='module-layout-body';body.id='module-overview';
 const remaining=Array.from(content.children).filter(node=>node!==originalHeader);
 intro.append(originalHeader);
 remaining.forEach(node=>body.append(node));
 const targets=Array.from(body.querySelectorAll('.panel-head h2,.builder-title h2,.profile-sections section h2'))
   .filter(el=>el.closest('section,article')&&!el.closest('[hidden]'));
 const nav=document.createElement('nav');nav.className='module-layout-tabs';nav.setAttribute('aria-label','Secciones de '+(originalHeader.querySelector('h1')?.textContent||'este módulo'));
 const overview=document.createElement('a');overview.href='#module-overview';overview.className='active';overview.textContent='Vista general';nav.append(overview);
 const labels=new Set();let count=0;
 for(const title of targets){
  const name=title.textContent.trim();if(!name||labels.has(name))continue;
  const section=title.closest('section,article');if(!section)continue;
  labels.add(name);count++;if(!section.id)section.id='module-section-'+count;
  const link=document.createElement('a');link.href='#'+section.id;link.textContent=name;nav.append(link);
 }
 intro.append(nav);wrapper.append(intro,body);content.append(wrapper);
};

// Indica qué sección se seleccionó, sin interceptar la navegación a su ancla.
document.addEventListener('click',event=>{
 const link=event.target.closest('.module-layout-tabs a, .summary-tabs a');
 if(!link)return;
 const nav=link.closest('nav');
 nav.querySelectorAll('a').forEach(item=>{item.classList.remove('active');item.removeAttribute('aria-current')});
 link.classList.add('active');link.setAttribute('aria-current','location');
});
