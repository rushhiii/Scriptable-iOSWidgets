import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import styles from '../Landing.module.css';

// Shared pieces for the playground: types, the widget card and its parts,
// and the controls in the side panel. The card uses the same classes as
// the hero wall, so both stay in step with the scripts' house style.

export type Family = 'small' | 'medium' | 'large' | 'lock';
/** A Lock Screen widget: the line above the clock, the round one, the wide one. */
export type LockSlot = 'inline' | 'circular' | 'rectangular';
export type Accent = { dark: string; light: string };
export type CodeLine = { kind: 'comment' | 'param' | 'code' | 'blank'; text: string };
export type Group = 'No setup' | 'Free API key' | 'Your data';

export type WidgetProps<S> = {
  family: Family;
  state: S;
  setState: (state: S) => void;
  now: Date;
  onAction: (id: string) => void;
};

type WidgetDef<S> = {
  id: string;
  name: string;
  group: Group;
  accent: Accent;
  file: string;
  path: string;
  guide: string;
  initial: S;
  /** Home Screen sizes the script draws. Defaults to small and medium. */
  families?: Family[];
  Preview: (props: WidgetProps<S>) => ReactNode;
  /** The Lock Screen widgets, one slot at a time. Only for scripts that draw them. */
  Lock?: (props: WidgetProps<S> & { slot: LockSlot }) => ReactNode;
  Controls: (props: WidgetProps<S>) => ReactNode;
  parameter: (state: S, family: Family) => string;
  code: (state: S, family: Family) => CodeLine[];
};

export type PlaygroundWidget = Omit<WidgetDef<unknown>, 'Preview' | 'Controls' | 'Lock'> & {
  Preview: (props: WidgetProps<unknown>) => ReactNode;
  Lock?: (props: WidgetProps<unknown> & { slot: LockSlot }) => ReactNode;
  Controls: (props: WidgetProps<unknown>) => ReactNode;
};

// Keeps each definition typed by its own state, then erases the type so
// the playground can hold all of them in one list.
export function defineWidget<S>(def: WidgetDef<S>): PlaygroundWidget {
  return def as unknown as PlaygroundWidget;
}

export const REPO_BLOB = 'https://github.com/rushhiii/Scriptable-IOSWidgets/blob/main/Widgets';
export const DAY_MS = 86400000;

// ── Clock ──
// The first render uses a fixed time so the server and browser agree;
// after that the previews follow your own clock.
const FIRST_RENDER_TIME = new Date(2026, 11, 15, 10, 5, 0).getTime();

export function useNow(intervalMs: number) {
  const [now, setNow] = useState(FIRST_RENDER_TIME);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, intervalMs);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [intervalMs]);
  return new Date(now);
}

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const pct = (p: number) => Math.floor(Math.max(0, Math.min(1, p)) * 100);
export const clockText = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const shortDate = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
export const formatNumber = (n: number) => n.toLocaleString('en-US');
export const accentStyle = (accent: Accent) => ({ '--a-dark': accent.dark, '--a-light': accent.light }) as CSSProperties;

// A small seeded random generator, so sample data is the same on the server
// and in the browser, and the same every visit.
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Code lines ──
export const comment = (text: string): CodeLine => ({ kind: 'comment', text });
export const line = (text: string): CodeLine => ({ kind: 'code', text });
export const blank: CodeLine = { kind: 'blank', text: '' };

// ── Card and parts ──
// `look` overrides the card colors, for the optional themes some widgets have.
export type Look = { bg1: string; bg2: string; text: string; sec: string; accent: string; track?: string };

const SIZE_CLASS: Record<Family, string> = {
  small: styles.widgetSmall,
  medium: styles.widgetMedium,
  large: styles.widgetLarge,
  lock: styles.widgetSmall,
};

export function Card({
  family,
  accent,
  label,
  look,
  transparent = false,
  children,
}: {
  family: Family;
  accent: Accent;
  label: string;
  look?: Look;
  transparent?: boolean;
  children: ReactNode;
}) {
  const style = {
    ...accentStyle(accent),
    ...(look
      ? {
          '--w-bg1': look.bg1,
          '--w-bg2': look.bg2,
          '--w-text': look.text,
          '--w-sec': look.sec,
          '--w-accent': look.accent,
          ...(look.track ? { '--w-track': look.track } : {}),
        }
      : {}),
  } as CSSProperties;
  return (
    <div
      className={`${styles.widget} ${SIZE_CLASS[family]} ${
        transparent ? styles.widgetClear : ''
      }`}
      style={style}
      role="group"
      aria-label={label}
      data-family={family}
    >
      {children}
    </div>
  );
}

