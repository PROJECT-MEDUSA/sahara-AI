/* Sahara AI script
   Sections: helpers, language, text size, contrast, speech,
   sample call, mobile menu, scroll reveal, back to top, dialog, saved settings */
{
const root = document.documentElement;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
root.classList.add('js');

let lang = 'ne';
const initialPrefs = SaharaPrefs.read();
const offline = location.protocol === 'file:' || root.hasAttribute('data-preview');
if (!offline) {
  for (const link of document.querySelectorAll('.auth-link')) {
    link.removeAttribute('data-page');
    link.href = '/index.html#' + (link.getAttribute('href').includes('login') ? 'login' : 'register');
  }
  if (/^#(login|register|sample|overview|meds|scan|report|family|calls|settings)$/.test(location.hash)) location.replace('/index.html'+location.hash);
} else {
  const family = $('.portal-card');
  family.classList.remove('app-link');
  family.classList.add('auth-link');
  family.href = 'login.html';
}
if (offline && /^#(login|register)$/.test(location.hash)) location.replace(SaharaPrefs.url(location.hash.slice(1) + '.html',initialPrefs));
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); } catch(e){} }
};

/* ---------- Language (Nepali / English) ---------- */
const nodes = $$('[data-en]');
nodes.forEach(n => n.dataset.ne = n.innerHTML);
const labels = {
  ne:{menuOpen:'मेनु खोल्नुहोस्',menuClose:'मेनु बन्द गर्नुहोस्',repeat:'फेरि सुन्नुहोस्',soundOn:'आवाज खुला',soundOff:'आवाज बन्द',top:'माथि जानुहोस्'},
  en:{menuOpen:'Open menu',menuClose:'Close menu',repeat:'Hear it again',soundOn:'Sound on',soundOff:'Sound off',top:'Back to top'}
};
const t = k => labels[lang][k];

function setLang(l){
  lang = l;
  root.lang = l;
  nodes.forEach(n => n.innerHTML = l === 'en' ? n.dataset.en : n.dataset.ne);
  const b = $('#langBtn');
  b.textContent = l === 'en' ? 'नेपाली' : 'English';
  b.lang = l === 'en' ? 'ne' : 'en';
  b.setAttribute('aria-pressed', l === 'en');
  $('#repeatBtn').setAttribute('aria-label', t('repeat'));
  $('#toTop').setAttribute('aria-label', t('top'));
  syncMenuLabel();
  syncSound();
  syncMotion();
  store.set('sahara-lang', l);
  store.set('lang', l === 'en' ? '1' : '0');
  $$('[data-alt-en]').forEach(el => el.alt = l === 'en' ? el.dataset.altEn : el.dataset.altNe);
  hush();
  renderCall();
  document.dispatchEvent(new CustomEvent("sahara:lang",{detail:l}));
}
$('#langBtn').addEventListener('click', () => setLang(lang === 'en' ? 'ne' : 'en'));

/* ---------- Text size ---------- */
function setZ(z){
  root.style.setProperty('--z', z);
  $$('[data-z]').forEach(b => b.setAttribute('aria-pressed', b.dataset.z === z));
  $('[data-display=text]').setAttribute('aria-pressed', z !== '1');
  store.set('sahara-z', z);
}
$$('[data-z]').forEach(b => b.addEventListener('click', () => setZ(b.dataset.z)));

/* ---------- High contrast ---------- */
function setHC(on){
  root.classList.toggle('hc', on);
  $('#hcBtn').setAttribute('aria-pressed', on);
  $('[data-display=contrast]').setAttribute('aria-pressed', String(on));
  store.set('sahara-hc', on ? '1' : '0');
}
$('#hcBtn').addEventListener('click', () => setHC(!root.classList.contains('hc')));

/* ---------- Color vision accessibility ---------- */
const VISION_KEY = 'sahara-color-friendly';
function setVision(on, persist = true){
  root.classList.toggle('color-friendly', on);
  $('#visionBtn').setAttribute('aria-pressed', String(on));
  $('[data-display=vision]').setAttribute('aria-pressed', String(on));
  if (persist) store.set(VISION_KEY, on ? '1' : '0');
  fam();
}
$('#visionBtn').addEventListener('click', () => setVision(!root.classList.contains('color-friendly')));
window.addEventListener('storage', e => {
  if (e.key === VISION_KEY) setVision(e.newValue === '1', false);
});

$$('[data-display]').forEach(b => b.addEventListener('click', () => {
  if(b.dataset.display === 'text') setZ(root.style.getPropertyValue('--z') === '1' ? '1.36' : '1');
  if(b.dataset.display === 'contrast') setHC(!root.classList.contains('hc'));
  if(b.dataset.display === 'vision') setVision(!root.classList.contains('color-friendly'));
}));

