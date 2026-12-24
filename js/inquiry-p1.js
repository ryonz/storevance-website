(()=>{
 const header=document.querySelector('header.has-consultation');
 if(header){
  const language=header.querySelector('.language'),menu=header.querySelector('.mobile-menu'),links=menu?.querySelector('.mobile-links');
  const media=matchMedia('(max-width:1100px)');
  const place=()=>{if(!language||!links)return;if(media.matches)links.append(language);else header.insertBefore(language,menu)};
  place();media.addEventListener('change',place);
 }
})();