export function Eyebrow({
  children,
  right,
  muted = false,
  handle = false,
}: {
  children: ReactNode;
  right?: ReactNode;
  muted?: boolean;
  /** Keep the text's own case, for a username like "@octo-dev". */
  handle?: boolean;
}) {
  return (
    <div className={styles.wEyebrowRow}>
      <span className={`${styles.wEyebrow} ${muted ? styles.wEyebrowMuted : ''} ${handle ? styles.wEyebrowHandle : ''}`}>
        {children}
      </span>
      {right ? <span className={styles.wEyebrowRight}>{right}</span> : null}
    </div>
  );
}

export function Hero({
  value,
  unit,
  long = false,
  unitAccent = false,
}: {
  value: string;
  unit?: string;
  long?: boolean;
  unitAccent?: boolean;
}) {
  return (
    <div className={styles.wHero}>
      <span className={`${styles.wHeroValue} ${long ? styles.wHeroLong : ''}`}>{value}</span>
      {unit ? <span className={`${styles.wHeroUnit} ${unitAccent ? styles.wAccentText : ''}`}>{unit}</span> : null}
    </div>
  );
}

export function Ring({ progress, size = 26, stroke }: { progress: number; size?: number; stroke?: number }) {
  const sw = stroke ?? size * 0.19;
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={styles.wRing} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} className={styles.wRingTrackSoft} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={sw}
        strokeDasharray={`${c * p} ${c}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className={styles.wRingFill}
      />
    </svg>
  );
}

/** A white progress ring for the Lock Screen, with a label in the middle. */
export function LockRing({ progress, children }: { progress: number; children: ReactNode }) {
  const size = 64;
  const sw = 6;
  const r = (size - sw) / 2;
  const c = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  return (
    <div className={styles.lkRing}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={sw} stroke="rgba(255,255,255,0.3)" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={sw}
          stroke="#fff"
          strokeDasharray={`${c * p} ${c}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span>{children}</span>
    </div>
  );
}

/** A white bar for the Lock Screen. */
export function LockBar({ progress }: { progress: number }) {
  return (
    <div className={styles.lkBar} aria-hidden="true">
      <span style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
    </div>
  );
}

export function Bar({ progress, height = 5 }: { progress: number; height?: number }) {
  return (
    <div className={styles.wBar} style={{ height }} aria-hidden="true">
      <span style={{ width: `${Math.max(0, Math.min(1, progress)) * 100}%` }} />
    </div>
  );
}

export function Dots({
  count,
  done,
  columns,
  size,
  gap,
}: {
  count: number;
  done: number;
  columns: number;
  size: number;
  gap: number;
}) {
  return (
    <div className={styles.wDots} style={{ gridTemplateColumns: `repeat(${columns}, ${size}px)`, gap }} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} style={{ width: size, height: size }} data-done={i < done} />
      ))}
    </div>
  );
}

export function Grow() {
  return <div className={styles.wGrow} />;
}

export function Space({ h }: { h: number }) {
  return <div style={{ height: h, flexShrink: 0 }} />;
}

export function IconRight({ icon: Icon, size = 13 }: { icon: LucideIcon; size?: number }) {
  return <Icon size={size} strokeWidth={2.4} className={styles.wAccentIcon} aria-hidden="true" />;
}

// ── Lock Screen pieces ──
// Lock Screen widgets are drawn in one tint by iOS, so these use white only.
export function LockCircle({ children, label, plain = false }: { children: ReactNode; label: string; plain?: boolean }) {
  return (
    <div className={`${styles.lkCircle} ${plain ? styles.lkPlain : ''}`} role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function LockRect({ children, label }: { children: ReactNode; label: string }) {
  return (
    <div className={styles.lkRect} role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function LockInline({ icon: Icon, children }: { icon?: LucideIcon; children: ReactNode }) {
  return (
    <span className={styles.lkInline}>
      {Icon ? <Icon size={13} strokeWidth={2.4} aria-hidden="true" /> : null}
      <span>{children}</span>
    </span>
  );
}

// ── Controls ──
export function Chips<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className={styles.ctrl}>
      <legend className={styles.ctrlLabel}>{label}</legend>
      <div className={styles.chips}>
        {options.map((o) => (
          <button
            key={o.value || 'empty'}
            type="button"
            className={styles.chip}
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className={styles.ctrl}>
      <span className={styles.ctrlLabel}>
        {label}
        <span className={styles.ctrlValue}>{display}</span>
      </span>
      <input
        type="range"
        className={styles.range}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function TextField({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className={styles.ctrl}>
      <span className={styles.ctrlLabel}>{label}</span>
      <input
        type="text"
        className={styles.textInput}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        spellCheck={false}
        autoComplete="off"
      />
    </label>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.ctrlNote}>{children}</p>;
}

export function ActionButton({ icon: Icon, children, onClick }: { icon: LucideIcon; children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className={styles.ctrlButton} onClick={onClick}>
      <Icon size={14} aria-hidden="true" />
      {children}
    </button>
  );
}

export { styles };
