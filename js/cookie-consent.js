// Optional trackers stay blocked until a current, explicit choice exists.
(()=>{
 const key='storevance-cookie-consent-v1',ttl=180*24*60*60*1000;
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(key));return v?.version===1&&typeof v.analytics==='boolean'&&typeof v.ads==='boolean'&&Number.isFinite(v.at)&&Date.now()-v.at<ttl?v:null}catch{return null}};
 let choice=read();
 window.storevanceConsent={get:()=>choice,allows:category=>choice?.[category]===true,save(value){
  const previous=choice;choice={version:1,analytics:value.analytics===true,ads:value.ads===true,at:Date.now()};
  try{localStorage.setItem(key,JSON.stringify(choice))}catch{}
  if(!choice.analytics){window['ga-disable-'+window.STOREVANCE_ANALYTICS?.measurementId]=true;
   document.cookie.split(';').forEach(cookie=>{const name=cookie.split('=')[0].trim();if(/^_ga(?:_|$)|^_gid$|^_gat/.test(name)){for(const domain of ['',location.hostname,'.'+location.hostname])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'')}});
  }
  if(previous&&(previous.analytics&&!choice.analytics||previous.ads&&!choice.ads)){location.reload();return}
  window.dispatchEvent(new Event('storevance-consent-change'));
 }};
 window.addEventListener('storage',event=>{if(event.key===key)location.reload()});
})();
