// Compact consent notice with optional category controls.
(()=>{
 function render(){
 document.querySelectorAll(".cookie-preview,.cookie-reopen").forEach(e=>e.remove());

 const en=document.documentElement.lang==='en';
 const t=(ja,enText)=>en?enText:ja;
 const saved=window.storevanceConsent.get();
 const panel=document.createElement('section');panel.className='cookie-preview';panel.setAttribute('role','dialog');panel.setAttribute('aria-labelledby','cookie-title');
 panel.innerHTML=`<span class="cookie-label">YOUR PRIVACY</span><h2 id="cookie-title">${t('Cookieの利用について','Your cookie preferences')}</h2><p>${t('サイト改善・広告計測にCookie等を利用します。設定はいつでも変更できます。','We use cookies to improve our site and measure ads. You can change your preferences anytime.')}</p><a href="/pages/privacy?lang=${en?'en':'ja'}">${t('プライバシーポリシー','Privacy policy')}</a><div class="cookie-options" hidden><div class="cookie-choice"><div><strong>${t('必要なもの','Essential')}</strong><small>${t('設定の保存など、サイトの基本機能','Basic functions, including saving your preferences')}</small></div><em>${t('常に有効','Always on')}</em></div><label class="cookie-choice"><div><strong>${t('アクセス解析','Analytics')}</strong><small>${t('Google Analyticsによる利用状況の把握','Understand site usage with Google Analytics')}</small></div><input type="checkbox" name="analytics" aria-label="${t('アクセス解析を許可','Allow analytics')}"></label><label class="cookie-choice"><div><strong>${t('広告の効果測定','Advertising measurement')}</strong><small>${t('ChatGPT広告の成果を確認','Measure ChatGPT advertising performance')}</small></div><input type="checkbox" name="ads" aria-label="${t('広告の効果測定を許可','Allow advertising measurement')}"></label></div><div class="cookie-actions"><button type="button" data-action="reject">${t('許可しない','Reject optional cookies')}</button><button type="button" class="cookie-accept" data-action="accept">${t('すべて許可','Accept all')}</button><button type="button" class="cookie-settings" data-action="settings">${t('設定する','Customize settings')}</button><button type="button" class="cookie-accept cookie-save" data-action="save" hidden>${t('選択した設定を保存','Save preferences')}</button></div>`;
 document.body.append(panel);
 const options=panel.querySelector('.cookie-options');const settings=panel.querySelector('[data-action="settings"]');const save=panel.querySelector('[data-action="save"]');
 const reopen=document.createElement('button');reopen.type='button';reopen.className='cookie-reopen';reopen.textContent=t('Cookie設定','Cookie settings');(document.querySelector('.footer-links')||document.querySelector('footer')).append(reopen);
 const customize=()=>{options.hidden=false;settings.hidden=true;save.hidden=false};
 reopen.addEventListener('click',()=>{panel.hidden=false;customize();panel.querySelector('input').focus()});
 const inputs=[...panel.querySelectorAll('input')];inputs.forEach(i=>i.checked=!!saved?.[i.name]);panel.hidden=!!saved;
 panel.addEventListener('click',event=>{const action=event.target.closest('[data-action]')?.dataset.action;if(!action)return;if(action==='settings'){customize();inputs[0].focus();return}const value={analytics:action==='accept'||action==='save'&&inputs[0].checked,ads:action==='accept'||action==='save'&&inputs[1].checked};window.storevanceConsent.save(value);inputs.forEach(i=>i.checked=value[i.name]);panel.hidden=true;reopen.focus({preventScroll:true})});
 }
 render();
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
