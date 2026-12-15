import type { ReactNode } from 'react';
import { BatteryFull, Camera, Flashlight, LockKeyhole, SignalHigh, Wifi } from 'lucide-react';
import { accentStyle, styles, type Accent } from './kit';

// An iPhone Lock Screen drawn in CSS: the status bar, the date with the
// inline widget beside it, the clock, and the widget row under the clock.
// The wallpaper is one of Apple's, from public/walls.

export function LockScreen({
  now,
  accent,
  inline,
  circular,
  rectangular,
  wallpaper,
}: {
  now: Date;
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
            <SignalHigh size={14} strokeWidth={2.6} />
            <Wifi size={14} strokeWidth={2.6} />
            <BatteryFull size={18} strokeWidth={2} />
          </span>
        </div>
        <LockKeyhole size={13} strokeWidth={2.6} className={styles.phoneLock} aria-hidden="true" />
        <p className={styles.phoneDate}>
          <span>{day}</span>
          {inline}
        </p>
        <p className={styles.phoneClock}>{time}</p>
        <div className={styles.phoneWidgets}>
          {circular}
          {rectangular}
        </div>
        <div className={styles.phoneGrow} />
        <div className={styles.phoneButtons} aria-hidden="true">
          <span>
            <Flashlight size={18} strokeWidth={2} />
          </span>
          <span>
            <Camera size={18} strokeWidth={2} />
          </span>
        </div>
        <span className={styles.phoneHome} aria-hidden="true" />
      </div>
    </div>
  );
}
