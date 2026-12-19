/* Display preferences only; never reads, stores, or transfers account fields.
   Query parameters preserve preferences even between separate file:// pages. */
(() => {
  const keys = {
    lang:'sahara-lang', size:'sahara-z', contrast:'sahara-hc', vision:'sahara-color-friendly'
  };
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  function save(state) {
    set(keys.lang,state.lang);set('lang',state.lang==='en'?'1':'0');
    set(keys.size,state.size);
    set(keys.contrast,state.contrast?'1':'0');set(keys.vision,state.vision?'1':'0');
  }
  function read() {
    const q = new URLSearchParams(location.search);
    const storedLang=get(keys.lang) || (get('lang')==='1'?'en':'ne');
    const rawLang=q.get('lang') || storedLang;
    const rawSize=q.get('size') || get(keys.size) || '1';
    const state={
      lang: rawLang==='en'?'en':'ne',
      size: ['1','1.18','1.36'].includes(rawSize)?rawSize:'1',
      contrast:(q.has('contrast')?q.get('contrast'):get(keys.contrast))==='1',
      vision:(q.has('vision')?q.get('vision'):get(keys.vision))==='1'
    };
    save(state);return state;
  }
  function url(href,state) {
    const dest=new URL(href,location.href);
    dest.searchParams.set('lang',state.lang);
    dest.searchParams.set('size',state.size);
    dest.searchParams.set('contrast',state.contrast?'1':'0');
    dest.searchParams.set('vision',state.vision?'1':'0');
    return dest.href;
  }
  function connectLinks(current) {
    const links=[...document.querySelectorAll('a[data-page]')];
    const update=()=>links.forEach(a=>{
      if(!a.dataset.destination) a.dataset.destination=a.getAttribute('href');
      a.href=url(a.dataset.destination,current());
    });
    // Also refresh the URL if a link is opened through a keyboard or context menu.
    update();
    for(const a of links) {
      a.addEventListener('pointerdown',update);
      a.addEventListener('focus',update);
      a.addEventListener('click',update);
      a.addEventListener('contextmenu',update);
    }
    document.addEventListener('click', e => {
      if(e.target.closest('[data-z],[data-display],#hcBtn,#visionBtn,#langBtn')) update();
    });
  }
  window.SaharaPrefs={read,save,url,connectLinks};
})();
