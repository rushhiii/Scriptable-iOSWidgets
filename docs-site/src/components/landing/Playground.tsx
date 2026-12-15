'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, CodeXml, Copy, Moon, Play, Sun, type LucideIcon } from 'lucide-react';
import styles from './Landing.module.css';
import { countdowns, countdownsV2, notionCountdowns } from './playground/countdowns';
import { airQuality, birthday, car, colorWear, timeProgress, weather } from './playground/everyday';
import { github, notionQuotes, quoteLight, quotes, schedule } from './playground/data';
import { verseOfTheDay } from './playground/verse';
import { gita } from './playground/gita';
import { accentStyle, useNow, type CodeLine, type Family, type Group, type PlaygroundWidget } from './playground/kit';
import { LockScreen, type ClockFont } from './playground/lockscreen';
import { DEFAULT_WALL, WALLS, WIDGET_WALL, wallById, wallThumb, type Wall } from './playground/walls';

// A live, clickable copy of every widget in the repo. Each preview follows
// the script it copies: the same layouts, parameters and wording. The data
// is sample data, or your own clock where the widget only needs the time.

const WIDGETS = [
  timeProgress,
  birthday,
  quotes,
  quoteLight,
  verseOfTheDay,
  gita,
  colorWear,
  car,
  weather,
  airQuality,
  notionCountdowns,
  notionQuotes,
  countdowns,
  countdownsV2,
  schedule,
  github,
];

const GROUPS: { group: Group; hint: string }[] = [
  { group: 'No setup', hint: 'Paste and go' },
  { group: 'Free API key', hint: 'OpenWeather' },
  { group: 'Your data', hint: 'Notion, Sheets, GitHub' },
];

type Appearance = 'dark' | 'light';

const FAMILY_LABEL: Record<Family, string> = { small: 'Small', medium: 'Medium', large: 'Large', lock: 'Lock Screen' };

// The sizes a widget's script draws, plus the Lock Screen when it has one.
function familiesOf(widget: PlaygroundWidget): Family[] {
  const home = widget.families ?? ['small', 'medium'];
  return widget.Lock ? [...home, 'lock'] : home;
}

