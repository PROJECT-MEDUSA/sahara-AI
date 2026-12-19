import { colourHint } from './colour';
import { Voice } from './voice';
import React, { useState, useRef, useEffect } from 'react';
import {
  Pill,
  Plus,
  X,
  Camera,
  ScanLine,
  ImagePlus,
  Check as Done,
  Pencil,
  Volume2,
  Archive,
  Mic,
} from 'lucide-react';
import { Dialog, Field, Check, Empty, useApp, value } from './ui';
import { nepal } from './shared';
export function Photo({ med }) {
  const [big, show] = useState(false);
  return med.photo ? (
    <>
      <button onClick={() => show(true)}>
        <img className="photo" alt={med.name} src={med.photo} />
      </button>
      {big && (
        <Dialog close={() => show(false)}>
          <img className="preview" alt={med.name} src={med.photo} />
        </Dialog>
      )}
    </>
  ) : (
    <div className="symbol">
      <Pill />
    </div>
  );
}
export function Dose({ d }) {
  const { t, data, me, act, busy, lang, say } = useApp(),
    med = data.meds.find((m) => m.id === d.med);
  const due = d.due <= data.serverTime;
  const status = [
    ['taken', t('लिएँ', 'Taken')],
    ['missed', t('छुट्यो', 'Missed')],
    ['unknown', t('अनिश्चित', 'Unconfirmed')],
  ];
  return (
    <div className="record">
      <div className="row">
        <Photo med={med} />
        <div>
          <small>
            {d.day} · {d.at}
          </small>
          <h3>
            {med.name} {med.strength}
          </h3>
        </div>
      </div>
      <p>
        {med.pack} · {med.dose}
      </p>
      {me.role === 'parent' && due ? (
        <div className="row dose-actions">
          {status.map(([s, txt]) => (
            <button
              disabled={busy}
              key={s}
              className={'soft ' + (d.status === s ? 'selected' : '')}
              onClick={() => act('dose', { id: d.id, status: s })}
            >
              {d.status === s && <Done size={16} />}
              {txt}
            </button>
          ))}
        </div>
      ) : (
        <strong>{due ? status.find(([s]) => s === d.status)[1] : t('आगामी', 'Upcoming')}</strong>
      )}
      {d.changed && (
        <small>
          {' '}
          · {nepal(d.changed).replace('T', ' ')} · {d.source === 'call' ? t('कल', 'Call') : t('आफैँ', 'Manual')}
        </small>
      )}
    </div>
  );
}
export function Medicines() {
  const { t, data, me, go, act, say, lang } = useApp(),
    [edit, set] = useState(null),
    isP = me.role === 'parent';
  const player = useRef();
  useEffect(() => () => player.current?.stop(), []);
  function read(m) {
    player.current?.stop();
    player.current = new Voice(
      { talking: () => {}, warn: () => say(t('आवाज उपलब्ध छैन।', 'Audio unavailable.')) },
      lang,
    );
    player.current.prompt('read', [m.name, m.pack, m.dose, ...m.times].filter(Boolean).join('. '));
  }
  return (
    <section className="stack">
      <div className="split">
        <h2>{t('औषधि', 'Medicines')}</h2>
        {
          <div className="row">
            <button className="pill small" onClick={() => set({})}>
              <Plus size={19} />
              {isP ? t('थप्नुहोस्', 'Add medicine') : t('प्रस्ताव गर्नुहोस्', 'Suggest medicine')}
            </button>
            <button className="soft" onClick={() => go('scan')}>
              <ScanLine size={19} />
              {t('स्क्यान', 'Scan')}
            </button>
          </div>
        }
      </div>
      {!data.meds.some((m) => m.active) && (
        <Empty>{t('अहिलेसम्म औषधि थपिएको छैन।', 'No active medicines.')}</Empty>
      )}
      <div className="cards">
        {data.meds
          .filter((m) => m.active || m.proposed)
          .map((m) => (
            <div className="card stack" key={m.id}>
              <div className="row">
                <Photo med={m} />
                <h3>
                  {m.name} {m.strength}
                </h3>
              </div>
              {m.proposed && (
                <strong>
                  {t('स्वीकृति बाँकी', 'Awaiting review')} · {m.author}
                </strong>
              )}
              <p>
                {m.pack} {m.purpose}
              </p>
              <p>{m.dose}</p>
              <strong>{m.times.join(' · ')}</strong>
              <small>
                {m.start} {m.end ? ' — ' + m.end : ''}
              </small>
              <div className="row">
                <button className="icon" aria-label={t('सुन्नुहोस्', 'Read aloud')} onClick={() => read(m)}>
                  <Volume2 />
                </button>
                {isP && (
                  <>
                    <button className="soft" onClick={() => set(m)}>
                      <Pencil size={17} />
                      {m.proposed ? t('जाँच्नुहोस्', 'Review') : t('सच्याउनुहोस्', 'Edit')}
                    </button>
                    <button
                      className="soft"
                      onClick={() => {
                        if (confirm(t('आगामी सम्झना हटाउने?', 'Archive and remove future reminders?')))
                          act('archive', { id: m.id, proposal: !!m.proposed });
                      }}
                    >
                      <Archive size={17} />
                      {t('हटाउनुहोस्', 'Archive')}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
      </div>
      {(edit || location.hash === '#scan') && (
        <Editor
          med={edit || {}}
          close={() => {
            set(null);
            go('meds');
          }}
        />
      )}
    </section>
  );
}
async function prepare(file, english) {
  if (!file || file.size > 12 * 1024 * 1024 || !/^image\/(png|jpe?g|webp)$/.test(file.type)) throw Error();
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1440 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = image.width * scale;
  canvas.height = image.height * scale;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return { uri: canvas.toDataURL('image/jpeg', 0.88), colour: colourHint(canvas, english) };
}
function Editor({ med, close }) {
  const { t, lang, act, data, busy, me } = useApp();
  const family = me.role === 'family';
  const [image, load] = useState(''),

    [err, notice] = useState(''),
    [scan, result] = useState(null),
    [name, label] = useState(med.name || ''),
    [strength, amount] = useState(med.strength || ''),
    [times, set] = useState(med.times || ['']),
    [waiting, wait] = useState(false),
    [verified, verify] = useState(false);
  const cam = useRef(),
    file = useRef();
  async function read(f) {
    notice('');
    result(null);
    verify(false);
    wait(true);
    try {
      const { uri, colour } = await prepare(f, lang);
      load(uri);
      result({text:t('विवरण आफैँ भर्नुहोस्।','Enter the label details manually.'),method:t('फोटो','Photo'),colour});
    } catch {
      notice(
        t(
          'फोटो पढ्न सकिएन। स्पष्ट फोटो वा आफैँ विवरण राख्नुहोस्।',
          'Couldn’t read it. Try a clear JPG, PNG or WebP under 12 MB or type the label.',
        ),
      );
    } finally {
      wait(false);
    }
  }
  async function save(e) {
    e.preventDefault();
    const d = await act(family ? 'propose' : 'med', {
      ...value(e),
      id: med.id,
      proposal: !!med.proposed,
      verified,
      times,
      name,
      strength,
      image,
    });
    if (d) close();
    else notice(t('नाम, मिति र समय जाँच्नुहोस्।', 'Check the name, dates and schedule.'));
  }
  function dictate() {
    try {
      const r = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
      r.lang = lang ? 'en-US' : 'ne-NP';
      r.onresult = (e) => {
        verify(false);
        label(e.results[0][0].transcript);
      };
      r.onerror = () => notice(t('आफैँ लेख्नुहोस्।', 'Please type the name.'));
      r.start();
    } catch {
      notice(t('आफैँ लेख्नुहोस्।', 'Please type the name.'));
    }
  }
  return (
    <Dialog wide close={close}>
      <h2>{t('औषधिको विवरण', 'Medicine details')}</h2>
      <form
        onSubmit={save}
        onChange={(e) => {
          if (e.target.name !== 'verified') verify(false);
        }}
      >
        <small>
          {t(
            'नमुना प्याकेट वा प्रेस्क्रिप्सनको स्पष्ट फोटो मात्र। फोटो हेरेर विवरण आफैँ भर्नुहोस्।',
            'Use a fictional label or prescription only. Image preview only. Enter details manually.',
          )}
        </small>

        {[cam, file].map((ref, i) => (
          <input
            key={i}
            hidden
            type="file"
            ref={ref}
            accept="image/jpeg,image/png,image/webp"
            capture={i ? undefined : 'environment'}
            onChange={(e) => {
              let f = e.target.files[0];
              if (f) read(f);
              e.target.value = '';
            }}
          />
        ))}
        <div className="row">
          <button className="soft" type="button" disabled={waiting} onClick={() => cam.current.click()}>
            <Camera />
            {t('फोटो खिच्नुहोस्', 'Camera')}
          </button>
          <button type="button" className="soft" disabled={waiting} onClick={() => file.current.click()}>
            <ImagePlus />
            {t('फोटो छान्नुहोस्', 'Upload')}
          </button>
          <button
            type="button"
            className="link"
            disabled={waiting}
            onClick={async () => read(await (await fetch('/sample.png')).blob())}
          >
            {t('नमुना जाँच्नुहोस्', 'Try sample label')}
          </button>
        </div>
        {(image || med.photo) && <img alt="Label" src={image || med.photo} className="preview" />}
        {waiting && <p>{t('लेबल पढ्दै…', 'Reading the label…')}</p>}
        {scan && (
          <div className="extract">
            <strong>
              {scan.method} · {t('जाँच गर्न बाँकी', 'Needs review')}
            </strong>
            <p>{scan.text}</p>
            {scan.unclear}
            {scan.colour && (
              <small>
                {t('फोटोमा देखिएको रङ', 'Possible image colour')} · {scan.colour}.{' '}
                {t('प्याकेटको रङ र आकार आफैँ जाँच्नुहोस्।', 'Check the actual packet colour and size.')}
              </small>
            )}
          </div>
        )}
        <small>
          {t(
            'खुला चक्की पहिचान हुँदैन। छापिएको शक्ति र खाने मात्रा फरक हुन्। फार्मासिस्टसँग जाँच्नुहोस्।',
            'Never identify loose pills by appearance. Printed strength is separate from dose. Check with a pharmacist.',
          )}
        </small>
        <div className="pair">
          <Field label={t('नाम', 'Name')}>
            <div className="voiceInput">
              <input value={name} onChange={(e) => label(e.target.value)} required maxLength={90} />
              <button className="icon" type="button" aria-label="Dictate" onClick={dictate}>
                <Mic />
              </button>
            </div>
          </Field>
          <Field
            label={t('छापिएको शक्ति', 'Printed strength')}
            value={strength}
            onChange={(e) => amount(e.target.value)}
            maxLength={70}
          />
        </div>
        <Field
          name="pack"
          maxLength={90}
          defaultValue={med.pack}
          label={t('प्याकेटको रङ, आकार र प्रकार', 'Packet colour, size and type')}
          placeholder={t('जस्तै, रातो सानो बट्टा', 'For example, a small red box')}
        />
        <Field
          name="purpose"
          maxLength={80}
          defaultValue={med.purpose}
          label={t('चिकित्सकले बताएको प्रयोजन', 'Purpose given by your clinician')}
        />
        <Field
          required
          maxLength={200}
          label={t('चिकित्सकले तोकेको मात्रा र निर्देशन', 'Prescribed dose and instructions')}
          defaultValue={med.dose}
          name="dose"
        />
        <div className="pair">
          <Field
            type="date"
            required
            name="start"
            label={t('सुरु मिति', 'Start date')}
            defaultValue={med.start || nepal(data.serverTime).slice(0, 10)}
          />
          <Field
            type="date"
            name="end"
            label={t('अन्तिम मिति (वैकल्पिक)', 'End date (optional)')}
            defaultValue={med.end}
          />
        </div>
        <strong>{t('दैनिक समय · नेपाल', 'Daily times · Nepal')}</strong>
        <div className="row">
          {times.map((at, i) => (
            <div key={i} className="time">
              <input
                type="time"
                aria-label="Time"
                required
                value={at}
                onChange={(e) => set(times.map((v, j) => (j === i ? e.target.value : v)))}
              />
              {times.length > 1 && (
                <button
                  type="button"
                  aria-label="Remove"
                  onClick={() => {
                    verify(false);
                    set(times.filter((_, j) => i !== j));
                  }}
                >
                  <X size={18} />
                </button>
              )}
            </div>
          ))}
          {times.length < 8 && (
            <button
              type="button"
              className="soft"
              onClick={() => {
                verify(false);
                set([...times, '']);
              }}
            >
              <Plus size={17} />
              {t('समय', 'Time')}
            </button>
          )}
        </div>
        <Check
          required
          name="verified"
          checked={verified}
          onChange={(e) => verify(e.target.checked)}
          label={t(
            'मैले नाम, मात्रा र समय प्रेस्क्रिप्सनसँग जाँचेँ।',
            'I checked the name, dose and times against the prescription.',
          )}
        />
        {err && <p role="alert">{err}</p>}
        <button className="pill" disabled={busy || waiting}>
          {family ? t('स्वीकृतिका लागि पठाउनुहोस्', 'Send for approval') : t('समय बचत गर्नुहोस्', 'Save schedule')}
        </button>
      </form>
    </Dialog>
  );
}
