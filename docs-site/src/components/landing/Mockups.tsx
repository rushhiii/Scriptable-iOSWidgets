'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import styles from './Landing.module.css';
import { AppearanceSwitch, type Appearance } from './AppearanceSwitch';
import { WIDGETS, familiesOf } from './Playground';
import { accentStyle, useNow, type Family, type LockSlot } from './playground/kit';

// A plain sheet for screenshots: one widget at a time, every size it draws,
// on a flat background with no wallpaper, blur or shadow. The widgets are
// the playground's, so they match the scripts.

const BACKDROPS = [
  { id: 'white', label: 'White', color: '#ffffff', light: true },
  { id: 'black', label: 'Black', color: '#000000', light: false },
  { id: 'grey', label: 'Grey', color: '#8e8e93', light: false },
  { id: 'green', label: 'Key green', color: '#00ff00', light: true },
] as const;
type BackdropId = (typeof BACKDROPS)[number]['id'];

const SCALES = [1, 1.5, 2, 3];

// Each piece's size in points, so "Fit to window" can shrink it to fit.
const PIECE_SIZE: Record<string, [number, number]> = {
  small: [170, 170],
  medium: [360, 170],
  large: [360, 376],
  circular: [100, 100],
  rectangular: [186, 100],
  inline: [240, 26],
};
// Canvas padding plus the label under each piece.
const CANVAS_PAD = 32;
const LABEL_SPACE = 30;

