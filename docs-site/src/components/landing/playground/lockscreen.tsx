import type { ReactNode } from 'react';
import { accentStyle, styles, type Accent } from './kit';

// An iPhone Lock Screen drawn in CSS: the status bar, the date with the
// inline widget beside it, the clock, and the widget row under the clock.
// The wallpaper is one of Apple's, from public/walls. The status bar and
// the flashlight and camera buttons are drawn here in the iOS style (not
// Apple's SF Symbols files, which are licensed for Apple platforms only).

function Signal() {
  return (
    <span className={styles.phoneSignal}>
      <i />
      <i />
      <i />
      <i />
    </span>
  );
}

function WifiGlyph() {
  return (
    <svg width="17" height="12.5" viewBox="0 0 15 11" fill="currentColor">
      <path d="M7.5 2.3c2.2 0 4.2.85 5.7 2.25.2.18.5.18.69-.01l.87-.88a.5.5 0 0 0-.01-.72A10.3 10.3 0 0 0 7.5.2 10.3 10.3 0 0 0 .25 2.94a.5.5 0 0 0-.01.72l.87.88c.19.19.5.19.69.01A8.2 8.2 0 0 1 7.5 2.3Z" />
      <path d="M7.5 5.6c1.3 0 2.5.48 3.42 1.28.2.17.5.16.68-.03l.87-.88a.5.5 0 0 0-.02-.73A7 7 0 0 0 7.5 3.5a7 7 0 0 0-4.95 1.74.5.5 0 0 0-.02.73l.87.88c.18.19.48.2.68.03A5.2 5.2 0 0 1 7.5 5.6Z" />
      <path d="M9.6 8.3a.5.5 0 0 0-.03-.74 3.2 3.2 0 0 0-4.14 0 .5.5 0 0 0-.03.74l1.74 1.76c.2.2.52.2.72 0L9.6 8.3Z" />
    </svg>
  );
}

// With the percentage turned on, iOS writes the level inside the battery.
function Battery({ level }: { level: number }) {
  return (
    <span className={styles.phoneBattery} style={{ ['--level' as string]: `${level}%` }}>
      <b>{level}</b>
    </span>
  );
}

function FlashlightGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M7.2 2h9.6c.44 0 .8.36.8.8v1.7c0 .3-.08.6-.24.86L15 8.4v11.9A1.7 1.7 0 0 1 13.3 22h-2.6A1.7 1.7 0 0 1 9 20.3V8.4L6.64 5.36A1.6 1.6 0 0 1 6.4 4.5V2.8c0-.44.36-.8.8-.8ZM12 11.6a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6Z"
      />
    </svg>
  );
}

function CameraGlyph() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M9.3 3.6c.3-.38.75-.6 1.24-.6h2.92c.49 0 .94.22 1.24.6L15.9 5.2h1.85A2.75 2.75 0 0 1 20.5 7.95v8.8a2.75 2.75 0 0 1-2.75 2.75H6.25A2.75 2.75 0 0 1 3.5 16.75v-8.8A2.75 2.75 0 0 1 6.25 5.2H8.1l1.2-1.6ZM12 8.4a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Zm0 1.8a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Z"
      />
    </svg>
  );
}

// The three clock fonts iOS offers when you customize the Lock Screen.
export type ClockFont = 'default' | 'rounded' | 'serif';

/* The serif clock is drawn from pictures of Apple's New York Extra Large
   Bold digits (public/clock), as Apple's font license allows for mock-ups
   of iOS software. The font file itself is never served. Widths are the
   2x pictures' widths; each is shown 74 pt tall, 18% of the screen width,
   as on the iPhone. Gaps are measured from an iPhone photo: 11.5% of the digit
   height between digits, 13% on each side of the colon. */
const NY_WIDTH: Record<string, number> = {
  '0': 116, '1': 70, '2': 89, '3': 95, '4': 110, '5': 95, '6': 109, '7': 87, '8': 106, '9': 109, ':': 34,
};
const NY_HEIGHT = 74;

function NewYorkTime({ time }: { time: string }) {
  const chars = [...time].filter((c) => c in NY_WIDTH);
  return (
    <>
      {chars.map((c, i) => {
        const colonGap = c === ':' || chars[i - 1] === ':';
        return (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={i}
            src={`/clock/ny-${c === ':' ? 'colon' : c}.png`}
            alt=""
            aria-hidden="true"
            draggable={false}
            width={NY_WIDTH[c] / 2}
            height={NY_HEIGHT}
            className={styles.nyGlyph}
            style={i === 0 ? undefined : { marginLeft: NY_HEIGHT * (colonGap ? 0.13 : 0.115) }}
          />
        );
      })}
    </>
  );
}

export function LockScreen({
  now,
  clock = 'default',
  accent,
  inline,
  circular,
  rectangular,
  wallpaper,
}: {
  now: Date;
  clock?: ClockFont;
  accent: Accent;
  wallpaper?: string;
  inline: ReactNode;
  circular: ReactNode;
  rectangular: ReactNode;
}) {
  const day = `${now.toLocaleDateString('en-US', { weekday: 'short' })} ${now.getDate()}`;
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s?[AP]M$/i, '');
  return (
    <div className={styles.phone} style={accentStyle(accent)} role="group" aria-label="iPhone Lock Screen with the widget">
      {/* Action button, volume up and down on the left; side button on the right. */}
      <span className={`${styles.phoneSide} ${styles.phoneAction}`} aria-hidden="true" />
      <span className={`${styles.phoneSide} ${styles.phoneVolUp}`} aria-hidden="true" />
      <span className={`${styles.phoneSide} ${styles.phoneVolDown}`} aria-hidden="true" />
      <span className={`${styles.phoneSide} ${styles.phonePower}`} aria-hidden="true" />
      <div
        className={styles.phoneScreen}
        data-wall={wallpaper ? 'on' : 'off'}
        style={wallpaper ? { backgroundImage: `url(${wallpaper})` } : undefined}
      >
        <div className={styles.phoneStatus} aria-hidden="true">
          <span>{time}</span>
          <span className={styles.phoneIsland} />
          <span className={styles.phoneStatusIcons}>
            <Signal />
            <WifiGlyph />
            <Battery level={82} />
          </span>
        </div>
        {/* The short bar under the status icons: swipe down for Control Center. */}
        <span className={styles.phoneControl} aria-hidden="true" />
        <p className={styles.phoneDate}>
          <span>{day}</span>
          {/* iOS sets a bullet between the date and an inline widget. */}
          {inline ? <span className={styles.phoneDateDot} aria-hidden="true">•</span> : null}
          {inline}
        </p>
        {/* The colon is its own span so it can sit centered between the
            digits, as iOS draws it, instead of on the baseline. */}
        <p className={styles.phoneClock} data-font={clock} aria-label={time}>
          {clock === 'serif' ? (
            <NewYorkTime time={time} />
          ) : (
            <>
              <span aria-hidden="true">{time.split(':')[0]}</span>
              <span className={styles.phoneColon} aria-hidden="true">
                :
              </span>
              <span aria-hidden="true">{time.split(':')[1]}</span>
            </>
          )}
        </p>
        <div className={styles.phoneWidgets}>
          {rectangular}
          {circular}
        </div>
        <div className={styles.phoneGrow} />
        <div className={styles.phoneButtons} aria-hidden="true">
          <span>
            <FlashlightGlyph />
          </span>
          <span>
            <CameraGlyph />
          </span>
        </div>
        <span className={styles.phoneHome} aria-hidden="true" />
      </div>
    </div>
  );
}
