import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  AudioLines,
  Send,
  Check as Tick,
  Volume2,
  Clock3,
  ArrowRight,
} from 'lucide-react';
import { useApp, Dialog, Check, Wave } from './ui';
import { Voice, ring, unlock } from './voice';
import { lines, emergency } from './shared';
export { unlock };
export function duration(s) {
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}
export function Transcript({ log }) {
  const { t } = useApp(),
    end = useRef();
  useEffect(() => {
    if (end.current) end.current.scrollTop = end.current.scrollHeight;
  }, [log]);
  return (
    <div className="log" ref={end}>
      {log.map((l, i) => (
        <div key={i}>
          <b>{l.by === 'sara' ? 'सारा AI' : t('अभिभावक', 'Parent')}</b>
          <span>{l.text}</span>
        </div>
      ))}
    </div>
  );
}
export default function Call({ sample, ring: incoming, id, close }) {
  const { t, lang, act, data, parent, busy, active, go } = useApp();
  const invite = useRef(data.calls?.find((c) => c.id === id) || active).current;
  const [phase, set] = useState(incoming ? 'ring' : 'ready'),
    [mic, enable] = useState(true),
    [keep, store] = useState(parent?.info.store === true),
    [live, choose] = useState(false);
  const [camera, see] = useState(false),
    [muted, mute] = useState(false),
    [listening, listen] = useState(false),
    [talking, speak] = useState(false),
    [elapsed, time] = useState(0),
    [sound, soundOn] = useState(true);
  const [index, jump] = useState(0),
    [log, replace] = useState([]),
    [answers, note] = useState({}),
    [input, type] = useState(''),
    [interim, part] = useState(''),
    [error, warn] = useState(''),
    [online, connect] = useState(false),
    [summary, describe] = useState('');
  const callId = useRef(invite?.id),
    video = useRef(),
    media = useRef(),
    voice = useRef(),
    reply = useRef(),
    alive = useRef(true),
    ref = useRef(),
    rung = useRef();
  const prev = data.calls?.find((x) => x.status === 'done' && (x.answer.mood || x.answer.note));
  const due = (data.doses || []).filter((d) => d.due === invite?.original);
  const steps = useRef([
    ...(due.length ? ['due', 'food'] : ['meal', 'med']),
    ...(prev ? ['follow'] : []),
    'mood',
    'sleep',
    'note',
    'bye',
  ]).current;
  const key = steps[index];
  const cue = due
    .map((d) => data.meds.find((m) => m.id === d.med))
    .filter(Boolean)
    .map((m) => [m.name, m.strength, m.pack].filter(Boolean).join(', '))
    .join('। ');
  const question =
    key === 'due' && cue
      ? t(
          'नमस्ते, म सारा। ' + cue + '। लेबल जाँच्नुहोस् है। तोकिएको समयमा औषधि लिनुभयो?',
          'Hello, I’m Sara. ' + cue + '. Please check the label. Did you take your scheduled medicine?',
        )
      : lines[key][lang];
  const labels = {
    mic: t('माइक खुलेन। लेख्नुहोस् वा बटन थिच्नुहोस्।', 'Mic unavailable. Type or tap to reply.'),
    camera: t('क्यामेरा खुलेन।', 'Camera unavailable.'),
    sound: t('आवाज चलेन। फेरि थिच्नुहोस्।', 'Audio unavailable. Tap replay.'),
    recognition: t(
      'बोली बुझ्न सकिएन। लेख्नुहोस् वा बटन थिच्नुहोस्।',
      'Speech recognition unavailable. Type or tap a reply.',
    ),
    live: t('लाइभ सेवा रोकियो। साधारण कलमा फर्कनुहोस्।', 'Live connection ended. Switch to guided mode.'),
    save: t('बचत भएन। फेरि प्रयास गर्नुहोस्।', 'Not saved. Please retry.'),
  };
  const options =
    key === 'mood'
      ? [t('राम्रो', 'Good'), t('ठीकै', 'Okay'), t('सन्चो छैन', 'Unwell')]
      : key === 'follow'
        ? [t('सुधार छ', 'Better'), t('उस्तै छ', 'The same'), t('बढेको छ', 'Worse')]
        : key === 'note'
          ? [t('अरू केही छैन', 'Nothing else')]
          : ['med', 'due'].includes(key)
            ? [t('लिएँ', 'Yes'), t('लिएको छैन', 'No'), t('थाहा छैन', 'Unsure')]
            : key === 'sleep'
              ? [t('हो', 'Yes'), t('होइन', 'No')]
              : [t('खाएँ', 'Yes'), t('खाएको छैन', 'Not yet')];
  function add(by, text, merge = false) {
    replace((old) =>
      merge && old.at(-1)?.by === by
        ? [...old.slice(0, -1), { by, text: old.at(-1).text + text }]
        : [...old, { by, text }],
    );
  }
  reply.current = (text) => {
    text = text.trim().slice(0, 450);
    if (!text || phase !== 'talk' || key === 'bye') return;
    const v = voice.current;
    if (v) {
      v.words = '';
      v.pending = false;
      v.interrupt();
    }
    type('');
    part('');
    if (live) {
      if (v.ws?.readyState === 1) v.ws.send(JSON.stringify({ text }));
      return;
    }
    const item = key === 'food' ? 'meal' : key === 'due' ? 'med' : key;
    add('user', text);
    note((a) => ({ ...a, [item]: text }));
    if (emergency.test(text)) {
      v?.prompt('urgent', lines.urgent[lang]);
      set('urgent');
      return;
    }
    jump((i) => Math.min(i + 1, steps.length - 1));
  };
  function begin(useLive) {
    const v = new Voice(
      {
        mic: listen,
        talking: speak,
        warn,
        interim: part,
        reply: (txt) => reply.current(txt),
        ready: () => connect(true),
        transcript: (x) => {
          add(x.by, x.text, true);
          if (x.by === 'user' && emergency.test(x.text)) {
            v.stop();
            set('urgent');
          }
        },
      },
      lang,
    );
    voice.current = v;
    if (mic) v.begin(useLive);
  }
  function stopCam() {
    media.current?.getTracks().forEach((x) => x.stop());
    media.current = null;
    see(false);
  }
  useEffect(() => {
    return () => {
      alive.current = false;
      voice.current?.stop();
      media.current?.getTracks().forEach((x) => x.stop());
    };
  }, []);
  useEffect(() => {
    if (phase !== 'ring') return;
    const cancel = sound ? ring() : () => {};
    rung.current = cancel;
    const timer = setTimeout(close, 90000);
    return () => {
      cancel();
      clearTimeout(timer);
    };
  }, [phase, sound]);
  useEffect(() => {
    if (phase !== 'talk') return;
    const start = Date.now(),
      timer = setInterval(() => time(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'talk' || live) return;
    add('sara', question);
    voice.current?.prompt(key, question);
  }, [index, phase, live]);
  async function answer() {
    unlock();
    rung.current?.();
    if (!sample && !active) {
      const res = await act('start', { id });
      if (!res) {
        warn('save');
        return;
      }
      callId.current = res.calls.find((c) => c.status === 'active')?.id;
    }
    if (!alive.current) return;
    begin(live);
    set('talk');
  }
  async function decline(later = false) {
    if (id && !(await act(later ? 'later' : 'decline', { id }))) {
      warn('save');
      return;
    }
    close();
  }
  async function cam() {
    if (camera) {
      stopCam();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      if (!alive.current || !video.current) {
        stream.getTracks().forEach((x) => x.stop());
        return;
      }
      media.current = stream;
      video.current.srcObject = stream;
      see(true);
    } catch {
      warn('camera');
    }
  }
  function review() {
    voice.current?.stop();
    stopCam();
    warn('');
    if (live) describe('');
    set('review');
  }
  async function save() {
    if (
      !sample &&
      !(await act('complete', {
        id: callId.current,
        keep,
        answer: live ? { note: summary } : answers,
        transcript: log,
      }))
    ) {
      warn('save');
      return;
    }
    set('done');
  }
  let ringing = phase === 'ring',
    ready = phase === 'ready' || ringing;
  const doses = due.map((d) => {
    const med = data.meds.find((m) => m.id === d.med);
    return (
      <div className="dosebox" key={d.id}>
        <div className="row">
          {med.photo && <img width="70" src={med.photo} alt="" />}
          <strong>
            {d.at} · {med.name} {med.strength}
          </strong>
        </div>
        <p>
          {med.pack} · {med.dose}
        </p>
        {(live || key === 'due') && phase === 'talk' && (
          <div className="row">
            {[
              ['taken', t('लिएँ', 'Taken')],
              ['missed', t('छुट्यो', 'Missed')],
              ['unknown', t('अनिश्चित', 'Unsure')],
            ].map(([status, label]) => (
              <button
                className={'soft ' + (status === d.status ? 'selected' : '')}
                disabled={busy}
                key={status}
                onClick={async () => {
                  const saved = await act('dose', { id: d.id, status, call: callId.current });
                  if (!saved) warn('save');
                  else if (key === 'due' && due.length === 1 && !live) reply.current(label);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  });
  return (
    <Dialog className="call" label="Sara AI" close={phase === 'ready' || phase === 'done' ? close : null}>
      {ready && (
        <>
          <small>
            {sample
              ? t('नमुना कल · बचत हुँदैन', 'Sample call · Nothing saved')
              : t('सारा AI · इन्टरनेट कल', 'Sara AI · Internet call')}
          </small>
          <div className={'round ' + (ringing && sound ? 'ringing' : '')}>
            <img src="/cane.svg" alt="" />
          </div>
          <h2>{ringing ? t('साराको कल आउँदैछ', 'Sara is calling') : t('सारासँग कुरा गर्नुहोस्', 'Talk to Sara')}</h2>
          {doses.length ? (
            doses
          ) : (
            <p>{t('खाना, औषधि र आजको हालखबर', 'A check-in about meals, medicine and wellbeing')}</p>
          )}
          <div className="stack prefs">
            <Check
              label={t('माइक प्रयोग गर्नुहोस्', 'Use microphone')}
              checked={mic}
              onChange={(e) => {
                enable(e.target.checked);
                if (!e.target.checked) choose(false);
              }}
            />
            {data.live && !sample && mic && (
              <Check
                label={t('जेमिनी लाइभमा आवाज पठाउनुहोस्', 'Send audio to Gemini Live')}
                checked={live}
                onChange={(e) => choose(e.target.checked)}
              />
            )}
            <small>
              {live
                ? t('काल्पनिक विवरण मात्र।', 'Use fictional details only.')
                : t(
                    'निर्देशित कल। बोली पहिचानका लागि ब्राउजरको सेवा प्रयोग हुन सक्छ।',
                    'Guided call. Speech recognition may use your browser’s service.',
                  )}
            </small>
          </div>
          <div className="controls">
            {ringing && (
              <button disabled={busy} onClick={() => decline()}>
                <i>
                  <PhoneOff />
                </i>
                {t('अस्वीकार', 'Decline')}
              </button>
            )}
            <button className="accept" onClick={answer} disabled={busy}>
              <i>
                <Phone />
              </i>
              {ringing ? t('उठाउनुहोस्', 'Answer') : t('सुरु गर्नुहोस्', 'Start call')}
            </button>
          </div>
          {ringing && (
            <div className="endrow">
              <button onClick={() => soundOn(!sound)}>
                {sound ? t('घण्टी बन्द', 'Silence') : t('घण्टी बजाउनुहोस्', 'Ring')}
              </button>
              {id && !invite?.attempt && (
                <button onClick={() => decline(true)}>
                  <Clock3 size={15} />
                  {t('१० मिनेटपछि', 'In 10 min')}
                </button>
              )}
            </div>
          )}
        </>
      )}
      {phase === 'talk' && (
        <>
          <div className="split">
            <strong>सारा AI</strong>
            <small>
              {live ? 'Gemini Live' : t('निर्देशित', 'Guided')} · {duration(elapsed)}
            </small>
          </div>
          <div className="studio">
            <video muted autoPlay playsInline ref={video} className={camera ? 'show' : ''} />
            <div>
              <Wave on={talking || !!interim} n={23} />
              <small>
                {talking
                  ? t('सारा बोल्दैछ', 'Sara is speaking')
                  : live && !online
                    ? t('जोडिँदैछ…', 'Connecting…')
                    : listening && !muted
                      ? t('सुन्दैछु…', 'Listening…')
                      : t('माइक बन्द', 'Mic off')}
              </small>
            </div>
          </div>
          {(live || key === 'due') && doses}
          {live ? (
            <Transcript log={log} />
          ) : (
            <div key={key} className="fade">
              {key === 'follow' && <small>{prev.answer.note || prev.answer.mood}</small>}
              <h3>
                {question}{' '}
                <button
                  className="replay"
                  aria-label={t('फेरि सुन्नुहोस्', 'Replay')}
                  onClick={() => voice.current.prompt(key, question)}
                >
                  <Volume2 size={19} />
                </button>
              </h3>
              {interim && <p>{interim}</p>}
              {key === 'due' ? (
                <div className="chips">
                  <small>
                    {t('मात्रा पुष्टि गर्न माथिको बटन थिच्नुहोस्।', 'Tap a status above to record a dose.')}
                  </small>
                  <button className="soft" onClick={() => reply.current(t('अर्को प्रश्न', 'Next question'))}>
                    {t('अर्को प्रश्न', 'Next question')}
                  </button>
                </div>
              ) : (
                key !== 'bye' && (
                  <div className="chips">
                    {options.map((txt) => (
                      <button className="soft" key={txt} onClick={() => reply.current(txt)}>
                        {txt}
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>
          )}
          {key !== 'bye' ? (
            <form
              ref={ref}
              className="compose"
              onSubmit={(e) => {
                e.preventDefault();
                reply.current(input);
              }}
            >
              <input
                aria-label="Reply"
                placeholder={t('यहाँ लेख्नुहोस्…', 'Type a reply…')}
                maxLength={450}
                value={input}
                onChange={(e) => {
                  type(e.target.value);
                  voice.current.interrupt();
                }}
              />
              <button aria-label="Send" className="icon selected">
                <Send size={18} />
              </button>
            </form>
          ) : (
            <button className="pill full" onClick={review}>
              {t('सारांश हेर्नुहोस्', 'Review check-in')}
              <ArrowRight size={20} />
            </button>
          )}
          <div className="controls small">
            <button
              onClick={() => {
                if (!listening) {
                  voice.current.begin(live);
                  warn('');
                } else {
                  voice.current.mute(!muted);
                  mute(!muted);
                }
              }}
            >
              <i>{muted || !listening ? <MicOff /> : <Mic />}</i>
              {muted || !listening ? t('माइक खोल्नुहोस्', 'Unmute') : t('माइक बन्द', 'Mute')}
            </button>
            <button className="accept" onClick={review}>
              <i>
                <PhoneOff />
              </i>
              {t('अन्त्य', 'End call')}
            </button>
            <button onClick={cam}>
              <i>{camera ? <Video /> : <VideoOff />}</i>
              {t('क्यामेरा', 'Camera')}
            </button>
          </div>
          {camera && <small>{t('क्यामेरा तपाईंलाई मात्र देखिन्छ।', 'Camera preview is private to you.')}</small>}
          {live && error === 'live' && (
            <button
              className="soft"
              onClick={() => {
                voice.current.stop();
                warn('');
                begin(false);
                choose(false);
              }}
            >
              {t('निर्देशित कल', 'Guided mode')}
            </button>
          )}
        </>
      )}
      {phase === 'urgent' && (
        <div className="stack">
          <h2>{lines.urgent[lang]}</h2>
          <a className="link" href="tel:102">
            {t('नेपाल एम्बुलेन्स १०२', 'Nepal ambulance 102')}
          </a>
          <button className="pill" onClick={review}>
            {t('कल अन्त्य', 'End call')}
          </button>
        </div>
      )}
      {phase === 'review' && (
        <div className="stack review">
          <h2>{t('कुराकानीको विवरण', 'Review check-in')}</h2>
          <Transcript log={log} />
          {live ? (
            <label>
              {t('परिवारका लागि सारांश सच्याउनुहोस्', 'Edit the summary for family')}
              <textarea value={summary} onChange={(e) => describe(e.target.value)} maxLength={450} />
            </label>
          ) : (
            Object.entries(answers).map(([k, v]) => (
              <label key={k}>
                {lines[k][lang]}
                <input value={v} onChange={(e) => note({ ...answers, [k]: e.target.value })} />
              </label>
            ))
          )}
          {sample ? (
            <small>{t('नमुना कलको रेकर्ड सुरक्षित हुँदैन।', 'This sample won’t be saved.')}</small>
          ) : (
            <>
              <small>
                {t(
                  'स्वीकृत परिवारले छानिएका छोटा जवाफ र सन्देश देख्छन्। औषधि छुट्टै पुष्टि गर्नुहोस्।',
                  'Family sees standard answers and your message. Other free text stays private. Confirm doses separately.',
                )}
              </small>
              <Check
                checked={keep}
                onChange={(e) => store(e.target.checked)}
                label={t('पूरा संवाद पनि राख्नुहोस्', 'Also save the full transcript')}
              />
            </>
          )}
          <button className="pill full" disabled={busy} onClick={save}>
            {sample ? t('समाप्त', 'Finish') : t('सारांश बचत गर्नुहोस्', 'Save check-in')}
            <Tick size={19} />
          </button>
          {!sample && (
            <button
              disabled={busy}
              onClick={async () => {
                if (await act('complete', { id: callId.current })) close();
                else warn('save');
              }}
            >
              {t('विवरण नराखी बन्द गर्नुहोस्', 'Close without saving conversation')}
            </button>
          )}
        </div>
      )}
      {phase === 'done' && (
        <>
          <div className="round">
            <Tick size={47} />
          </div>
          <h2>{sample ? t('नमुना कल सकियो', 'Sample call complete') : t('सुरक्षित भयो', 'Check-in saved')}</h2>
          <button
            className="pill"
            onClick={() => {
              close();
              go(sample ? 'register' : 'calls');
            }}
          >
            {sample ? t('खाता खोल्नुहोस्', 'Create an account') : t('कल विवरण हेर्नुहोस्', 'View call history')}
            <ArrowRight size={18} />
          </button>
        </>
      )}
      {error && (
        <p className="error" role="alert">
          {labels[error]}
        </p>
      )}
    </Dialog>
  );
}
