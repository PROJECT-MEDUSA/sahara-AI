import React, { useEffect, useRef, useContext, createContext } from 'react';
import { X, Globe2, ArrowUpRight } from 'lucide-react';
export const Context = createContext(null);
export const useApp = () => useContext(Context);
export const paths = {
  home: '',
  login: 'login',
  register: 'register',
  overview: 'overview',
  meds: 'meds',
  scan: 'scan',
  report: 'report',
  family: 'family',
  calls: 'calls',
  settings: 'settings',
};
export function Logo() {
  let { me, go } = useApp();
  return (
    <button className="logo" onClick={() => go(me ? 'overview' : 'home')}>
      <img src="/cane.svg" alt="" />
      सारा <span>AI</span>
    </button>
  );
}
export function Lang() {
  const { lang, setLang, t } = useApp();
  return (
    <button className="language" onClick={() => setLang(1 - lang)}>
      <Globe2 size={18} />
      {t('English', 'नेपाली')}
    </button>
  );
}
export function Wave({ on = true, n = 19 }) {
  return (
    <i aria-hidden className={'wave ' + (on ? 'moving' : '')}>
      {Array.from({ length: n }, (_, i) => (
        <b
          key={i}
          style={{
            height: (on ? 16 + Math.abs(Math.sin(i * 7.6) * Math.cos(i * 0.24 + 1)) * 82 : 14) + '%',
            animationDelay: -0.13 * i + 's',
          }}
        />
      ))}
    </i>
  );
}
export function Dialog({ children, close, wide = false, label = 'Sara AI', className = '' }) {
  const root = useRef(null),
    { t } = useApp();
  useEffect(() => {
    const node = root.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      aria-label={label}
      className={(wide ? 'wide ' : '') + className}
      ref={root}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === root.current) close?.();
      }}
    >
      <div className="inner">
        {close && (
          <button autoFocus className="icon close" aria-label={t('बन्द', 'Close')} onClick={close}>
            <X />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
}
export function Field({ label, children, ...props }) {
  return (
    <label className="field">
      {label}
      {children || <input {...props} />}
    </label>
  );
}
export const value = (e) => Object.fromEntries(new FormData(e.currentTarget));
export function Check({ label, ...props }) {
  return (
    <label className="check">
      <input type="checkbox" {...props} />
      <span>{label}</span>
    </label>
  );
}
export function Empty({ children }) {
  return <p className="empty">{children}</p>;
}
export function Link({ to, children }) {
  const { go } = useApp();
  return (
    <button className="link" onClick={() => go(to)}>
      {children}
      <ArrowUpRight size={18} />
    </button>
  );
}
