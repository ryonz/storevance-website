(() => {
 let started=false;
 const start=()=>{
 if(started||!window.storevanceConsent?.allows("analytics"))return;
 started=true;
  const id = window.STOREVANCE_ANALYTICS?.measurementId;
  if (!/^G-[A-Z0-9]+$/.test(id || '') || location.hostname !== 'storevance.com') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const measuredURL = new URL(location.origin + location.pathname);
  const query = new URLSearchParams(location.search);
  for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id','gclid','gbraid','wbraid']) {
    const value=query.get(key);if(value)measuredURL.searchParams.set(key,value);
  }
  const measuredLocation = measuredURL.href;
  let referrer = '';
  try { const url = new URL(document.referrer); referrer = url.origin + url.pathname; } catch {}
  window['ga-disable-'+id]=false;
  gtag('js', new Date());
  gtag('config', id, {send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: measuredLocation, page_referrer: referrer});
  gtag('event', 'page_view', {page_location: measuredLocation, page_referrer: referrer, page_title: document.title});
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
  const allowed = new Set(['consultation_click', 'generate_lead', 'checklist_print']);
  // Never pass form values, names, email addresses or free-text to analytics.
  const positions=new Set(['header','mobile_menu','mobile_sticky','home_hero','home_services','home_process','home_bottom','footer','body']);
  window.storevanceTrack = (name, params={}) => {
    if (!window.storevanceConsent?.allows('analytics') || !allowed.has(name)) return;
    const payload={page_location:measuredLocation};
    if(name==='generate_lead')payload.currency='JPY';
    if(name==='consultation_click')payload.cta_location=positions.has(params.cta_location)?params.cta_location:'body';
    gtag('event',name,payload);
  };
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (a && new URL(a.href).origin===location.origin && new URL(a.href).pathname === '/contact') {
      const position=a.dataset.ctaLocation||(a.closest('.mobile-cta-bar')?'mobile_sticky':a.closest('header')?'header':a.closest('footer')?'footer':'body');
      window.storevanceTrack('consultation_click',{cta_location:position});
    }
    if (event.target.closest('.print-guide')) window.storevanceTrack('checklist_print');
  });
 };
 window.addEventListener('storevance-consent-change',start);
 start();
})();