/* ---------- Dimensional phone preview (no external engine) ---------- */
const phoneStage = $('#phoneStage'), phoneModel = $('#phoneModel'), motionBtn = $('#motionBtn');
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
let motionPaused = motionQuery.matches;
function resetTilt(){
  ['--rx','--ry','--rz'].forEach(p => phoneModel.style.removeProperty(p));
}
function syncMotion(){
  const paused = motionPaused || motionQuery.matches;
  phoneStage.dataset.motion = paused ? 'off' : 'on';
  motionBtn.setAttribute('aria-pressed', String(paused));
  root.classList.toggle('motion-paused', paused);
  if (root.dataset.motionState !== String(paused)) {root.dataset.motionState=String(paused);document.dispatchEvent(new CustomEvent('sahara:motion',{detail:paused}));}
  $('#motionLabel').textContent = lang === 'en' ? (paused ? 'Resume animation' : 'Pause animation') : (paused ? 'एनिमेसन चलाउनुहोस्' : 'एनिमेसन रोक्नुहोस्');
  if (paused) resetTilt();
}
motionBtn.addEventListener('click', () => {
  motionPaused = !motionPaused;
  syncMotion();
});
motionQuery.addEventListener?.('change', () => syncMotion());
phoneStage.addEventListener('pointermove', e => {
  if(motionPaused || motionQuery.matches || e.pointerType !== 'mouse' || phoneStage.classList.contains('call-active') || phoneModel.matches(':focus-within') || !matchMedia('(min-width:481px)').matches) return;
  const r = phoneStage.getBoundingClientRect(), limit = (v, m) => Math.max(-m, Math.min(m,v));
  const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
  phoneModel.style.setProperty('--rx', limit(4-y*13, 10)+'deg');
  phoneModel.style.setProperty('--ry', limit(-10+x*22, 20)+'deg');
  phoneModel.style.setProperty('--rz','-1deg');
});
phoneStage.addEventListener('pointerleave', resetTilt);
phoneStage.addEventListener('pointerenter', e => { if(e.pointerType==='mouse') phoneStage.classList.add('tracking'); });
phoneStage.addEventListener('pointerleave', () => phoneStage.classList.remove('tracking'));


/* ---------- Speech (read aloud) ---------- */
let soundOn = true;
function say(text, force){
  if (!soundOn && !force) return;
  try {
    const s = window.speechSynthesis; if (!s) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/<[^>]+>/g,' '));
    const want = lang === 'en' ? ['en-in','en'] : ['ne','hi'];
    const v = s.getVoices().find(v => want.some(w => v.lang.toLowerCase().startsWith(w)));
    if (v) u.voice = v;
    u.lang = v ? v.lang : (lang === 'en' ? 'en-IN' : 'ne-NP');
    u.rate = .9;
    s.speak(u);
  } catch(e){}
}
function hush(){ try { window.speechSynthesis && speechSynthesis.cancel(); } catch(e){} }
$$('[data-speak]').forEach(b => b.addEventListener('click', () =>
  say(b.dataset.speak.split(',').map(s => $(s).textContent).join('. '), true)));

/* ---------- Sample call ---------- */
const T = {
  ne:{ q:[
    {s:'नमस्ते आमा! म सहारा। आज कस्तो हुनुहुन्छ?', o:['ठिक छु','अलि थकाइ लागेको छ'], r:['ठिक हुनुहुन्छ भनेर खुसी लाग्यो।','आज अलि थकाइ लागेको रहेछ। यो नमुनामा सारांशमा देखाइन्छ।']},
    {s:'बिहानको खाना खानुभयो?', o:['खाएँ','अझै खाएको छैन'], r:['राम्रो!','बुझें, अहिलेसम्म खाना खानुभएको छैन।']},
    {s:'नमुनामा तोकिएको औषधि लिनुभएको छ?', o:['खाएँ','सम्झना अनुरोध गर्नुहोस्']}],
    end:'धन्यवाद आमा! नमुना सारांश तयार भयो।',
    again:'फेरि सुरु गर्नुहोस्', live:'कल चलिरहेको छ', done:'कल सकियो',
    call:'सकियो', wait:'बाँकी', mood:['ठिक','थकित'], food:['खानुभयो','खानुभएको छैन'], med:['खानुभयो','सम्झना अनुरोध'] },
  en:{ q:[
    {s:"Namaste Mum! It's Sahara. How are you today?", o:["I'm fine",'A little tired'], r:["So glad you're well.","Thanks for letting me know. The sample summary will show that."]},
    {s:'Have you had breakfast?', o:['Yes, I have','Not yet'], r:['Wonderful!','Understood, you haven’t eaten yet.']},
    {s:"Have you taken the sample scheduled medicine?", o:['Yes, taken','Request a reminder']}],
    end:"Thank you, Mum! Your sample summary is ready.",
    again:'Start again', live:'Call in progress', done:'Call ended',
    call:'Done', wait:'Waiting', mood:['Fine','Tired'], food:['Eaten','Not yet'], med:['Taken','Reminder requested'] }
};

