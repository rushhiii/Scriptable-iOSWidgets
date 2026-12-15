import type { CSSProperties, ReactNode } from 'react';
import { ChevronRight, Gauge, Lock, Quote, RotateCcw, Sun } from 'lucide-react';
import styles from './Landing.module.css';

// HTML copies of the widgets' shared Scriptable look: a card that follows
// light and dark mode, one accent per widget, eyebrow / hero / caption.
// The accents are the same dark/light pairs the scripts use.

type Accent = { dark: string; light: string };

export const ACCENTS = {
  time: { dark: '#FFD60A', light: '#A05A00' },
  weather: { dark: '#FF9F0A', light: '#C93400' },
  countdown: { dark: '#40C8E0', light: '#0071A4' },
  birthday: { dark: '#FF375F', light: '#D30F45' },
  github: { dark: '#BF5AF2', light: '#8944AB' },
  schedule: { dark: '#7D7AFF', light: '#3634A3' },
  quote: { dark: '#C8A27A', light: '#8A6A45' },
  car: { dark: '#FF453A', light: '#D70015' },
  aqi: { dark: '#30D158', light: '#248A3D' },
  wear: { dark: '#00A86B', light: '#00804F' },
  verse: { dark: '#409CFF', light: '#0040DD' },
  gita: { dark: '#D9A56B', light: '#8A5A1F' },
} satisfies Record<string, Accent>;

function Card({
  size = 'small',
  accent,
  children,
  label,
}: {
  size?: 'small' | 'medium';
  accent: Accent;
  children: ReactNode;
  label: string;
}) {
  const style = { '--a-dark': accent.dark, '--a-light': accent.light } as CSSProperties;
  return (
    <div
      className={`${styles.widget} ${size === 'medium' ? styles.widgetMedium : styles.widgetSmall}`}
      style={style}
      role="img"
      aria-label={label}
    >
      {children}
    </div>
  );
}

