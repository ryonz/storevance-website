(() => {
 let started=false;
 const start=()=>{
 if(started||!window.storevanceConsent?.allows("analytics"))return;
 started=true;
  const id = window.STOREVANCE_ANALYTICS?.measurementId;
  if (!/^G-[A-Z0-9]+$/.test(id || '') || location.hostname !== 'storevance.com') return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const cleanLocation = location.origin + location.pathname;
  let referrer = '';
  try { const url = new URL(document.referrer); referrer = url.origin + url.pathname; } catch {}
  window['ga-disable-'+id]=false;
  gtag('js', new Date());
  gtag('config', id, {send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: cleanLocation, page_referrer: referrer});
  gtag('event', 'page_view', {page_location: cleanLocation, page_referrer: referrer, page_title: document.title});
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.append(script);
  const allowed = new Set(['consultation_click', 'generate_lead', 'checklist_print']);
  // Never pass form values, names, email addresses or free-text to analytics.
  window.storevanceTrack = (name) => {
    if (window.storevanceConsent?.allows('analytics') && allowed.has(name)) gtag('event', name, {page_location: cleanLocation});
  };
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (a && new URL(a.href).pathname === '/contact') window.storevanceTrack('consultation_click');
    if (event.target.closest('.print-guide')) window.storevanceTrack('checklist_print');
  });
 };
 window.addEventListener('storevance-consent-change',start);
 start();
})();