let step = -1, ans = [], busy = false, lastLine = '';
const log = $('#log'), opts = $('#opts');


function bubble(text, who){
  const d = document.createElement('div');
  d.className = 'msg ' + who;
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function typing(on){
  const old = log.querySelector('.typing'); if (old) old.remove();
  if (!on) return;
  const d = document.createElement('div');
  d.className = 'msg s typing';
  d.setAttribute('aria-hidden','true');
  d.innerHTML = '<i></i><i></i><i></i>';
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function famSet(id, val, cls, flash){
  const e = $(id);
  e.textContent = val;
  e.className = cls || '';
  // The label remains accessible; decorative symbols are hidden from screen readers.
  if (root.classList.contains('color-friendly')) {
    const marker = document.createElement('span');
    marker.className = 'vision-marker';
    marker.setAttribute('aria-hidden', 'true');
    marker.textContent = cls === 'ok' ? '✓' : cls === 'wait' ? '!' : cls === 'working' ? '…' : '?';
    e.prepend(marker);
    e.classList.add('vision-status');
  }
  if (flash && !reduced){ e.classList.add('flash'); setTimeout(() => e.classList.remove('flash'), 900); }
}
function fam(flash){
  const L = T[lang];
  const done = step >= L.q.length;
  const count = ans.filter(a => a != null).length, total = L.q.length;
  const number = n => new Intl.NumberFormat(lang === 'ne' ? 'ne-NP' : 'en-US').format(n);
  $('#progressText').textContent = number(count) + ' / ' + number(total);
  $('#callProgressBar').style.width = $('#progressFill').style.width = (100*count/total) + '%';
  $('#callProgress').setAttribute('aria-valuenow',count);
  $('#callProgress').setAttribute('aria-label',lang === 'en' ? 'Sample call progress' : 'नमुना कलको प्रगति');
  phoneStage.classList.toggle('call-active', step >= 0 && !done);
  famSet('#fCall', done ? L.call : (step < 0 ? L.wait : L.live), done ? 'ok' : step < 0 ? 'pending' : 'working', flash && done);
  ['#fMood','#fFood','#fMed'].forEach((id,k) => {
    const key = ['mood','food','med'][k];
    if (ans[k] == null) famSet(id, root.classList.contains('color-friendly') ? (lang === 'en' ? 'Not answered' : 'जवाफ बाँकी') : '–', 'pending');
    else famSet(id, L[key][ans[k]], ans[k] ? 'wait' : 'ok', flash && k === step - 1);
  });
}
function showOpts(){
  const L = T[lang];
  opts.innerHTML = '';
  if (step >= L.q.length){
    const b = document.createElement('button');
    b.className = 'start';
    b.textContent = L.again;
    b.addEventListener('click', start);
    opts.appendChild(b);
    return;
  }
  L.q[step].o.forEach((o,i) => {
    const b = document.createElement('button');
    b.innerHTML = '<kbd>' + (i+1) + '</kbd> ';
    b.append(o);
    b.disabled = busy;
    b.addEventListener('click', () => pick(i));
    opts.appendChild(b);
  });
}
function announce(text, spoken = text){
  bubble(text, 's');
  lastLine = spoken;
  $('#repeatBtn').disabled = false;
  say(spoken);
}
function ask(reply=''){
  const L = T[lang];
  const current = step < L.q.length ? L.q[step].s : L.end;
  announce(current, reply ? reply + ' ' + current : current);
  $('#callState').textContent = step < L.q.length ? L.live : L.done;
  busy = false;
  showOpts();
}
function pick(i){
  if (busy || step < 0 || step >= T[lang].q.length) return;
  busy = true;
  const q = T[lang].q[step];
  hush();
  bubble(q.o[i], 'u');
  ans[step] = i;
  step++;
  fam(true);
  if (q.r) bubble(q.r[i], 's');
  ask(q.r ? q.r[i] : '');
}
function start(){
  hush();
  step = 0; ans = []; busy = false;
  log.innerHTML = '';
  fam();
  ask();
}
/* Rebuild the call in the new language without replaying it */
function renderCall(){
  fam();
  if (step < 0) return;
  busy = false;
  const L = T[lang];
  log.innerHTML = '';
  for (let k = 0; k < Math.min(step, L.q.length); k++){
    bubble(L.q[k].s, 's');
    bubble(L.q[k].o[ans[k]], 'u');
    if (L.q[k].r) bubble(L.q[k].r[ans[k]], 's');
  }
  lastLine = step < L.q.length ? L.q[step].s : L.end;
  bubble(lastLine, 's');
  $('#callState').textContent = step >= L.q.length ? L.done : L.live;
  showOpts();
}
$('#startBtn').addEventListener('click', start);
$('#repeatBtn').addEventListener('click', () => lastLine && say(lastLine, true));

function syncSound(){
  const b = $('#soundBtn');
  b.setAttribute('aria-pressed', soundOn);
  b.setAttribute('aria-label', soundOn ? t('soundOn') : t('soundOff'));
}
$('#soundBtn').addEventListener('click', () => {
  soundOn = !soundOn;
  if (!soundOn) hush();
  syncSound();
  store.set('sahara-sound', soundOn ? '1' : '0');
});

/* Press 1 or 2 (also Nepali १ २) like a landline keypad */
document.addEventListener('keydown', e => {
  if (step < 0 || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const n = {'1':0,'2':1,'१':0,'२':1}[e.key];
  if (n == null) return;
  const r = $('#demo').getBoundingClientRect();
  if (r.top < innerHeight && r.bottom > 0) pick(n);
});

/* ---------- Mobile menu ---------- */
const menuBtn = $('#menuBtn'), mnav = $('#mnav');
function syncMenuLabel(){
  menuBtn.setAttribute('aria-label', mnav.hidden ? t('menuOpen') : t('menuClose'));
}
function setMenu(open){
  mnav.hidden = !open;
  menuBtn.setAttribute('aria-expanded', open);
  syncMenuLabel();
}
menuBtn.addEventListener('click', () => setMenu(mnav.hidden));
mnav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !mnav.hidden){ setMenu(false); menuBtn.focus(); } });

