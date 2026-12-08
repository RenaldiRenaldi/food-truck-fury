/* All canvas, DOM controls and announcements share this catalog and locale. */
(() => {
  'use strict';
  const languages=[['en','English'],['id','Bahasa Indonesia'],['es','Español'],['pt','Português'],['ja','日本語'],['zh','中文']];
  let language='en';
  const table=window.FTFStrings;
  const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const patterns=Object.keys(table).filter(k=>k.includes('{')).sort((a,b)=>b.replace(/\{\d+\}/g,'').length-a.replace(/\{\d+\}/g,'').length).map(key=>({key,regex:new RegExp('^'+key.split(/(\{\d+\})/).map(s=>/^\{\d+\}$/.test(s)?'(.+?)':escape(s)).join('')+'$')}));
  function t(value) {
    const key=String(value), index=languages.findIndex(([id])=>id===language);
    if(table[key])return table[key][index];
    // Speaker and pause glyphs remain outside the translated phrase.
    const icon=key.match(/^(🔊 |🔇 |Ⅱ )(.*)$/u);
    if(icon)return icon[1]+t(icon[2]);
    for(const {key:template,regex} of patterns){const m=key.match(regex);if(m)return table[template][index].replace(/\{(\d+)\}/g,(_,i)=>t(m[Number(i)+1]));}
    return key; // Proper names, move names, key glyphs and numeric values.
  }
  function updateDOM(){
    document.documentElement.lang=language==='zh'?'zh-Hans':language;
    document.querySelectorAll('[aria-label]').forEach(el=>{if(!el.dataset.i18nAria)el.dataset.i18nAria=el.getAttribute('aria-label');el.setAttribute('aria-label',t(el.dataset.i18nAria));});
    document.querySelectorAll('[data-action]').forEach(el=>{if(!el.dataset.i18nText)el.dataset.i18nText=el.textContent;el.textContent=t(el.dataset.i18nText);});
    document.querySelectorAll('[data-action]').forEach(el=>{if(el.hasAttribute('aria-label')&&!el.dataset.i18nAria)el.dataset.i18nAria=el.getAttribute('aria-label');});
    document.getElementById('rotate-title').textContent=t('Rotate your phone');
    document.getElementById('rotate-msg').textContent=t('The fight plays in landscape.');
  }
  window.FTFI18n={languages,t,get language(){return language;},setLanguage(value){language=languages.some(([id])=>id===value)?value:'en';updateDOM();}};
})();
