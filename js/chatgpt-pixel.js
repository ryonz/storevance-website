// ChatGPT Ads pixel. Keep preview traffic out of production measurement.
(() => {
  if (location.hostname !== 'storevance.com') return;
  !function(w,d,s,u){
    if(w.oaiq)return;
    var q=function(){q.q.push(arguments)};
    q.q=[];
    w.oaiq=q;
    var j=d.createElement(s);
    j.async=1;
    j.src=u;
    var f=d.getElementsByTagName(s)[0];
    f.parentNode.insertBefore(j,f);
  }(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");
  oaiq("init",{pixelId:"RWqmQXj5pr2CcDsX6rmRFt",debug:true});
})();
