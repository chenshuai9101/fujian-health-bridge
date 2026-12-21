(function(){
  var LANGS=['de','fr','it','es','pt','nl','pl'];
  var CHROME_PAGES=['de','fr','it','es','pt','nl','pl'];
  var STORAGE='hb_lang';
  var NOTICE={
    en:'Translation note: this page is a machine-assisted translation. The English version prevails.',
    de:'Hinweis zur Übersetzung: Diese Seite ist eine maschinell unterstützte Übersetzung. Im Zweifel gilt die englische Fassung.',
    fr:'Note de traduction : cette page est une traduction assistée par machine. La version anglaise prévaut.',
    it:'Nota sulla traduzione: questa pagina è una traduzione assistita da macchina. Prevale la versione inglese.',
    es:'Nota de traducción: esta página es una traducción asistida por máquina. Prevalece la versión en inglés.',
    pt:'Nota de tradução: esta página é uma tradução assistida por máquina. Prevalece a versão em inglês.',
    nl:'Vertalingsopmerking: deze pagina is een machineondersteunde vertaling. De Engelse versie is leidend.',
    pl:'Uwaga dotycząca tłumaczenia: ta strona jest tłumaczeniem wspomaganym maszynowo. W razie wątpliwości obowiązuje wersja angielska.'
  };
  var file=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'');
  var PAGE=CHROME_PAGES.indexOf(file)>=0?'chrome':file;
  function norm(s){return String(s).replace(/\s+/g,' ').trim();}
  function getLang(){
    if(PAGE==='chrome') return document.documentElement.getAttribute('lang')||'en';
    var l='en'; try{l=localStorage.getItem(STORAGE)||'en';}catch(e){}
    return LANGS.indexOf(l)>=0?l:'en';
  }
  function fetchJSON(url){
    return fetch(url).then(function(r){return r.ok?r.json():{};}).catch(function(){return {};});
  }
  function applyDict(dict){
    if(!dict) return;
    var walker=document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function(n){
      var el=n.parentElement; if(!el) return;
      if(/^(SCRIPT|STYLE|NOSCRIPT|CODE|PRE)$/.test(el.tagName)) return;
      if(el.closest&&el.closest('.lang-switch')) return;
      var raw=n.nodeValue; var key=norm(raw);
      if(dict[key]){ var lead=(raw.match(/^\s*/)||[''])[0]; var trail=(raw.match(/\s*$/)||[''])[0]; n.nodeValue=lead+dict[key]+trail; }
    });
    document.querySelectorAll('[placeholder],[aria-label],[alt]').forEach(function(el){
      ['placeholder','aria-label','alt'].forEach(function(a){
        if(el.hasAttribute(a)){ var k=norm(el.getAttribute(a)); if(dict[k]) el.setAttribute(a,dict[k]); }
      });
    });
    document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]').forEach(function(el){
      var k=norm(el.getAttribute('content')||''); if(dict[k]) el.setAttribute('content',dict[k]);
    });
    var t=document.querySelector('title');
    if(t){ var k=norm(t.textContent); if(dict[k]) t.textContent=dict[k]; }
  }
  function finish(lang){
    document.documentElement.setAttribute('lang',lang);
    document.querySelectorAll('a[href]').forEach(function(a){
      if(a.closest&&a.closest('.lang-switch')) return;
      var h=a.getAttribute('href');
      if(h==='index.html'||h==='./index.html'||h==='/') a.setAttribute('href',lang+'.html');
    });
    if(PAGE!=='chrome'){
      if(!document.getElementById('i18n-notice')){
        var main=document.querySelector('main');
        if(main){ var div=document.createElement('div'); div.id='i18n-notice'; div.style.cssText='background:#fff8e1;border:1px solid #e8c56b;border-radius:8px;padding:10px 12px;margin:0 0 16px;font-size:13px;color:#5b4a00'; div.textContent=NOTICE[lang]||NOTICE.en; main.insertBefore(div, main.firstChild); }
      }
    }
  }
  function apply(){
    var lang=getLang();
    if(lang==='en') return;
    var pageUrl=PAGE==='chrome'?'i18n-pages/chrome.json':'i18n-pages/'+PAGE+'.json';
    Promise.all([fetchJSON('i18n-pages/chrome.json'), fetchJSON(pageUrl)]).then(function(res){
      var chrome=res[0]||{}; var page=res[1]||{};
      var dict={};
      var a=chrome[lang]||{}, b=page[lang]||{};
      Object.keys(b).forEach(function(k){dict[k]=b[k];});
      Object.keys(a).forEach(function(k){dict[k]=a[k];});
      applyDict(dict);
      finish(lang);
    });
  }
  window.setPageLang=function(code){
    try{ localStorage.setItem(STORAGE, code); }catch(e){}
    location.reload();
  };
  if(PAGE!=='chrome'){
    document.addEventListener('click', function(e){
      var a=e.target&&e.target.closest?e.target.closest('.lang-switch a'):null;
      if(!a) return;
      var h=a.getAttribute('href')||'';
      if(/^(index|de|fr|it|es|pt|nl|pl)\.html$/.test(h)){
        e.preventDefault();
        window.setPageLang(h==='index.html'?'en':h.replace(/\.html$/,''));
      }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
