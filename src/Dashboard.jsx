import React, { useState, useEffect } from 'react';
import {
  House,
  UsersRound,
  Pill,
  ChartNoAxesCombined,
  PhoneCall,
  Phone,
  ScanLine,
  Settings as Gear,
  LogOut,
  Copy,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Printer,
  Send,
  Trash2,
  HeartHandshake,
  UserRoundCheck,
  Bell,
  Clock3,
  Check as Tick,
  History,
} from 'lucide-react';
import { useApp, Logo, Lang, Wave, Check, Field, Empty, Link, value } from './ui';
import { Medicines, Dose } from './Meds';
import { Transcript, duration } from './Call';
import { lines, nepal, localMs, shift, summary } from './shared';
const day = (x) => nepal(x).slice(0, 10);
export default function Dashboard() {
  const { me, parent, page, go, t, data, act, online } = useApp(),
    isP = me.role === 'parent',
    view = page === 'scan' ? 'meds' : page;
  const tabs = [
    ['overview', House, t('गृह', 'Home')],
    ['meds', Pill, t('औषधि', 'Medicines')],
    ['calls', History, t('कल', 'Calls')],
    ['report', ChartNoAxesCombined, t('रिपोर्ट', 'Reports')],
    ['family', UsersRound, t('परिवार', 'Family')],
    ['settings', Gear, t('सेटिङ', 'Settings')],
  ];
  const key = !parent && view !== 'settings' ? 'family' : tabs.some((x) => x[0] === view) ? view : 'overview';
  async function logout() {
    await act('logout');go('home');
  }
  return (
    <div className="dash shell">
      <header className="top">
        <Logo />
        <div className="row">
          <Lang />
          <button className="soft" onClick={logout}>
            <LogOut size={18} />
            {t('बाहिर', 'Log out')}
          </button>
        </div>
      </header>
      <div className="workspace">
        <aside className="rail">
          <div className="identity">
            <strong>{me.name}</strong>
            <small>{isP ? t('अभिभावक', 'Parent') : t('परिवार', 'Family')}</small>
          </div>
          {tabs.map(([id, Icon, title]) => (
            <button
              disabled={!parent && !['family', 'settings'].includes(id)}
              className={key === id ? 'selected' : ''}
              key={id}
              onClick={() => go(id)}
            >
              <Icon size={21} />
              {title}
              {id === 'family' && isP && data.links.some((l) => !l.approved) && <b>•</b>}
            </button>
          ))}
        </aside>
        <main>
          <small>{t('नमुना मात्र। रिफ्रेस गर्दा परिवर्तन हट्छन्।','Demo only. Reloading clears changes. No messages are sent.')}</small>
          {!online && (
            <div className="banner">
              {t('सम्पर्क टुट्यो। पुरानो विवरण देखाइएको छ।', 'Offline. Showing the last update.')}
            </div>
          )}
          {!isP && parent && (
            <div className="split identity">
              <strong>
                {t('अभिभावक', 'Parent')} · {parent.name}
              </strong>
              {data.links.filter((l) => l.approved).length > 1 && (
                <select
                  aria-label="Parent"
                  value={parent.id}
                  onChange={(e) => act('state', { patient: e.target.value })}
                >
                  {data.links
                    .filter((l) => l.approved)
                    .map((l) => (
                      <option value={l.id} key={l.id}>
                        {l.name}
                      </option>
                    ))}
                </select>
              )}
            </div>
          )}
          <div key={key} className="fade">
            {
              {
                overview: <Overview />,
                meds: <Medicines />,
                calls: <HistoryPage />,
                report: <Report />,
                family: <Family />,
                settings: <Settings />,
              }[key]
            }
          </div>
          <div className="foot">
            <small>{t('नमुना मात्र · सबै समय नेपालका हुन्', 'Fictional data only · Nepal time')}</small>{' '}
  
          </div>
        </main>
      </div>
    </div>
  );
}
function Stats({ from, to }) {
  const { data, t } = useApp();
  const s = summary(data.doses, from, to, data.serverTime);
  return (
    <div className="stats">
      {[
        [s.percent === null ? '—' : s.percent + '%', t('पुष्टि भएको दर', 'Confirmed rate')],
        [s.taken, t('लिएको', 'Taken')],
        [s.missed, t('छुटेको', 'Missed')],
        [s.unknown, t('अनिश्चित', 'Unconfirmed')],
      ].map(([n, title]) => (
        <div key={title}>
          <b>{n}</b>
          <small>{title}</small>
        </div>
      ))}
    </div>
  );
}
function Overview() {
  const { me, parent, data, t, start, go, active } = useApp(),
    isP = me.role === 'parent',
    today = day(data.serverTime);
  const latest = data.calls.find((c) => c.status === 'done');
  const next = data.doses.filter((d) => d.due > data.serverTime).at(-1);
  const daily = parent.info.daily;
  const alert = data.calls.find((c) => c.answer.urgent && day(c.due) === today);
  const upcoming = daily
    ? localMs(today, daily) + (localMs(today, daily) < data.serverTime ? 864e5 : 0)
    : Infinity;
  const at = Math.min(next?.due || Infinity, upcoming);
  const todays = data.doses.filter((d) => d.day === today).reverse();
  return (
    <section className="stack">
      <div className="split">
        <h2>
          {t('नमस्ते, ', 'Namaste, ')}
          {me.name.split(' ')[0]}!
        </h2>
        <small>{today} · NPT</small>
      </div>
      {alert && (
        <div className="banner">
          {t(
            'तत्काल सहयोग आवश्यक हुन सक्छ। ढिला नगरी आपत्कालीन सेवामा सम्पर्क गर्नुहोस्।',
            'Possible urgent concern. Seek emergency help now.',
          )}
        </div>
      )}
      <div className="welcome card">
        <div>
          <span className="tag">
            <Wave n={13} />
            {t('अर्को कल', 'Next call')}
          </span>
          <h3>{isFinite(at) ? nepal(at).replace('T', ' · ') : t('समय छान्नुहोस्', 'Set a call time')}</h3>
          {isP ? (
            <div className="row">
              <button className="pill" onClick={() => start()}>
                <Phone size={20} />
                {active ? t('कलमा फर्कनुहोस्', 'Resume call') : t('सारासँग कुरा गर्नुहोस्', 'Talk to Sara')}
              </button>
              <button className="soft" onClick={() => go('settings')}>
                <Clock3 size={18} />
                {t('समय', 'Schedule')}
              </button>
            </div>
          ) : (
            <Link to="calls">{t('पछिल्ला १४ दिन', 'Last 14 days')}</Link>
          )}
        </div>
      </div>
      <div className="split">
        <h3>{t('आजको औषधि', 'Today’s medicines')}</h3>
        <Link to="report">{t('पात्रो', 'Calendar')}</Link>
      </div>
      <Stats from={today} to={today} />
      {todays.length ? (
        <div className="cards">
          {todays.map((d) => (
            <Dose d={d} key={d.id} />
          ))}
        </div>
      ) : (
        <div className="split card">
          <p>{t('आजका लागि औषधि छैन।', 'No medicines scheduled today.')}</p>
          <button className="soft" onClick={() => go('scan')}>
            <ScanLine size={20} />
            {t('औषधि स्क्यान', 'Scan medicine')}
          </button>
        </div>
      )}
      <div className="split">
        <h3>{t('पछिल्लो कुराकानी', 'Latest check-in')}</h3>
        <Link to="calls">{t('सबै कल', 'Call history')}</Link>
      </div>
      {latest ? (
        <CallCard c={latest} />
      ) : (
        <Empty>{t('पहिलो कलपछि विवरण देखिनेछ।', 'Your first check-in will appear here.')}</Empty>
      )}
      <div className="split card">
        <p>
          {t('परिवार', 'Family')} · {data.links.filter((x) => x.approved).length} {t('सदस्य', 'connected')}
        </p>
        <Link to="family">
          {t('सन्देश', 'Messages')} ({data.notes.filter((x) => !x.seen && x.author !== me.id).length})
        </Link>
      </div>
    </section>
  );
}
function CallCard({ c }) {
  const { t, lang, me, act } = useApp();
  const status = {
    done: t('सम्पन्न', 'Completed'),
    active: t('चालु', 'Active'),
    later: t('पछि', 'Later'),
    ring: t('घण्टी', 'Ringing'),
    declined: t('अस्वीकार', 'Declined'),
    interrupted: t('सम्पर्क टुट्यो', 'Interrupted'),
    unanswered: t('उठेन', 'Unanswered'),
  };
  return (
    <article className="card history">
      <div className="split">
        <strong>{nepal(c.due).replace('T', ' · ')}</strong>
        <small>
          {status[c.status]} {c.duration != null && duration(c.duration)}
        </small>
      </div>
      {c.answer.urgent && <strong>{t('तत्काल ध्यान दिनुहोस्', 'Check immediately')}</strong>}
      {Object.entries(c.answer)
        .filter(([k]) => lines[k])
        .map(([k, a]) => (
          <div className="fact" key={k}>
            <small>
              {
                {
                  meal: t('खाना', 'Meals'),
                  med: t('औषधि', 'Medicine'),
                  mood: t('हालखबर', 'Wellbeing'),
                  follow: t('अघिल्लो समस्या', 'Follow-up'),
                  sleep: t('निद्रा', 'Sleep'),
                  note: t('सन्देश', 'Message'),
                }[k]
              }
            </small>
            <span>{a}</span>
          </div>
        ))}
      {c.transcript.length > 0 && (
        <details>
          <summary>{t('पूरा संवाद', 'Full transcript')}</summary>
          <Transcript log={c.transcript} />
        </details>
      )}
      {me.role === 'parent' && !!(Object.keys(c.answer).length || c.transcript.length) && (
        <button
          className="back erase"
          onClick={() => {
            if (confirm(t('विवरण मेटाउने?', 'Erase the transcript and summary?'))) act('erase', { id: c.id });
          }}
        >
          <Trash2 size={16} />
          {t('विवरण मेटाउनुहोस्', 'Erase details')}
        </button>
      )}
    </article>
  );
}
function HistoryPage() {
  const { me, data, t, start } = useApp();
  return (
    <section className="stack">
      <div className="split">
        <h2>{t('कल विवरण', 'Call history')}</h2>
        {me.role === 'parent' && (
          <button className="pill small" onClick={() => start()}>
            <PhoneCall size={18} />
            {t('कल', 'Call Sara')}
          </button>
        )}
      </div>
      {me.role === 'family' && (
        <p>
          {t('पछिल्ला १४ दिनका सारांश मात्र।', 'Summaries from the last 14 days. Transcripts stay private.')}
        </p>
      )}
      {data.calls.length ? (
        data.calls.map((c) => <CallCard key={c.id} c={c} />)
      ) : (
        <Empty>{t('कुनै कल छैन।', 'No calls yet.')}</Empty>
      )}
    </section>
  );
}
function Report() {
  const { data, parent, t } = useApp();
  const today = day(data.serverTime),
    [chosen, select] = useState(today),
    [period, choose] = useState('month');
  const first = chosen.slice(0, 8) + '01',
    next = shift(shift(first, 32).slice(0, 8) + '01', -1);
  const from = period === 'day' ? chosen : period === 'week' ? shift(chosen, -6) : first,
    to = period === 'month' ? next : chosen;
  const list = data.doses.filter((d) => d.day >= from && d.day <= to).reverse(),
    calls = data.calls.filter((c) => day(c.due) >= from && day(c.due) <= to);
  const marked = list.filter((x) => x.day === chosen),
    length = Number(next.slice(-2)),
    offset = new Date(first).getUTCDay();
  return (
    <section className="stack report">
      <div className="split">
        <h2>{t('स्वास्थ्य रिपोर्ट', 'Health report')}</h2>
        <button className="soft noPrint" onClick={() => window.print()}>
          <Printer size={20} />
          {t('पीडीएफ / प्रिन्ट', 'Print / PDF')}
        </button>
      </div>
      <div className="row noPrint">
        {[
          ['day', t('दिन', 'Day')],
          ['week', t('७ दिन', '7 days')],
          ['month', t('महिना', 'Month')],
        ].map(([p, title]) => (
          <button key={p} onClick={() => choose(p)} className={'soft ' + (p === period ? 'selected' : '')}>
            {title}
          </button>
        ))}
      </div>
      <strong>
        {parent.name} · {from} — {to}
      </strong>
      <Stats from={from} to={to} />
      <small>
        {t('समय भइसकेका मात्रा मात्र गणना गरिएका छन्।', 'Only doses already due count toward these figures.')}{' '}
        {t('कल', 'Calls')} · {calls.filter((c) => c.status === 'done').length} {t('सम्पन्न', 'completed')} ·{' '}
        {calls.filter((c) => c.status === 'unanswered').length} {t('उठेन', 'unanswered')}
      </small>
      <div className="card stack">
        <div className="split">
          <button
            className="icon noPrint"
            aria-label="Previous month"
            onClick={() => select(shift(first, -1))}
          >
            <ChevronLeft />
          </button>
          <h3>{chosen.slice(0, 7)}</h3>
          <button className="icon noPrint" aria-label="Next month" onClick={() => select(shift(next, 1))}>
            <ChevronRight />
          </button>
        </div>
        <div className="cal">
          {t('आइत सोम मंगल बुध बिही शुक्र शनि', 'Sun Mon Tue Wed Thu Fri Sat')
            .split(' ')
            .map((w) => (
              <small key={w}>{w}</small>
            ))}
          {Array.from({ length: offset }, (_, i) => (
            <span key={'pad' + i} />
          ))}
          {Array.from({ length }, (_, i) => {
            const date = shift(first, i),
              stats = summary(data.doses, date, date, data.serverTime),
              sym = stats.missed ? '!' : stats.unknown ? '?' : stats.taken ? '✓' : '';
            return (
              <button key={date} className={date === chosen ? 'selected' : ''} onClick={() => select(date)}>
                {i + 1}
                <sup>{sym}</sup>
              </button>
            );
          })}
        </div>
        <small>
          ✓ {t('लिएको', 'Taken')}　! {t('छुटेको', 'Missed')}　? {t('अनिश्चित', 'Unconfirmed')}
        </small>
      </div>
      <div className="noPrint stack">
        <h3>{chosen}</h3>
        {marked.length ? (
          marked.map((x) => <Dose d={x} key={x.id} />)
        ) : (
          <Empty>{t('यो दिन कुनै मात्रा छैन।', 'No doses on this day.')}</Empty>
        )}
      </div>
      <div className="onlyPrint">
        {list.map((d) => (
          <p key={d.id}>
            {d.day} · {d.at} · {data.meds.find((m) => m.id === d.med)?.name} ·{' '}
            {d.due > data.serverTime ? 'Upcoming' : d.status}
          </p>
        ))}
      </div>
      {calls.map((c) => (
        <CallCard key={c.id} c={c} />
      ))}
    </section>
  );
}
function Family() {
  const { me, parent, data, t, act, busy, say } = useApp(),
    isP = me.role === 'parent';
  return (
    <section className="stack">
      <h2>{t('मेरो परिवार', 'My family')}</h2>
      {isP ? (
        <div className="card stack">
          <strong>{t('परिवार जोड्ने कोड', 'Family connection code')}</strong>
          <div className="split">
            <h3 className="code">{me.code}</h3>
            <button
              className="soft"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(me.code);
                  say(t('कपी भयो', 'Copied'));
                } catch {
                  say(me.code);
                }
              }}
            >
              <Copy size={18} />
              {t('कपी', 'Copy')}
            </button>
            <button className="link" onClick={() => act('rotate')}>
              {t('नयाँ कोड', 'New code')}
            </button>
          </div>
          <p>
            {t(
              'विश्वासिलो सदस्यलाई मात्र कोड दिनुहोस्। स्वीकृतिपछि औषधि, फोटो, सारांश र पारिवारिक सन्देश देखिनेछन्।',
              'Give this code to a trusted person. Approval shares medicines, photos, summaries and the family message board.',
            )}
          </p>
        </div>
      ) : (
        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = e.currentTarget;
            if (await act('link', value(e))) f.reset();
          }}
        >
          <Field
            name="code"
            label={t('आमा वा बुबाको कोड', 'Parent’s connection code')}
            required
            maxLength={10}
          />
          <button disabled={busy} className="pill">
            {t('अनुरोध पठाउनुहोस्', 'Request access')}
          </button>
        </form>
      )}
      {data.links.map((l) => (
        <div className="card split" key={l.id}>
          <div>
            <strong>{l.name}</strong> {l.email}
            <p>{l.approved ? t('जोडिएको', 'Connected') : t('स्वीकृति बाँकी', 'Pending approval')}</p>
          </div>
          <div className="row">
            {isP && !l.approved && (
              <button className="pill small" onClick={() => act('approve', { id: l.id })}>
                {t('स्वीकार', 'Approve')}
              </button>
            )}
            <button
              className="soft"
              onClick={() => {
                if (confirm(t('सम्बन्ध हटाउने?', 'Remove this connection?'))) act('unlink', { id: l.id });
              }}
            >
              {t('हटाउने', 'Remove')}
            </button>
          </div>
        </div>
      ))}
      {parent && (
        <>
          <h3>{t('पारिवारिक सन्देश', 'Family messages')}</h3>
          <form
            className="compose"
            onSubmit={async (e) => {
              e.preventDefault();
              const f = e.currentTarget;
              if (await act('note', value(e))) f.reset();
            }}
          >
            <input
              placeholder={t('परिवारलाई लेख्नुहोस्…', 'Write to your family…')}
              name="body"
              required
              maxLength={500}
            />
            <button className="icon selected" aria-label="Send">
              <Send />
            </button>
          </form>
          {data.notes.map((n) => (
            <div className="card" key={n.id}>
              <small>
                {n.name} · {nepal(n.created).replace('T', ' ')}
              </small>
              <p>{n.body}</p>
              {n.seen ? (
                <small>✓ {t('हेरियो', 'Seen')}</small>
              ) : (
                n.author !== me.id && (
                  <button className="link" onClick={() => act('seen', { id: n.id })}>
                    {t('हेरेँ', 'Mark seen')}
                  </button>
                )
              )}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
function Settings() {
  const { t, me, parent, act, busy, go, data, say } = useApp(),
    [sub, notify] = useState(false);
  const profile = parent?.info || {};
  return (
    <section className="stack">
      <h2>{t('सेटिङ', 'Settings')}</h2>
      {me.role === 'parent' && (
        <>
          <form
            className="card"
            onSubmit={async (e) => {
              e.preventDefault();
              const b = value(e);
              if (await act('profile', { ...b, store: !!b.store })) {
                say(t('बचत भयो', 'Saved'));
                go('overview');
              }
            }}
          >
            <h3>{t('दैनिक फोन', 'Daily check-in')}</h3>
            <Field
              name="daily"
              label={t('कल समय · नेपाल (खाली राखे बन्द)', 'Nepal call time · clear to disable')}
              type="time"
              defaultValue={profile.daily}
            />
            <div className="pair">
              <Field
                name="start"
                label={t('शान्त समय सुरु', 'Quiet from')}
                type="time"
                defaultValue={profile.start}
              />
              <Field
                name="end"
                label={t('शान्त समय अन्त्य', 'Quiet until')}
                type="time"
                defaultValue={profile.end}
              />
            </div>
            <Check
              name="store"
              defaultChecked={profile.store}
              label={t(
                'कलपछि पूरा संवाद राख्ने विकल्प सुरुमा छान्नुहोस्।',
                'Preselect saving a private transcript after calls.',
              )}
            />
            <h3>{t('मेरो स्वास्थ्य', 'My health')}</h3>
            <small>
              {t(
                'काल्पनिक विवरण मात्र। यी विवरण परिवारमा जाँदैनन्।',
                'Fictional details only. These fields stay private.',
              )}
            </small>
            <Field
              name="age"
              type="number"
              label={t('उमेर', 'Age')}
              min={18}
              max={125}
              defaultValue={profile.age}
            />
            <Field label={t('स्वास्थ्य विवरण', 'Conditions and history')}>
              <textarea name="health" defaultValue={profile.health} maxLength={600} />
            </Field>
            <Field name="allergies" label={t('एलर्जी', 'Allergies')} defaultValue={profile.allergies} />
            <button className="pill" disabled={busy}>
              {t('बचत गर्नुहोस्', 'Save settings')}
              <ArrowRight size={18} />
            </button>
          </form>
        </>
      )}
      <div className="card stack">
        <strong>{me.email}</strong>
        <button
          className="link"
          onClick={async () => {
            if (confirm(t('नमुना हटाउनुहोस्?', 'Clear this demo?')) && await act('delete')) go('home');
          }}
        >
          <Trash2 size={17} />
          {t('खाता मेटाउनुहोस्', 'Reset demo')}
        </button>
      </div>
    </section>
  );
}