/* ---------- Scroll reveal ---------- */
const revealIO = 'IntersectionObserver' in window && !reduced ? new IntersectionObserver(es => {
  es.forEach(en => { if (en.isIntersecting){ en.target.classList.add('in'); revealIO.unobserve(en.target); } });
}, {threshold:.12}) : null;
$$('section:not(.hero) h2, .card, details, .alist > div, .family-stage, .journey-connection, .display-panel, .portal-card, .story-image').forEach((el,i) => {
  if (!revealIO) return;
  el.classList.add('reveal');
  el.style.transitionDelay = (i % 3) * 45 + 'ms';
  el.addEventListener('transitionend',()=>el.style.transitionDelay='0ms',{once:true});
  revealIO.observe(el);
});

/* ---------- Back to top ---------- */
const toTop = $('#toTop');
const onScroll = () => { const rect = phoneStage.getBoundingClientRect(); toTop.hidden = scrollY < 700 || (innerWidth < 761 && rect.bottom > 0 && rect.top < innerHeight); };
addEventListener('scroll', onScroll, {passive:true});
onScroll();

/* ---------- Privacy dialog ---------- */
const dlg = $('#priv');
$('#privBtn').addEventListener('click', () => { try { dlg.showModal(); } catch(e){ dlg.setAttribute('open',''); } });
$('#privClose').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

/* ---------- Restore saved settings ---------- */
setZ(initialPrefs.size);
setVision(initialPrefs.vision, false);
setHC(initialPrefs.contrast);
if (store.get('sahara-sound') === '0'){ soundOn = false; syncSound(); }
setLang(initialPrefs.lang);
SaharaPrefs.connectLinks(() => ({
  lang,
  size: root.style.getPropertyValue('--z') || '1',
  contrast: root.classList.contains('hc'),
  vision: root.classList.contains('color-friendly')
}));

/* Connected companion routes are available only when the full server runs. */
const setup = $('#setup');
$('#setupClose').addEventListener('click', () => setup.close());
setup.addEventListener('click', e => { if (e.target === setup) setup.close(); });
$$('.app-link').forEach(a => a.addEventListener('click', e => {
  if (!offline) return;
  hush();
  e.preventDefault();
  $('#setupLink').href = 'http://localhost:3000' + a.getAttribute('href');
  setup.showModal();
}));
window.addEventListener('pagehide', hush);
}
