(() => {
  const group=document.querySelector('.dev-switch');
  const buttons=[...group.querySelectorAll('button')];
  function select(button){
    for(const item of buttons){
      const current=item===button;
      item.setAttribute('aria-pressed',String(current));
      document.getElementById(item.getAttribute('aria-controls')).hidden=!current;
    }
  }
  buttons.forEach(button=>button.addEventListener('click',()=>select(button)));
  select(buttons[0]);
  group.hidden=false;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(!entry.isIntersecting)return;
      entry.target.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:540,easing:'ease-out'});
      observer.unobserve(entry.target);
    }));
    document.querySelectorAll('.dev section:not(.dev-top)').forEach(section=>observer.observe(section));
  }
})();