function useWindowSize() {
  const [size, setSize] = useState({ w: 1280, h: 710 });
  useEffect(() => {
    const read = () => setSize({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  return size;
}

const SIZE_LABEL: Record<Exclude<Family, 'lock'>, string> = {
  small: 'Small · 170 × 170',
  medium: 'Medium · 360 × 170',
  large: 'Large · 360 × 376',
};
const SLOT_LABEL: Record<LockSlot, string> = {
  circular: 'Lock Screen circle · 72 × 72',
  rectangular: 'Lock Screen rectangle · 158 × 72',
  inline: 'Lock Screen inline',
};

function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; swatch?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className={styles.mockOption}>
      <p className={styles.mockOptionLabel}>{label}</p>
      <div className={styles.mockChoices} role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            className={styles.mockChoice}
            onClick={() => onChange(o.value)}
          >
            {o.swatch ? <span className={styles.mockSwatch} style={{ background: o.swatch }} aria-hidden="true" /> : null}
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Mockups() {
  const now = useNow(30000);
  const [activeId, setActiveId] = useState(WIDGETS[0].id);
  const [appearance, setAppearance] = useState<Appearance>('dark');
  const [backdrop, setBackdrop] = useState<BackdropId>('white');
  const [scale, setScale] = useState(2);
  const [labels, setLabels] = useState(true);
  const [fit, setFit] = useState(true);
  const win = useWindowSize();
  const [panel, setPanel] = useState(true);
  const [states, setStates] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(WIDGETS.map((w) => [w.id, w.initial]))
  );

  const widget = WIDGETS.find((w) => w.id === activeId) ?? WIDGETS[0];
  const { Preview, Controls, Lock } = widget;
  const homeFamilies = familiesOf(widget).filter((f): f is Exclude<Family, 'lock'> => f !== 'lock');
  const bd = BACKDROPS.find((b) => b.id === backdrop) ?? BACKDROPS[0];
  const props = (family: Family) => ({
    family,
    state: states[widget.id],
    setState: (next: unknown) => setStates((all) => ({ ...all, [widget.id]: next })),
    now,
    onAction: () => {},
  });

  // With "Fit to window" on, a piece that would not fit the window at the
  // chosen scale is shrunk until it does, so it can be screenshotted whole.
  const canvasW = win.w - (panel ? 300 : 0) - CANVAS_PAD * 2;
  const canvasH = win.h - CANVAS_PAD * 2 - (labels ? LABEL_SPACE : 0);
  const zoomFor = (key: string) => {
    if (!fit) return scale;
    const [w, h] = PIECE_SIZE[key] ?? [0, 0];
    return Math.max(0.5, Math.min(scale, canvasW / w, canvasH / h));
  };

  const piece = (key: string, label: string, content: React.ReactNode, plate = false) => (
    <figure key={key} className={styles.mockPiece}>
      <div className={plate ? styles.mockPlate : undefined} style={{ zoom: zoomFor(key) } as CSSProperties}>
        {content}
      </div>
      {labels ? (
        <figcaption className={styles.mockLabel} data-light={bd.light}>
          {label}
          {zoomFor(key) < scale ? ` · shown at ${Math.round(zoomFor(key) * 100) / 100}× to fit` : ''}
        </figcaption>
      ) : null}
    </figure>
  );

  // Lock Screen widgets are white; on a light backdrop they sit on a black plate.
  const lockPlate = bd.light;

  return (
    <div className={styles.mockPage} data-panel={panel ? 'open' : 'closed'}>
      {panel ? (
        <aside className={styles.mockSide} aria-label="Mockup settings">
          <div className={styles.mockSideHead}>
            <h1 className={styles.mockTitle}>Widget mockups</h1>
            <button type="button" className={styles.mockIconBtn} onClick={() => setPanel(false)} aria-label="Hide the panel">
              <PanelLeftClose size={17} aria-hidden="true" />
            </button>
          </div>
          <p className={styles.mockHint}>
            Pick a widget and a sample, then screenshot each piece. Nothing here has a shadow, a wallpaper or a blur.
          </p>

          <nav className={styles.mockList} aria-label="Widgets">
            {WIDGETS.map((w) => (
              <button
                key={w.id}
                type="button"
                className={styles.mockItem}
                aria-pressed={w.id === activeId}
                style={accentStyle(w.accent)}
                onClick={() => setActiveId(w.id)}
              >
                <span className={styles.pgTabDot} aria-hidden="true" />
                {w.name}
              </button>
            ))}
          </nav>

          <div className={styles.mockOption}>
            <p className={styles.mockOptionLabel}>Widgets</p>
            <AppearanceSwitch value={appearance} onChange={setAppearance} />
          </div>
          <Choice
            label="Background"
            value={backdrop}
            options={BACKDROPS.map((b) => ({ value: b.id, label: b.label, swatch: b.color }))}
            onChange={setBackdrop}
          />
          <Choice label="Scale" value={scale} options={SCALES.map((s) => ({ value: s, label: `${s}×` }))} onChange={setScale} />
          <Choice
            label="Fit to window"
            value={fit ? 'on' : 'off'}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
            onChange={(v) => setFit(v === 'on')}
          />
          <Choice
            label="Size labels"
            value={labels ? 'on' : 'off'}
            options={[
              { value: 'on', label: 'Show' },
              { value: 'off', label: 'Hide' },
            ]}
            onChange={(v) => setLabels(v === 'on')}
          />

          <div className={styles.mockSample}>
            <p className={styles.mockOptionLabel}>Sample · {widget.name}</p>
            <div className={styles.panelControls} key={widget.id}>
              <Controls {...props('small')} />
            </div>
          </div>
        </aside>
      ) : (
        <button type="button" className={`${styles.mockIconBtn} ${styles.mockShow}`} onClick={() => setPanel(true)} aria-label="Show the panel">
          <PanelLeftOpen size={17} aria-hidden="true" />
        </button>
      )}

      <main className={styles.mock} data-appearance={appearance} style={{ background: bd.color, ...accentStyle(widget.accent) }}>
        {homeFamilies.map((f) => piece(f, SIZE_LABEL[f], <Preview {...props(f)} />))}
        {Lock
          ? (['circular', 'rectangular', 'inline'] as LockSlot[]).map((slot) =>
              piece(
                slot,
                SLOT_LABEL[slot],
                slot === 'inline' ? (
                  <p className={`${styles.phoneDate} ${styles.mockInline}`}>
                    <Lock {...props('lock')} slot="inline" />
                  </p>
                ) : (
                  <div className={styles.mockLockFont}>
                    <Lock {...props('lock')} slot={slot} />
                  </div>
                ),
                lockPlate
              )
            )
          : null}
      </main>
    </div>
  );
}
