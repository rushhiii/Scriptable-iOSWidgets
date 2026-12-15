'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import styles from './Landing.module.css';
import { DEFAULT_WALL } from './playground/walls';

// Adds the "in view" class once an element scrolls into view.
// Without JavaScript, or with reduced motion, everything is simply visible.
export function Reveal({
  children,
  className = '',
  delay = 0,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: 'div' | 'section' | 'li' | 'header';
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref as never}
      className={`${styles.reveal} ${shown ? styles.revealIn : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

// The widget wall, with a switch that flips every card between dark and light,
// the same way the widgets follow the phone's appearance.
export function WidgetWall({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<'dark' | 'light'>('dark');

  return (
    <div
      className={styles.wallWrap}
      data-appearance={appearance}
      style={{ ['--wall' as string]: `url(${DEFAULT_WALL.home[appearance]})` }}
    >
      <div className={styles.wallToolbar}>
        <span className={styles.wallHint}>The widgets follow your phone&apos;s appearance. Try it:</span>
        <div className={styles.segmented} role="radiogroup" aria-label="Widget appearance">
          <button
            type="button"
            role="radio"
            aria-checked={appearance === 'dark'}
            className={styles.segment}
            data-active={appearance === 'dark'}
            onClick={() => setAppearance('dark')}
          >
            <Moon size={14} strokeWidth={2.2} aria-hidden="true" />
            Dark
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={appearance === 'light'}
            className={styles.segment}
            data-active={appearance === 'light'}
            onClick={() => setAppearance('light')}
          >
            <Sun size={14} strokeWidth={2.2} aria-hidden="true" />
            Light
          </button>
        </div>
      </div>
      <div className={styles.wall}>{children}</div>
    </div>
  );
}