function Eyebrow({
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

function Hero({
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

function Ring({ progress, size = 30 }: { progress: number; size?: number }) {
  const stroke = size * 0.16;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className={styles.wRing} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={styles.wRingTrack} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth={stroke}
        strokeDasharray={`${c * progress} ${c}`}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        className={styles.wRingFill}
      />
    </svg>
  );
}

export function CountdownWidget() {
  return (
    <Card accent={ACCENTS.countdown} label="Countdown widget: 12 days until Mom's birthday">
      <Eyebrow>Birthday</Eyebrow>
      <div className={styles.wGrow} />
      <Hero value="12" unit="days" />
      <p className={styles.wTitle}>Mom&apos;s Birthday</p>
      <div className={styles.wFoot}>
        <p className={styles.wCaption}>Sep 25</p>
        <div className={styles.wButtons} aria-hidden="true">
          <span className={styles.wButton}>
            <RotateCcw size={11} strokeWidth={2.6} />
          </span>
          <span className={styles.wButton}>
            <ChevronRight size={12} strokeWidth={2.8} />
          </span>
        </div>
      </div>
    </Card>
  );
}

export function WeatherWidget() {
  return (
    <Card accent={ACCENTS.weather} label="Weather widget: It's 24 degrees now. Will be clear sky.">
      <Eyebrow right={<Sun size={14} strokeWidth={2.4} className={styles.wAccentIcon} />}>Toronto</Eyebrow>
      <div className={styles.wGrow} />
      <p className={styles.wSentence}>
        <span className={styles.wMuted}>It&apos;s</span> 24° <span className={styles.wMuted}>now. Will be</span> clear
        sky.
      </p>
      <div className={styles.wGrow} />
      <p className={styles.wCaption}>Feels like 25° · 2:40 PM</p>
    </Card>
  );
}

// Deterministic contribution levels so the server and client render the same grid.
const HEAT = Array.from({ length: 12 * 7 }, (_, i) => {
  const v = (i * 37 + (i % 7) * 11 + Math.floor(i / 7) * 5) % 10;
  if (i > 74) return 4;
  return v < 3 ? 0 : v < 5 ? 1 : v < 7 ? 2 : v < 9 ? 3 : 4;
});

export function GitHubWidget() {
  return (
    <Card size="medium" accent={ACCENTS.github} label="GitHub widget for @rushhiii: 42 day streak with a contribution graph">
      <div className={styles.wSplit}>
        <div className={styles.wSplitLeft}>
          <Eyebrow handle>@rushhiii</Eyebrow>
          <div className={styles.wGrow} />
          <Hero value="42" />
          <p className={styles.wUnitLine}>day streak</p>
          <div className={styles.wGrow} />
          <p className={styles.wCaption}>1,208 contributions · 12 wks</p>
        </div>
        <div className={styles.wHeat} aria-hidden="true">
          {HEAT.map((level, i) => (
            <span key={i} className={styles.wHeatCell} data-level={level} />
          ))}
        </div>
      </div>
    </Card>
  );
}

export function ScheduleWidget() {
  return (
    <Card size="medium" accent={ACCENTS.schedule} label="Schedule widget: Calculus I starts in 25 minutes">
      <Eyebrow right="3 classes">Monday</Eyebrow>
      <div className={styles.wSpace8} />
      <p className={styles.wBigTitle}>Calculus I</p>
      <p className={styles.wStatus}>Starts in 25 min · HH 1102</p>
      <div className={styles.wGrow} />
      <div className={styles.wRows}>
        <div className={styles.wRow}>
          <span className={styles.wRowTime}>1:30 PM</span>
          <span className={styles.wRowTitle}>Physics Lab</span>
        </div>
        <div className={styles.wRow}>
          <span className={styles.wRowTime}>4:00 PM</span>
          <span className={styles.wRowTitle}>Intro to CS</span>
        </div>
      </div>
    </Card>
  );
}

export function TimeWidget() {
  return (
    <Card accent={ACCENTS.time} label="Time progress widget: 62 percent of today has passed">
      <Eyebrow right={<Ring progress={0.62} />}>Today</Eyebrow>
      <div className={styles.wGrow} />
      <Hero value="62" unit="%" />
      <p className={styles.wCaption}>15h of 24h passed</p>
    </Card>
  );
}

export function QuoteWidget() {
  return (
    <Card accent={ACCENTS.quote} label="Quote widget: a quote by Marcus Aurelius">
      <Eyebrow right={<Quote size={13} strokeWidth={2.6} className={styles.wAccentIcon} />}>Quote · Aurelius</Eyebrow>
      <div className={styles.wGrow} />
      <p className={styles.wQuote}>“Waste no more time arguing about what a good man should be. Be one.”</p>
      <div className={styles.wGrow} />
      <p className={styles.wCaption}>— Marcus Aurelius</p>
    </Card>
  );
}

export function AqiWidget() {
  return (
    <Card accent={ACCENTS.aqi} label="Air quality widget: AQI 42, good">
      <Eyebrow muted right={<Gauge size={14} strokeWidth={2.4} className={styles.wAccentIcon} />}>
        Air quality
      </Eyebrow>
      <div className={styles.wGrow} />
      <Hero value="42" unit="Good" unitAccent />
      <p className={styles.wCaption}>PM2.5 10.1 · Toronto</p>
    </Card>
  );
}

export function BirthdayWidget() {
  return (
    <Card accent={ACCENTS.birthday} label="Birthday widget: 26.4 years, next birthday in 41 days">
      <Eyebrow right={<Ring progress={0.89} size={26} />}>Sam&apos;s life</Eyebrow>
      <div className={styles.wGrow} />
      <Hero value="26.4" unit="yrs" />
      <p className={styles.wCaption}>Next birthday in 41 days</p>
    </Card>
  );
}

export function CarWidget() {
  return (
    <Card accent={ACCENTS.car} label="Car widget: Corolla 2020, 23,456 miles, locked">
      <Eyebrow right={<Lock size={13} strokeWidth={2.4} className={styles.wAccentIcon} />}>Toyota</Eyebrow>
      <div className={styles.wGrow} />
      <p className={styles.wTitle}>Corolla 2020</p>
      <Hero value="23,456" unit="mi" long />
      <p className={styles.wCaption}>Locked · Gasoline</p>
    </Card>
  );
}

export function WearWidget() {
  return (
    <Card accent={ACCENTS.wear} label="Color wear widget: Wednesday, wear green">
      <Eyebrow>Wednesday</Eyebrow>
      <div className={styles.wGrow} />
      <div className={styles.wWearToday}>
        <span className={styles.wSwatch} style={{ width: 44, height: 44, background: '#00A86B' }} aria-hidden="true" />
        <span className={styles.wWearName}>Green</span>
      </div>
      <div className={styles.wGrow} />
      <p className={styles.wCaption}>Budh · Mercury</p>
    </Card>
  );
}
