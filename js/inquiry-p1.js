(()=>{
 const header=document.querySelector('header.has-consultation');
 if(header){
  const language=header.querySelector('.language'),menu=header.querySelector('.mobile-menu'),links=menu?.querySelector('.mobile-links');
  const media=matchMedia('(max-width:1100px)');
  const place=()=>{if(!language||!links)return;if(media.matches)links.append(language);else header.insertBefore(language,menu)};
  place();media.addEventListener('change',place);
 }
 const bar=document.querySelector('[data-mobile-cta-bar]');if(!bar)return;
 const hero=document.querySelector('.content a.consultation-button,.service-hero a.consultation-button,.lp-hero .lp-button');
 const buttons=[...document.querySelectorAll('main a.consultation-button,.content a.consultation-button,.lp-hero .lp-button,.lp-closing .lp-button')].filter(a=>new URL(a.href).pathname==='/contact');
 const visible=new Set();let passed=false;
 const update=()=>{passed=hero?hero.getBoundingClientRect().bottom<=0:scrollY>innerHeight*.65;bar.hidden=!passed||visible.size>0};
 const observer=new IntersectionObserver(entries=>{entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target));update()});buttons.forEach(a=>observer.observe(a));
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();
})();
