import React, { useState } from 'react';
import {
  ArrowRight,
  PhoneCall,
  ScanLine,
  UsersRound,
  Pill,
  ChevronDown,
  ChevronUp,
  AudioLines,
  Menu,
  X,
  LogIn,
  UserRound,
  House,
  HeartHandshake,
  ShieldCheck,
  ArrowLeft,
  ArrowUpRight,
  Volume2,
} from 'lucide-react';
import { Logo, Wave, Lang, useApp, Dialog, Field, Check, value } from './ui';
export function Home() {
  const { t, go, start, lang } = useApp(),
    [menu, show] = useState(false),
    [faq, set] = useState(0),
    [legal, open] = useState(false);
  let sections = [
    ['home', t('गृहपृष्ठ', 'Home')],
    ['features', t('सुविधाहरू', 'Features')],
    ['how', t('कसरी काम गर्छ?', 'How it works')],
    ['story', t('हाम्रो कथा', 'Our story')],
  ];
  const features = [
    [
      PhoneCall,
      t('नेपालीमा कुराकानी', 'Nepali voice calls'),
      t('आफ्नै भाषामा दैनिक हालखबर।', 'Everyday check-ins in your language.'),
    ],
    [
      Pill,
      t('औषधिको सम्झना', 'Medicine reminders'),
      t('सही समयमा फोनबाट सम्झना।', 'A call when a medicine is due.'),
    ],
    [
      ScanLine,
      t('औषधि स्क्यान', 'Label scanning'),
      t('फोटोबाट औषधिको लेबल पढ्नुहोस्।', 'Read printed labels from a photo.'),
    ],
    [
      UsersRound,
      t('परिवारलाई खबर', 'Family updates'),
      t('अनुमतिमा मात्र परिवारसँग जानकारी।', 'Share updates on your own terms.'),
    ],
  ];
  const steps = [
    [
      t('आफ्नो खाता खोल्नुहोस्', 'Choose your role'),
      t(
        'आमा वा बुबाको खातामा दैनिक कलको समय छान्नुहोस्। छोरा वा छोरीले छुट्टै खाता बनाएर जोडिने अनुरोध गर्न सक्नुहुन्छ।',
        'Set a daily call time in the parent account. A son or daughter can create a separate family account and request access using a private code.',
      ),
    ],
    [
      t('औषधिको फोटो राख्नुहोस्', 'Add your medicine'),
      t(
        'प्याकेटको फोटो खिच्नुहोस् वा आफैँ नाम लेख्नुहोस्। चिकित्सकले दिएको निर्देशन र समय जाँचेर मात्र बचत गर्नुहोस्।',
        'Photograph the label or enter it by hand. Check the name, instructions and timing against the prescription before saving.',
      ),
    ],
    [
      t('साराको कल उठाउनुहोस्', 'Answer Sara’s call'),
      t(
        'समय भएपछि सारा एपमा घण्टी बज्छ। आफ्नो भाषामा जवाफ दिनुहोस् वा बटन थिच्नुहोस्। तपाईं बोल्दा सारा रोकिन्छ।',
        'When the app rings, answer in Nepali or English, or tap a reply. Sara pauses when you start speaking.',
      ),
    ],
    [
      t('परिवारसँग जोडिनुहोस्', 'Stay in touch'),
      t(
        'तपाईंले स्वीकार गरेका सदस्यहरूले मात्र सारांश र औषधिको विवरण हेर्न सक्छन्। पूरा संवाद गोप्य रहन्छ।',
        'Approved family can see summaries and medicine records. Full transcripts stay private.',
      ),
    ],
  ];
  return (
    <div className="site" id="home">
      <header className="top shell">
        <Logo />
        <nav className={menu ? 'open' : ''}>
          {sections.map(([id, title]) => (
            <a key={id} href={'#' + id} onClick={() => show(false)}>
              {title}
            </a>
          ))}
        </nav>
        <div className="row navend">
          <Lang />
          <button className="pill login" onClick={() => go('login')}>
            {t('लग इन', 'Log in')}
            <ArrowUpRight size={18} />
          </button>
          <button aria-label="Menu" className="mobile icon" onClick={() => show(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <section className="hero shell">
          <div className="lead">
            <div className="tag">
              <Wave n={11} />
              {t('नेपाली बोल्ने एआई साथी', 'Your Nepali-speaking AI companion')}
            </div>
            <h1>
              {t('टाढा भए पनि,', 'Far apart,')}
              <br />
              {t('साथ सधैँ।', 'always close.')}
            </h1>
            <p>
              {t(
                'साराले आमा–बुबासँग नेपालीमा कुरा गर्छ, औषधि सम्झाउँछ र तपाईंलाई उहाँहरूको हालखबर दिन्छ।',
                'Sara calls your parents in Nepali, reminds them about medicines and keeps you in touch with their day.',
              )}
            </p>
            <div className="actions">
              <button className="pill primary" onClick={() => go('register')}>
                {t('सुरु गर्नुहोस्', 'Get started')} <ArrowRight size={21} />
              </button>
              <button className="pill outline" onClick={() => start(true)}>
                <PhoneCall size={19} />
                {t('नमुना कल', 'Try a call')}
              </button>
            </div>
          </div>
          <div className="art">
            <img
              fetchPriority="high"
              src="/valley.webp"
              alt={t('हिमाल हेर्दै आमा र बुबा', 'Two parents on a bench overlooking the Himalayas')}
            />
            <svg className="flock" viewBox="0 0 170 90" aria-hidden="true">
              {[
                [28, 55, 1],
                [75, 28, 0.77],
                [110, 41, 0.52],
                [60, 63, 0.46],
                [143, 11, 0.45],
              ].map(([x, y, s], i) => (
                <g key={i} transform={'translate(' + x + ' ' + y + ') scale(' + s + ')'}>
                  <path
                    style={{ animationDelay: -i * 0.54 + 's' }}
                    d="M-16 -6 Q-7 -6 0 0 Q6 -9 17 -9 Q4 -5 1 4 L-1 4 Q-7 -3 -16 -6Z"
                  />
                </g>
              ))}
            </svg>
            <button className="bubble" onClick={() => start(true)} aria-label={t('नमुना कल', 'Try a call')}>
              <span>
                <AudioLines size={23} />
              </span>
              {t('आमा, खाना खानुभयो?', 'Aama, have you eaten?')}
            </button>
          </div>
        </section>
        <section className="features shell" id="features">
          {features.map(([Icon, a, b], i) => (
            <article style={{ '--i': i }} key={i}>
              <Icon size={34} strokeWidth={1.55} />
              <div>
                <h3>{a}</h3>
                <p>{b}</p>
              </div>
            </article>
          ))}
        </section>
        <section className="how shell reveal" id="how">
          <div>
            <span className="tag">
              <Wave n={10} />
              {t('एक कलबाट सुरु', 'It starts with a call')}
            </span>
            <h2>{t('कसरी काम गर्छ?', 'How it works')}</h2>
            <button className="pill" onClick={() => start(true)}>
              <PhoneCall size={19} />
              {t('नमुना कल', 'Try a call')}
            </button>
          </div>
          <div>
            {steps.map(([a, b], i) => (
              <div className={'step ' + (i === faq ? 'expanded' : '')} key={i}>
                <button onClick={() => set(i === faq ? -1 : i)} aria-expanded={i === faq}>
                  <small>0{i + 1}</small>
                  {a}
                  {i === faq ? <ChevronUp /> : <ChevronDown />}
                </button>
                <section>
                  <div>
                    <p>{b}</p>
                  </div>
                </section>
              </div>
            ))}
          </div>
        </section>
        <section id="story" className="story shell reveal">
          <img className="stick" src="/cane.svg" alt="" />
          <h2>{t('लौरो जस्तै, सधैँ साथमा।', 'A walking stick. A little support.')}</h2>
          <p>
            {t(
              'घरबाट टाढा हुँदा सानो प्रश्न पनि ठूलो लाग्छ। “आमा, खाना खानुभयो?” परिवारको यही मायालाई दैनिक बानी बनाउन सारा बनेको हो।',
              'When you live far from home, a small question carries a lot of love. “Aama, have you eaten?” We built Sara to make space for that question every day.',
            )}
          </p>
          <button className="pill" onClick={() => go('register')}>
            {t('खाता खोल्नुहोस्', 'Create an account')}
            <ArrowRight size={20} />
          </button>
        </section>
      </main>
      <footer className="shell">
        <Logo />
        <button onClick={() => open(true)}>{t('गोपनीयता र सुरक्षा', 'Privacy & safety')}</button>
      </footer>
      {legal && (
        <Dialog close={() => open(false)}>
          <ShieldCheck size={33} />
          <h2>{t('गोपनीयता र सुरक्षा', 'Privacy & safety')}</h2>
          <p>
            {t(
              'यो नमुना एपमा काल्पनिक विवरण मात्र राख्नुहोस्। क्यामेराको भिडियो फोनमै रहन्छ। औषधिको फोटो सर्भरमा पठाइन्छ। बोलीलाई अक्षरमा बदल्दा ब्राउजरको सेवा प्रयोग हुन सक्छ। जेमिनी रोज्दा आवाज वा फोटो गुगलमा जान्छ।',
              'Use fictional data only. Camera preview stays on this device. Medicine images go to the app server. Voice recognition may use your browser vendor’s servers. Optional Gemini sends your audio or photo to Google.',
            )}
          </p>
          <p>
            {t(
              'अनुमति दिएका परिवारले सारांश र औषधि हेर्न सक्छन्। खाता सेटिङबाट मेटाउन सकिन्छ। यो आपत्कालीन सेवा होइन।',
              'Approved family can see summaries and medicines. Delete the account in settings. This demo cannot provide emergency care.',
            )}
          </p>
        </Dialog>
      )}
    </div>
  );
}
export function Auth({ register }) {
  const { t, go, act, busy } = useApp(),
    [role, set] = useState('parent');
  return (
    <div className="gate">
      <header className="shell top">
        <Logo />
        <Lang />
      </header>
      <div className="auth fade">
        <button className="back" onClick={() => go('home')}>
          <ArrowLeft size={17} />
          {t('फर्कनुहोस्', 'Back')}
        </button>
        <h2>{register ? t('खाता खोल्नुहोस्', 'Create an account') : t('फेरि स्वागत छ', 'Welcome back')}</h2>
        <p style={{marginBottom:16,fontSize:14}}>{register?t('नमुना मात्र। काल्पनिक विवरण प्रयोग गर्नुहोस्।','Temporary preview only. Use fictional details.'): 'demo@sahara.test · Sahara123'}</p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            let b = value(e);
            let data = await act(register ? 'register' : 'login', { ...b, role, consent: !!b.consent });
            if (data) go(register ? (role === 'parent' ? 'settings' : 'family') : 'overview');
          }}
        >
          {register && (
            <>
              <div className="roles">
                {[
                  ['parent', UserRound, t('आमा / बुबा', 'Parent')],
                  ['family', UsersRound, t('छोरा / छोरी', 'Son / Daughter')],
                ].map(([id, Icon, title]) => (
                  <button key={id} type="button" aria-pressed={role === id} onClick={() => set(id)}>
                    <Icon />
                    {title}
                  </button>
                ))}
              </div>
              <Field autoComplete="name" name="name" label={t('नाम', 'Name')} required maxLength={64} />
            </>
          )}
          <Field type="email" autoComplete="email" name="email" label={t('इमेल', 'Email')} required />
          <Field
            type="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            name="password"
            minLength={8}
            maxLength={160}
            label={t('पासवर्ड (कम्तीमा ८ अक्षर)', 'Password (8 or more characters)')}
            required
          />
          {register && (
            <Check
              name="consent"
              required
              label={t(
                'म काल्पनिक विवरण मात्र प्रयोग गर्छु र नमुना रेकर्ड सुरक्षित राख्न सहमत छु।',
                'I will use fictional details only and agree to storing demo records.',
              )}
            />
          )}
          <button disabled={busy} className="pill full">
            {register ? t('अगाडि बढ्नुहोस्', 'Continue') : t('लग इन', 'Log in')} <ArrowRight size={19} />
          </button>
        </form>
        {!register && <button className="pill outline full" style={{marginTop:14}} onClick={async()=>{if(await act('demo'))go('overview')}}>{t('नमुना खाताबाट लग इन गर्नुहोस्','Log in with demo account')}</button>}
        <button className="switch" onClick={() => go(register ? 'login' : 'register')}>
          {register
            ? t('खाता छ? लग इन', 'Already registered? Log in')
            : t('नयाँ खाता खोल्नुहोस्', 'Create a new account')}
        </button>
      </div>
    </div>
  );
}