function TokenizedLine({ text }: { text: string }) {
  const parts = text.split(/("[^"]*"|\b(?:const|let|if|true|false)\b|\b\d+\b|\/\/.*$)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith('//')) return <span key={i} className={styles.tokComment}>{part}</span>;
        if (part.startsWith('"')) return <span key={i} className={styles.tokString}>{part}</span>;
        if (/^(const|let|if|true|false)$/.test(part)) return <span key={i} className={styles.tokKeyword}>{part}</span>;
        if (/^\d+$/.test(part)) return <span key={i} className={styles.tokNumber}>{part}</span>;
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function CodeView({ file, lines }: { file: string; lines: CodeLine[] }) {
  return (
    <figure className={styles.codeCard}>
      <figcaption className={styles.codeHead}>
        <span className={styles.codeDots} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        {file}
      </figcaption>
      <pre className={styles.codeBody}>
        <code>
          {lines.map((l, i) => (
            <span key={i} className={styles.codeLine}>
              <span className={styles.codeNum} aria-hidden="true">
                {i + 1}
              </span>
              {l.kind === 'comment' ? (
                <span className={styles.tokComment}>{l.text}</span>
              ) : l.kind === 'param' ? (
                <span className={styles.tokParam}>{l.text}</span>
              ) : (
                <TokenizedLine text={l.text} />
              )}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}

function AppearanceSwitch({ value, onChange }: { value: Appearance; onChange: (v: Appearance) => void }) {
  const dark = value === 'dark';
  const Icon = dark ? Moon : Sun;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark appearance"
      className={styles.pgSwitch}
      onClick={() => onChange(dark ? 'light' : 'dark')}
    >
      <span className={styles.pgSwitchTrack} aria-hidden="true">
        <span className={styles.pgSwitchKnob}>
          <Icon size={13} strokeWidth={2.4} />
        </span>
      </span>
      {dark ? 'Dark' : 'Light'}
    </button>
  );
}

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: LucideIcon }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={styles.pgSegmented} role="radiogroup" aria-label={label}>
      {options.map((o) => {
        const Icon = o.icon;
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            className={styles.pgSegment}
            onClick={() => onChange(o.value)}
          >
            {Icon ? <Icon size={14} strokeWidth={2.2} aria-hidden="true" /> : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

// Round thumbnails along the bottom of the stage, one per wallpaper set.
function WallPicker({ value, onChange }: { value: Wall; onChange: (id: string) => void }) {
  return (
    <div className={styles.wallPicker} role="radiogroup" aria-label="Wallpaper">
      {WALLS.map((w) => (
        <button
          key={w.id}
          type="button"
          role="radio"
          aria-checked={value.id === w.id}
          aria-label={`${w.name}, ${w.from}`}
          title={`${w.name} · ${w.from}`}
          className={styles.wallSwatch}
          style={{ backgroundImage: `url(${wallThumb(w)})` }}
          onClick={() => onChange(w.id)}
        />
      ))}
    </div>
  );
}

function ParameterBox({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // The clipboard can be blocked; the value is still on screen to copy by hand.
    }
  };

  return (
    <div className={styles.paramBox}>
      <span className={styles.ctrlLabel}>Widget parameter</span>
      <div className={styles.paramRow}>
        <code className={styles.paramValue} data-empty={value === ''}>
          {value || 'leave it empty'}
        </code>
        {value ? (
          <button type="button" className={styles.copyBtn} onClick={copy}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
          </button>
        ) : null}
      </div>
      <p className={styles.paramHint}>On your phone: long-press the widget, tap Edit Widget, and paste it into Parameter.</p>
    </div>
  );
}

export function Playground() {
  const now = useNow(30000);
  const [activeId, setActiveId] = useState(WIDGETS[0].id);
  const [family, setFamily] = useState<Family>('small');
  const [appearance, setAppearance] = useState<Appearance>('dark');
  // Each widget opens on its own wallpaper until the visitor picks another.
  const [wallPicks, setWallPicks] = useState<Record<string, string>>({});
  const [clockFont, setClockFont] = useState<ClockFont>('default');
  const [view, setView] = useState<'widget' | 'code'>('widget');
  const [lastAction, setLastAction] = useState<{ id: string; widget: string; n: number } | null>(null);
  const [states, setStates] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(WIDGETS.map((w) => [w.id, w.initial]))
  );

  const widget = WIDGETS.find((w) => w.id === activeId) ?? WIDGETS[0];
  const families = familiesOf(widget);
  // A widget without the chosen size shows its small one instead.
  const shown: Family = families.includes(family) ? family : 'small';
  const props = {
    family: shown,
    state: states[widget.id],
    setState: (next: unknown) => setStates((all) => ({ ...all, [widget.id]: next })),
    now,
    onAction: (id: string) => setLastAction((prev) => ({ id, widget: widget.id, n: (prev?.n ?? 0) + 1 })),
  };
  const parameter = widget.parameter(props.state, shown);
  const codeLines: CodeLine[] = [
    { kind: 'comment', text: '// Widget parameter (Edit Widget → Parameter)' },
    parameter ? { kind: 'param', text: parameter } : { kind: 'comment', text: '// leave it empty' },
    { kind: 'blank', text: '' },
    ...widget.code(props.state, shown),
  ];
  const { Preview, Controls, Lock } = widget;
  const wall = wallById(wallPicks[widget.id] ?? WIDGET_WALL[widget.id] ?? DEFAULT_WALL.id);

  return (
    <div className={styles.playground}>
      <nav className={styles.pgPicker} aria-label="Pick a widget">
        {GROUPS.map(({ group, hint }) => (
          <div key={group} className={styles.pgGroup}>
            <p className={styles.pgGroupLabel}>
              {group}
              <span>{hint}</span>
            </p>
            <div className={styles.pgTabs}>
              {WIDGETS.filter((w) => w.group === group).map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={styles.pgTab}
                  aria-pressed={activeId === w.id}
                  style={accentStyle(w.accent)}
                  onClick={() => {
                    setActiveId(w.id);
                    setLastAction(null);
                  }}
                >
                  <span className={styles.pgTabDot} aria-hidden="true" />
                  {w.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className={styles.pgBody}>
        <div className={styles.pgStageCol}>
          <div
            className={styles.stage}
            data-appearance={shown === 'lock' ? 'dark' : appearance}
            data-wall={view === 'widget' ? 'on' : 'off'}
            data-shown={shown}
            style={{ ['--wall' as string]: `url(${wall.home[appearance]})` }}
          >
            <div className={styles.stageBar}>
              <Segmented
                label="Size"
                value={shown}
                options={families.map((f) => ({ value: f, label: FAMILY_LABEL[f] }))}
                onChange={setFamily}
              />
              <AppearanceSwitch value={appearance} onChange={setAppearance} />
            </div>
            <div className={styles.stageCenter}>
              {view === 'widget' ? (
                <div className={styles.stageWidget} data-family={shown} key={`${widget.id}-${shown}`}>
                  {shown === 'lock' && Lock ? (
                    <LockScreen
                      now={now}
                      clock={clockFont}
                      accent={widget.accent}
                      wallpaper={wall.lock[appearance]}
                      inline={<Lock {...props} slot="inline" />}
                      circular={<Lock {...props} slot="circular" />}
                      rectangular={<Lock {...props} slot="rectangular" />}
                    />
                  ) : (
                    <Preview {...props} />
                  )}
                </div>
              ) : (
                <CodeView file={widget.file} lines={codeLines} />
              )}
            </div>
            <p className={styles.tapLog} aria-live="polite">
              {lastAction && view === 'widget' && lastAction.widget === widget.id ? (
                <span key={lastAction.n}>
                  Tapped. The script runs again with <code>args.widgetAction.id = &quot;{lastAction.id}&quot;</code>
                </span>
              ) : null}
            </p>
            {view === 'widget' ? (
              <div className={styles.stageControls}>
                <WallPicker value={wall} onChange={(id) => setWallPicks((p) => ({ ...p, [widget.id]: id }))} />
                {shown === 'lock' ? (
                  <Segmented
                    label="Clock style"
                    value={clockFont}
                    options={[
                      { value: 'default', label: 'Default' },
                      { value: 'rounded', label: 'Rounded' },
                      { value: 'stencil', label: 'Stencil' },
                      { value: 'serif', label: 'Serif' },
                      { value: 'rails', label: 'Rails' },
                    ]}
                    onChange={setClockFont}
                  />
                ) : null}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            className={styles.flipBtn}
            onClick={() => setView(view === 'widget' ? 'code' : 'widget')}
            aria-pressed={view === 'code'}
          >
            {view === 'widget' ? (
              <>
                <CodeXml size={16} aria-hidden="true" />
                Show code
              </>
            ) : (
              <>
                <Play size={15} aria-hidden="true" />
                Preview widget
              </>
            )}
          </button>
        </div>

        <div className={styles.panel}>
          <h3 className={styles.panelTitle} style={accentStyle(widget.accent)}>
            {widget.name}
          </h3>
          <div className={styles.panelControls} key={widget.id}>
            <Controls {...props} />
          </div>
          <ParameterBox value={parameter} />
          <div className={styles.panelLinks}>
            <Link href={widget.guide} className={styles.panelLink}>
              Setup guide
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <a href={widget.path} className={styles.panelLink} target="_blank" rel="noreferrer">
              Get the script
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
