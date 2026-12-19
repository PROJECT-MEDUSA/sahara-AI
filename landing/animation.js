
/* ===== Sahara AI: living drawing, sketch explainer, music ===== */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let lang = document.documentElement.lang === 'en' ? 'en' : 'ne';

const W = {
  ne:{ caps:['बिहान ८ बजे, गाउँको घरमा फोन बज्छ।','आमाले फोन उठाउनुहुन्छ, सहारा नेपालीमै हालखबर सोध्छ।','औषधिको समय भएपछि सहारा सम्झाउँछ।','विदेशमा रहेको छोराले तुरुन्तै खबर पाउँछ।'],
       ring:'ट्रिङ ट्रिङ!', ask:'आमा, खाना खानुभयो?', sahara:'सहारा', yes:'खाएँ!', med:'प्रेसरको औषधि खाने समय भयो', note:'सहारा · अहिले', ok:'आमा ठिक हुनुहुन्छ, औषधि खानुभयो',
       pause:'रोक्नुहोस्', play:'चलाउनुहोस्', music:'संगीत', musicOff:'संगीत बन्द', scene:'दृश्य' },
  en:{ caps:['8 AM: the phone rings at home in the village.','Mum picks up, and Sahara asks how she is, in Nepali.','When it is medicine time, Sahara reminds her.','Her son abroad gets the update right away.'],
       ring:'Ring ring!', ask:'Mum, have you eaten?', sahara:'Sahara', yes:'Yes, I have!', med:"It's time for your BP medicine", note:'Sahara · now', ok:'Mum is fine, medicine taken',
       pause:'Pause', play:'Play', music:'Music', musicOff:'Music off', scene:'Scene' }
};
const w = k => W[lang][k];

/* ---------- Pencil "boil": redraw the wobble a few times a second ---------- */
const seeds = [$('#pn'), $('#pn2')];
let boilOn = !reduced, seed = 1, liveInView = true;
setInterval(() => { if (!boilOn || !liveInView || document.hidden || document.documentElement.classList.contains("motion-paused")) return; seed = seed % 6 + 1; seeds.forEach((s,i) => s && s.setAttribute('seed', seed + i * 7)); }, 180);

/* ---------- Living drawing ---------- */
const living = $('#living'), pauseLive = $('.pauseLive');
function setLivePaused(p){
  living.classList.toggle('paused', p);
  boilOn = !p && !reduced;
  pauseLive.setAttribute('aria-pressed', p);
  pauseLive.textContent = p ? w('play') : w('pause');
}
pauseLive.addEventListener('click', () => setLivePaused(!living.classList.contains('paused')));

/* ---------- Sketch explainer ---------- */
const ex = $('#explain'), scenes = $$('.film .sc'), dots = $$('.dots button'), cap = $('#ecap'), prog = $('#eprog');
const DUR = 5200;
let idx = 0, playing = !reduced, inView = false, tmr = 0;
function texts(){
  $$('.film .t').forEach(t => t.textContent = w(t.dataset.k));
  dots.forEach((d,i) => d.setAttribute('aria-label', w('scene') + ' ' + (i+1)));
  cap.textContent = w('caps')[idx];
  $('#ePlayL').textContent = playing ? w('pause') : w('play');
}
function show(i){
  idx = (i + scenes.length) % scenes.length;
  scenes.forEach(s => { if (s.classList.contains('on')){ s.classList.remove('on'); s.classList.add('out'); } else s.classList.remove('out'); });
  scenes[idx].classList.remove('out');
  void ex.offsetWidth;                          /* restart the drawing animations */
  scenes[idx].classList.add('on');
  dots.forEach((d,k) => d.setAttribute('aria-current', k === idx));
  cap.textContent = w('caps')[idx];
  prog.style.transition = 'none'; prog.style.width = '0';
  clearTimeout(tmr);
  if (playing && inView && !document.hidden && !document.documentElement.classList.contains("motion-paused")){
    void prog.offsetWidth;
    prog.style.transition = 'width ' + DUR + 'ms linear'; prog.style.width = '100%';
    tmr = setTimeout(() => show(idx + 1), DUR);
  }
}
function setPlaying(p){
  playing = p;
  ex.classList.toggle('paused', !p);
  $('#ePlay').setAttribute('aria-pressed', p);
  $('#ePlayL').textContent = p ? w('pause') : w('play');
  if (p) show(idx); else { clearTimeout(tmr); prog.style.transition = 'none'; }
}
$('#ePlay').addEventListener('click', () => setPlaying(!playing));
dots.forEach(d => d.addEventListener('click', () => show(+d.dataset.s)));
if ('IntersectionObserver' in window){
  new IntersectionObserver(es => {
    const was = inView; inView = es[0].isIntersecting;
    if (inView && !was) show(idx); if (!inView) clearTimeout(tmr);
  }, {threshold:.35}).observe(ex);
} else { inView = true; }
if ('IntersectionObserver' in window) new IntersectionObserver(e=>liveInView=e[0].isIntersecting).observe(living);
document.addEventListener('sahara:lang',e=>{lang=e.detail;texts();setLivePaused(living.classList.contains('paused'));});
document.addEventListener('sahara:motion',e=>{if(e.detail){clearTimeout(tmr);setPlaying(false);setLivePaused(true);}else if(!reduced){setPlaying(true);setLivePaused(false);}});
document.addEventListener('visibilitychange',()=>{ if(document.hidden) clearTimeout(tmr); else if(playing && inView) show(idx); });
setLivePaused(reduced || document.documentElement.classList.contains('motion-paused'));
setPlaying(playing && !document.documentElement.classList.contains('motion-paused'));
texts(); show(0);


}

/* ===== Sahara AI: depth parallax for the hero sketch =====
   Three layers (valley, couple, grass) drift at different speeds with the mouse and with scrolling. */
{
const fig = document.getElementById('living');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fig && !reduced && "IntersectionObserver" in window){
  let tx = 0, ty = 0, x = 0, y = 0, sc = 0, run = false;
  const fine = matchMedia('(pointer:fine)').matches;
  if (fine) addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, {passive:true});
  addEventListener('scroll', () => { sc = Math.max(-1, Math.min(1, scrollY / 600)); }, {passive:true});
  const set = (k,v) => fig.style.setProperty(k, v.toFixed(2) + 'px');
  function tick(){
    if (!run) return;
    if (fig.classList.contains("paused") || document.documentElement.classList.contains("motion-paused")) {requestAnimationFrame(tick);return;}
    x += (tx - x) * .06; y += (ty - y) * .06;
    set('--bx', -x * 8);  set('--by', -y * 5 + sc * 14);
    set('--cx', -x * 20); set('--cy', -y * 10 + sc * 4);
    set('--fx', -x * 34); set('--fy', -y * 14 - sc * 10);
    fig.style.setProperty('--ry', (x * 4).toFixed(2) + 'deg');
    fig.style.setProperty('--rx', (-y * 2.5).toFixed(2) + 'deg');
    requestAnimationFrame(tick);
  }
  new IntersectionObserver(es => { const was=run;run = es[0].isIntersecting; if (run && !was) requestAnimationFrame(tick); }).observe(fig);
}
}
