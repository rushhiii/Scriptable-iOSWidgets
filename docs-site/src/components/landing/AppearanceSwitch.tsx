'use client';

import { Moon, Sun } from 'lucide-react';
import styles from './Landing.module.css';

export type Appearance = 'dark' | 'light';

// One glass button that flips between Dark and Light, like an iOS switch:
// the knob slides across and shows a moon or a sun.
export function AppearanceSwitch({
  value,
  onChange,
  label = 'Dark appearance',
}: {
  value: Appearance;
  onChange: (v: Appearance) => void;
  label?: string;
}) {
  const dark = value === 'dark';
  const Icon = dark ? Moon : Sun;
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={label}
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
