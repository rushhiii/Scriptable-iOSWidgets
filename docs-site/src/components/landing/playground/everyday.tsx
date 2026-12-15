import {
  AlarmClock,
  Calendar,
  CarFront,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSun,
  Gauge,
  Grid3x3,
  Lock,
  LockOpen,
  Shirt,
  Snowflake,
  Sun,
  Thermometer,
  type LucideIcon,
} from 'lucide-react';
import { ACCENTS } from '../WidgetPreviews';
import {
  Bar,
  Card,
  Chips,
  DAY_MS,
  Dots,
  Eyebrow,
  Grow,
  Hero,
  IconRight,
  LockBar,
  LockCircle,
  LockInline,
  LockRect,
  LockRing,
  Note,
  REPO_BLOB,
  Ring,
  Slider,
  Space,
  TextField,
  blank,
  clockText,
  comment,
  defineWidget,
  formatNumber,
  line,
  pct,
  startOfDay,
  styles,
  type Accent,
  type LockSlot,
  type WidgetProps,
} from './kit';

// ─────────────────────────────────────────────────────────────
// Time Progress: live, from your clock.
// ─────────────────────────────────────────────────────────────

type TimeMode = '' | 'day' | 'week' | 'weeknum' | 'weeknumdot' | 'month' | 'year' | 'alarm';
type TimeState = { mode: TimeMode; weekStartsMonday: boolean };
type Period = { label: string; progress: number; caption: string; short: string; done?: number; total?: number };

const ALARMS = ['9:00 PM', '5:30 AM'];

function periods(now: Date, weekStartsMonday: boolean) {
  const today = startOfDay(now);
  const t = now.getTime();
  const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

  const day: Period = {
    label: now.toLocaleDateString('en-US', { weekday: 'long' }),
    progress: (t - today.getTime()) / DAY_MS,
    caption: `${Math.floor((t - today.getTime()) / 3600000)}h of 24h passed`,
    short: 'Today',
  };

  const offset = weekStartsMonday ? (now.getDay() + 6) % 7 : now.getDay();
  const week: Period = {
    label: 'This week',
    progress: (t - (today.getTime() - offset * DAY_MS)) / (7 * DAY_MS),
    caption: `Day ${offset + 1} of 7`,
    short: 'This week',
  };

  const oneJan = new Date(now.getFullYear(), 0, 1);
  const weekNo = Math.min(52, Math.ceil((oneJan.getDay() + 1 + Math.floor((t - oneJan.getTime()) / DAY_MS)) / 7));
  const weeknum: Period = {
    label: `Week ${weekNo}`,
    progress: weekNo / 52,
    caption: `${weekNo} of 52 weeks`,
    short: `Week ${weekNo}`,
    done: weekNo,
    total: 52,
  };

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const dom = now.getDate();
  const month: Period = {
    label: now.toLocaleDateString('en-US', { month: 'long' }),
    progress: (dom - 1 + (t - today.getTime()) / DAY_MS) / daysInMonth,
    caption: `${dom} of ${daysInMonth} days`,
    short: 'This month',
    done: dom,
    total: daysInMonth,
  };

  const total = isLeap(now.getFullYear()) ? 366 : 365;
  const doy = Math.floor((today.getTime() - oneJan.getTime()) / DAY_MS) + 1;
  const year: Period = {
    label: String(now.getFullYear()),
    progress: (t - oneJan.getTime()) / (total * DAY_MS),
    caption: `${doy} of ${total} days`,
    short: 'This year',
    done: doy,
    total,
  };

  return { day, week, weeknum, month, year };
}

function nextAlarm(now: Date) {
  const today = startOfDay(now);
  return ALARMS.map((a) => {
    const [time, ampm = ''] = a.toUpperCase().split(' ');
    const [hRaw, m] = time.split(':').map(Number);
    let h = hRaw;
    if (ampm === 'PM' && h < 12) h += 12;
    if (ampm === 'AM' && h === 12) h = 0;
    const d = new Date(today);
    d.setHours(h, m || 0, 0, 0);
    if (d <= now) d.setDate(d.getDate() + 1);
    return d;
  }).sort((a, b) => a.getTime() - b.getTime())[0];
}

const TIME_ICONS: Partial<Record<TimeMode, LucideIcon>> = {
  day: Sun,
  week: Calendar,
  weeknum: Calendar,
  year: Calendar,
  month: Grid3x3,
  weeknumdot: Grid3x3,
};

function TimePreview({ family, state, now }: WidgetProps<TimeState>) {
  const info = periods(now, state.weekStartsMonday);
  const accent = ACCENTS.time;

  if (state.mode === '') {
    const list = [info.day, info.week, info.month, info.year];
    const small = family === 'small';
    return (
      <Card family={family} accent={accent} label="Time Progress: today, this week, this month and this year">
        {small ? null : (
          <>
            <Eyebrow right={now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}>
              Time progress
            </Eyebrow>
            <Grow />
          </>
        )}
        {list.map((p, i) => (
          <div key={p.short}>
            <div className={styles.wPeriodRow}>
              <span className={small ? styles.wPeriodName : styles.wPeriodNameMedium}>{p.short}</span>
              <span className={small ? styles.wPeriodPct : styles.wPeriodPctMedium}>{pct(p.progress)}%</span>
            </div>
            <Bar progress={p.progress} />
            {i < list.length - 1 ? <Space h={small ? 9 : 5} /> : null}
          </div>
        ))}
      </Card>
    );
  }

  if (state.mode === 'alarm') {
    const next = nextAlarm(now);
    const mins = Math.round((next.getTime() - now.getTime()) / 60000);
    const [clock, ampm] = clockText(next).split(' ');
    return (
      <Card family={family} accent={accent} label={`Time Progress: next alarm at ${clock} ${ampm}`}>
        <Eyebrow right={<IconRight icon={AlarmClock} />}>Next alarm</Eyebrow>
        <Grow />
        <Hero value={clock} unit={ampm} />
        <p className={styles.wCaption}>{`in ${Math.floor(mins / 60)}h ${mins % 60}m`}</p>
        {family !== 'small' ? (
          <>
            <Space h={8} />
            <p className={styles.wCaption}>All alarms: {ALARMS.join(' · ')}</p>
          </>
        ) : null}
      </Card>
    );
  }

  const p = info[state.mode === 'weeknumdot' ? 'weeknum' : state.mode];
  const Icon = TIME_ICONS[state.mode] ?? Calendar;
  const yearDots = state.mode === 'year' && family === 'large';
  const label = `Time Progress: ${p.label}, ${pct(p.progress)} percent`;

  if (state.mode === 'month' || state.mode === 'weeknumdot' || yearDots) {
    const weeks = state.mode === 'weeknumdot';
    const small = family === 'small';
    return (
      <Card family={family} accent={accent} label={label}>
        <Eyebrow right={<IconRight icon={Grid3x3} />}>{p.label}</Eyebrow>
        <Grow />
        <Dots
          count={p.total ?? 0}
          done={p.done ?? 0}
          columns={yearDots ? 24 : small ? (weeks ? 13 : 11) : weeks ? 26 : 16}
          size={yearDots ? 8 : small ? (weeks ? 6 : 7.5) : weeks ? 7.5 : 10}
          gap={yearDots ? 4.6 : small ? (weeks ? 4 : 4.5) : weeks ? 4.5 : 5.5}
        />
        <Grow />
        {small ? (
          <>
            <Hero value={String(pct(p.progress))} unit="%" long />
            <p className={styles.wCaption}>{p.caption}</p>
          </>
        ) : (
          <div className={styles.wHeroRow}>
            <Hero value={String(pct(p.progress))} unit="%" long />
            <p className={styles.wCaption}>{p.caption}</p>
          </div>
        )}
      </Card>
    );
  }

  if (state.mode === 'year' && family === 'medium') {
    return (
      <Card family="medium" accent={accent} label={label}>
        <Eyebrow right={<IconRight icon={Calendar} />}>{p.label}</Eyebrow>
        <Grow />
        <Hero value={String(pct(p.progress))} unit="%" />
        <Space h={8} />
        <Bar progress={p.progress} height={6} />
        <Space h={8} />
        <p className={styles.wCaption}>{p.caption}</p>
      </Card>
    );
  }

  if (family === 'small') {
    return (
      <Card family="small" accent={accent} label={label}>
        <Eyebrow right={<Ring progress={p.progress} />}>{p.label}</Eyebrow>
        <Grow />
        <Hero value={String(pct(p.progress))} unit="%" />
        <p className={styles.wCaption}>{p.caption}</p>
      </Card>
    );
  }
  const large = family === 'large';
  return (
    <Card family={family} accent={accent} label={label}>
      <Eyebrow right={<IconRight icon={Icon} />}>{p.label}</Eyebrow>
      <div className={styles.wSplitRing}>
        <div>
          <Hero value={String(pct(p.progress))} unit="%" />
          <p className={styles.wCaption}>{p.caption}</p>
        </div>
        <Ring progress={p.progress} size={large ? 150 : 96} stroke={large ? 16 : 11} />
      </div>
    </Card>
  );
}

// The script's Lock Screen: the mode's period (the year when there's no
// mode), or the next alarm.
function TimeLock({ slot, state, now }: WidgetProps<TimeState> & { slot: LockSlot }) {
  if (state.mode === 'alarm') {
    const next = nextAlarm(now);
    const mins = Math.round((next.getTime() - now.getTime()) / 60000);
    const [clock, ampm] = clockText(next).split(' ');
    const until = `in ${Math.floor(mins / 60)}h ${mins % 60}m`;
    if (slot === 'inline') return <LockInline icon={AlarmClock}>{`${clock} ${ampm} · ${until}`}</LockInline>;
    if (slot === 'circular')
      return (
        <LockCircle label={`Next alarm ${clock} ${ampm}`}>
          <AlarmClock size={14} strokeWidth={2.4} aria-hidden="true" />
          <span className={styles.lkBody}>{clock}</span>
        </LockCircle>
      );
    return (
      <LockRect label={`Next alarm ${clock} ${ampm}`}>
        <AlarmClock size={14} strokeWidth={2.4} aria-hidden="true" />
        <span className={styles.lkBig}>{clock}</span>
        <span className={styles.lkSmall}>{`${ampm} · ${until}`}</span>
      </LockRect>
    );
  }
  const all = periods(now, state.weekStartsMonday);
  const p = state.mode === '' ? all.year : all[state.mode === 'weeknumdot' ? 'weeknum' : state.mode];
  if (slot === 'inline') return <LockInline>{`${p.label} · ${pct(p.progress)}%`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`${p.label}, ${pct(p.progress)} percent`}>
        <LockRing progress={p.progress}>
          <span className={styles.lkBody}>{pct(p.progress)}%</span>
        </LockRing>
      </LockCircle>
    );
  return (
    <LockRect label={`${p.label}, ${pct(p.progress)} percent`}>
      <span className={styles.lkEyebrow}>{p.label}</span>
      <span className={styles.lkBig}>{pct(p.progress)}%</span>
      <LockBar progress={p.progress} />
    </LockRect>
  );
}

function TimeControls({ state, setState }: WidgetProps<TimeState>) {
  return (
    <>
      <Chips
        label="Mode"
        value={state.mode}
        options={[
          { value: '', label: 'All four' },
          { value: 'day', label: 'day' },
          { value: 'week', label: 'week' },
          { value: 'month', label: 'month' },
          { value: 'year', label: 'year' },
          { value: 'weeknum', label: 'weeknum' },
          { value: 'weeknumdot', label: 'weeknumdot' },
          { value: 'alarm', label: 'alarm' },
        ]}
        onChange={(mode) => setState({ ...state, mode })}
      />
      <Chips
        label="Weeks start on"
        value={state.weekStartsMonday ? 'mon' : 'sun'}
        options={[
          { value: 'mon', label: 'Monday' },
          { value: 'sun', label: 'Sunday' },
        ]}
        onChange={(v) => setState({ ...state, weekStartsMonday: v === 'mon' })}
      />
      <Note>Live: these numbers come from your own clock, like the widget&apos;s do.</Note>
    </>
  );
}

export const timeProgress = defineWidget<TimeState>({
  id: 'time-progress',
  name: 'Time Progress',
  group: 'No setup',
  accent: ACCENTS.time,
  file: 'ModularTimeProgress.js',
  path: `${REPO_BLOB}/TimeProgress%20Widget/ModularTimeProgress.js`,
  guide: '/docs/widgets/time-progress-widget',
  initial: { mode: 'day', weekStartsMonday: true },
  families: ['small', 'medium', 'large'],
  Preview: TimePreview,
  Lock: TimeLock,
  Controls: TimeControls,
  parameter: (s) => s.mode,
  code: (s) => [
    comment('// Settings at the top of the script'),
    line(`const ALARMS = ["9:00 PM", "5:30 AM"];`),
    line(`const WEEK_STARTS_MONDAY = ${s.weekStartsMonday};`),
    blank,
    comment('// The parameter picks the mode'),
    line('const mode = (args.widgetParameter || "").trim().toLowerCase();'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Weather
// ─────────────────────────────────────────────────────────────

type Condition = 'clear sky' | 'few clouds' | 'overcast clouds' | 'light rain' | 'snow' | 'thunderstorm';
type WeatherState = { condition: Condition; tempC: number; imperial: boolean; city: string };

const CONDITIONS: { id: Condition; icon: LucideIcon; humidity: number; wind: number }[] = [
  { id: 'clear sky', icon: Sun, humidity: 41, wind: 3.1 },
  { id: 'few clouds', icon: CloudSun, humidity: 52, wind: 4.6 },
  { id: 'overcast clouds', icon: Cloud, humidity: 66, wind: 5.2 },
  { id: 'light rain', icon: CloudRain, humidity: 84, wind: 6.4 },
  { id: 'snow', icon: Snowflake, humidity: 78, wind: 5.8 },
  { id: 'thunderstorm', icon: CloudLightning, humidity: 89, wind: 9.3 },
];

const toUnit = (c: number, imperial: boolean) => Math.round(imperial ? (c * 9) / 5 + 32 : c);

function WeatherPreview({ family, state, now }: WidgetProps<WeatherState>) {
  const cond = CONDITIONS.find((c) => c.id === state.condition) ?? CONDITIONS[0];
  const t = (c: number) => toUnit(c, state.imperial);
  const temp = t(state.tempC);
  const feels = t(state.tempC - (cond.wind > 5 ? 3 : 1));
  const wind = state.imperial ? `${Math.round(cond.wind * 2.237)} mph` : `${Math.round(cond.wind * 3.6)} km/h`;
  const sentence = (
    <p className={`${styles.wSentence} ${family === 'medium' ? styles.wSentenceMedium : family === 'large' ? styles.wSentenceLarge : ''}`}>
      <span className={styles.wMuted}>It&apos;s</span> {temp}° <span className={styles.wMuted}>now. Will be</span>{' '}
      {state.condition}.
    </p>
  );
  return (
    <Card family={family} accent={ACCENTS.weather} label={`Weather: It's ${temp} degrees now. Will be ${state.condition}.`}>
      <Eyebrow right={<IconRight icon={cond.icon} size={14} />}>{state.city || 'Toronto'}</Eyebrow>
      <Grow />
      {family === 'small' ? (
        sentence
      ) : (
        <div className={`${styles.wWeatherRow} ${family === 'large' ? styles.wWeatherStack : ''}`}>
          <div className={styles.wWeatherLeft}>{sentence}</div>
          <dl className={styles.wDetails}>
            <div>
              <dt>High · low</dt>
              <dd>
                {t(state.tempC + 3)}° · {t(state.tempC - 5)}°
              </dd>
            </div>
            <div>
              <dt>Humidity</dt>
              <dd>{cond.humidity}%</dd>
            </div>
            <div>
              <dt>Wind</dt>
              <dd>{wind}</dd>
            </div>
          </dl>
        </div>
      )}
      <Grow />
      <p className={styles.wCaption}>
        Feels like {feels}° · {clockText(now)}
      </p>
    </Card>
  );
}

function weatherNow(state: WeatherState) {
  const cond = CONDITIONS.find((c) => c.id === state.condition) ?? CONDITIONS[0];
  const t = (c: number) => toUnit(c, state.imperial);
  return { cond, temp: t(state.tempC), feels: t(state.tempC - (cond.wind > 5 ? 3 : 1)), city: state.city || 'Toronto' };
}

function WeatherLock({ slot, state }: WidgetProps<WeatherState> & { slot: LockSlot }) {
  const { cond, temp, feels, city } = weatherNow(state);
  if (slot === 'inline') return <LockInline>{`${city} ${temp}° · ${state.condition}`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`${temp} degrees, ${state.condition}`}>
        <cond.icon size={16} strokeWidth={2.4} aria-hidden="true" />
        <span className={styles.lkBig}>{temp}°</span>
      </LockCircle>
    );
  return (
    <LockRect label={`${city}: ${temp} degrees, ${state.condition}`}>
      <span className={styles.lkEyebrow}>{city}</span>
      <span className={styles.lkTitle}>{`${temp}° · ${state.condition}`}</span>
      <span className={styles.lkSmall}>Feels like {feels}°</span>
    </LockRect>
  );
}

function WeatherControls({ state, setState }: WidgetProps<WeatherState>) {
  return (
    <>
      <Chips
        label="Sample weather"
        value={state.condition}
        options={CONDITIONS.map((c) => ({ value: c.id, label: c.id }))}
        onChange={(condition) => setState({ ...state, condition })}
      />
      <Slider
        label="Temperature"
        value={state.tempC}
        min={-25}
        max={42}
        display={`${toUnit(state.tempC, state.imperial)}°${state.imperial ? 'F' : 'C'}`}
        onChange={(tempC) => setState({ ...state, tempC })}
      />
      <Chips
        label="WEATHER_UNITS"
        value={state.imperial ? 'imperial' : 'metric'}
        options={[
          { value: 'metric', label: 'metric' },
          { value: 'imperial', label: 'imperial' },
        ]}
        onChange={(v) => setState({ ...state, imperial: v === 'imperial' })}
      />
      <TextField label="City (the widget uses your location)" value={state.city} onChange={(city) => setState({ ...state, city })} />
    </>
  );
}

export const weather = defineWidget<WeatherState>({
  id: 'weather',
  name: 'Weather',
  group: 'Free API key',
  accent: ACCENTS.weather,
  file: 'MinimalWeather.js',
  path: `${REPO_BLOB}/Weather%20Widget/MinimalWeather.js`,
  guide: '/docs/widgets/weather-widget',
  initial: { condition: 'few clouds', tempC: 18, imperial: false, city: 'Toronto' },
  families: ['small', 'medium', 'large'],
  Preview: WeatherPreview,
  Lock: WeatherLock,
  Controls: WeatherControls,
  parameter: () => '',
  code: (s) => [
    comment('// Run once in Scriptable to save your free OpenWeather key'),
    line('Keychain.set("openweather_api_key", "YOUR_FREE_API_KEY");'),
    blank,
    comment('// Settings at the top of the script'),
    line(`const WEATHER_UNITS = "${s.imperial ? 'imperial' : 'metric'}";`),
    line('const REFRESH_MINUTES = 30;'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Air quality
// ─────────────────────────────────────────────────────────────

type AqiState = { temp: boolean; aqi: number; tempC: number };

const AQI_LEVELS = [
  { threshold: 300, label: 'Hazardous', dark: '#E0457B', light: '#9B1C3E' },
  { threshold: 200, label: 'Very Unhealthy', dark: '#BF5AF2', light: '#8944AB' },
  { threshold: 150, label: 'Unhealthy', dark: '#FF453A', light: '#D70015' },
  { threshold: 100, label: 'Unhealthy for Sensitive Groups', dark: '#FF9F0A', light: '#C93400' },
  { threshold: 50, label: 'Moderate', dark: '#FFD60A', light: '#A05A00' },
  { threshold: -20, label: 'Good', dark: '#30D158', light: '#248A3D' },
];

// US EPA breakpoints, run backwards to give the sample a matching PM2.5 reading.
const PM_BREAKPOINTS = [
  [0, 50, 0, 12],
  [51, 100, 12.1, 35.4],
  [101, 150, 35.5, 55.4],
  [151, 200, 55.5, 150.4],
  [201, 300, 150.5, 250.4],
  [301, 400, 250.5, 350.4],
];

function pmFor(aqi: number) {
  const [il, ih, bl, bh] = PM_BREAKPOINTS.find(([, hi]) => aqi <= hi) ?? PM_BREAKPOINTS[PM_BREAKPOINTS.length - 1];
  return Math.round((((aqi - il) * (bh - bl)) / (ih - il) + bl) * 10) / 10;
}

function tempAccent(c: number): Accent {
  if (c >= 35) return { dark: '#FF453A', light: '#D70015' };
  if (c >= 25) return { dark: '#FF9F0A', light: '#C93400' };
  if (c >= 15) return { dark: '#40C8E0', light: '#0071A4' };
  return { dark: '#64D2FF', light: '#0040DD' };
}

function AqiPreview({ family, state, now }: WidgetProps<AqiState>) {
  if (state.temp) {
    const high = state.tempC + 3;
    const low = state.tempC - 5;
    return (
      <Card family={family} accent={tempAccent(state.tempC)} label={`Temperature in Toronto: ${state.tempC} degrees`}>
        <Eyebrow right={<IconRight icon={Thermometer} />}>Toronto</Eyebrow>
        <Grow />
        <Hero value={`${state.tempC}°`} />
        <p className={styles.wBody}>
          H {high}° · L {low}° · {high - low}° range
        </p>
        <Space h={4} />
        <p className={styles.wCaption}>
          Feels like {state.tempC - 1}° · {clockText(now)}
        </p>
      </Card>
    );
  }
  const level = AQI_LEVELS.find((l) => state.aqi > l.threshold) ?? AQI_LEVELS[AQI_LEVELS.length - 1];
  const shortLabel = level.label === 'Unhealthy for Sensitive Groups' ? 'Unhealthy for some' : level.label;
  const pm = pmFor(state.aqi);
  return (
    <Card family={family} accent={level} label={`Air quality ${state.aqi}, ${level.label}`}>
      <Eyebrow muted right={<IconRight icon={Gauge} size={14} />}>
        Air quality
      </Eyebrow>
      <Grow />
      <Hero value={String(state.aqi)} unit={family === 'small' ? shortLabel : level.label} unitAccent />
      {family === 'medium' ? (
        <p className={styles.wBody}>
          PM2.5 {pm} · PM10 {Math.round(pm * 16) / 10}
        </p>
      ) : null}
      <Space h={4} />
      <p className={styles.wCaption}>{family === 'small' ? `PM2.5 ${pm} · Toronto` : `Toronto · ${clockText(now)}`}</p>
    </Card>
  );
}

function AqiLock({ slot, state }: WidgetProps<AqiState> & { slot: LockSlot }) {
  if (state.temp) {
    const high = state.tempC + 3;
    const low = state.tempC - 5;
    if (slot === 'inline') return <LockInline>{`Toronto ${state.tempC}° · H ${high}° L ${low}°`}</LockInline>;
    if (slot === 'circular')
      return (
        <LockCircle label={`${state.tempC} degrees`}>
          <span className={styles.lkBig}>{state.tempC}°</span>
          <span className={styles.lkTiny}>{`${low}° ${high}°`}</span>
        </LockCircle>
      );
    return (
      <LockRect label={`Toronto ${state.tempC} degrees`}>
        <span className={styles.lkEyebrow}>Toronto</span>
        <span className={styles.lkBig}>{state.tempC}°</span>
        <span className={styles.lkSmall}>{`H ${high}° · L ${low}°`}</span>
      </LockRect>
    );
  }
  const level = AQI_LEVELS.find((l) => state.aqi > l.threshold) ?? AQI_LEVELS[AQI_LEVELS.length - 1];
  const shortLabel = level.label === 'Unhealthy for Sensitive Groups' ? 'Unhealthy for some' : level.label;
  if (slot === 'inline') return <LockInline>{`AQI ${state.aqi} · ${shortLabel}`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`Air quality ${state.aqi}`}>
        <span className={styles.lkTiny}>AQI</span>
        <span className={styles.lkBig}>{state.aqi}</span>
      </LockCircle>
    );
  return (
    <LockRect label={`Air quality ${state.aqi}, ${level.label}`}>
      <span className={styles.lkEyebrow}>Air quality</span>
      <span className={styles.lkTitle}>{`${state.aqi} · ${shortLabel}`}</span>
      <span className={styles.lkSmall}>{`PM2.5 ${pmFor(state.aqi)} · Toronto`}</span>
    </LockRect>
  );
}

function AqiControls({ state, setState }: WidgetProps<AqiState>) {
  return (
    <>
      <Chips
        label="Shows"
        value={state.temp ? 'temp' : ''}
        options={[
          { value: '', label: 'Air quality' },
          { value: 'temp', label: 'temp' },
        ]}
        onChange={(v) => setState({ ...state, temp: v === 'temp' })}
      />
      {state.temp ? (
        <Slider
          label="Sample temperature"
          value={state.tempC}
          min={-25}
          max={42}
          display={`${state.tempC}°C`}
          onChange={(tempC) => setState({ ...state, tempC })}
        />
      ) : (
        <Slider
          label="Sample AQI"
          value={state.aqi}
          min={0}
          max={350}
          display={String(state.aqi)}
          onChange={(aqi) => setState({ ...state, aqi })}
        />
      )}
      <Note>
        {state.temp
          ? 'The accent follows the temperature: blue, teal, orange, then red from 35°.'
          : 'Drag it: the accent follows the US EPA level, from green for Good to maroon for Hazardous.'}
      </Note>
    </>
  );
}

export const airQuality = defineWidget<AqiState>({
  id: 'aqi',
  name: 'Air Quality',
  group: 'Free API key',
  accent: ACCENTS.aqi,
  file: 'OpenWeatherAQI.js',
  path: `${REPO_BLOB}/AQI%20Widget/OpenWeatherAQI.js`,
  guide: '/docs/widgets/aqi-widget',
  initial: { temp: false, aqi: 42, tempC: 24 },
  Preview: AqiPreview,
  Lock: AqiLock,
  Controls: AqiControls,
  parameter: (s) => (s.temp ? 'temp' : ''),
  code: () => [
    comment('// Uses the same OpenWeather key as the Weather widget'),
    line('Keychain.set("openweather_api_key", "YOUR_FREE_API_KEY");'),
    blank,
    comment('// Settings at the top of the script'),
    line('const REFRESH_MINUTES = 30;'),
    comment('// Add "dark" or "light" to the parameter to fix the look'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Birthday
// ─────────────────────────────────────────────────────────────

function BirthdayPreview({ family, state, now }: WidgetProps<string>) {
  const [rawName = '', rawDate = ''] = (state.trim() || 'Sam, Jan 1 2000').split(',').map((s) => s.trim());
  const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : 'Me';
  const birth = new Date(rawDate);
  const accent = ACCENTS.birthday;

  if (Number.isNaN(birth.getTime())) {
    return (
      <Card family={family} accent={accent} label="Birthday widget: can't read the date">
        <Eyebrow>Birthday</Eyebrow>
        <Grow />
        <p className={styles.wErrorTitle}>Can&apos;t read the date</p>
        <Space h={4} />
        <p className={styles.wCaptionWrap}>Set the parameter to &quot;Name, Jan 1 2000&quot;</p>
      </Card>
    );
  }

  const today = startOfDay(now);
  const birthday = startOfDay(birth);
  const next = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  const daysTo = Math.round((next.getTime() - today.getTime()) / DAY_MS);
  const last = new Date(next.getFullYear() - 1, next.getMonth(), next.getDate());
  const yearProgress = (today.getTime() - last.getTime()) / (next.getTime() - last.getTime());
  const daysLived = Math.floor((today.getTime() - birthday.getTime()) / DAY_MS);
  const years = (daysLived / 365.25).toFixed(1);
  const lifeShare = Math.min(100, Math.round((daysLived / (80 * 365.25)) * 100));
  const nextText = daysTo === 0 ? 'Happy birthday!' : `Next birthday in ${daysTo} day${daysTo === 1 ? '' : 's'}`;

  return (
    <Card family={family} accent={accent} label={`Birthday: ${name} is ${years} years old. ${nextText}`}>
      <Eyebrow right={<Ring progress={yearProgress} />}>{`${name}'s life`}</Eyebrow>
      <Grow />
      {family === 'small' ? (
        <>
          <Hero value={years} unit="yrs" />
          <Space h={4} />
          <p className={styles.wCaptionWrap}>{nextText}</p>
        </>
      ) : (
        <div className={styles.wHeroRow}>
          <div>
            <Hero value={years} unit="yrs" />
            <p className={styles.wCaption}>{nextText}</p>
          </div>
          <div className={styles.wStats}>
            <p>
              <strong>{formatNumber(daysLived)}</strong>
              <span>days lived</span>
            </p>
            <p>
              <strong>{lifeShare}%</strong>
              <span>of 80 years</span>
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}

// The Lock Screen versions, from the script's accessory branches.
function BirthdayLock({ slot, state, now }: WidgetProps<string> & { slot: LockSlot }) {
  const [rawName = '', rawDate = ''] = (state.trim() || 'Sam, Jan 1 2000').split(',').map((s) => s.trim());
  const name = rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : 'Me';
  const birth = new Date(rawDate);
  if (Number.isNaN(birth.getTime())) {
    if (slot === 'inline') return <LockInline>Set a birthday</LockInline>;
    if (slot === 'circular')
      return (
        <LockCircle label="Set a birthday">
          <span className={styles.lkSmall}>Set a birthday</span>
        </LockCircle>
      );
    return (
      <LockRect label="Set a birthday">
        <span className={styles.lkSmall}>Set a birthday</span>
      </LockRect>
    );
  }
  const today = startOfDay(now);
  const birthday = startOfDay(birth);
  const next = new Date(today.getFullYear(), birthday.getMonth(), birthday.getDate());
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  const daysTo = Math.round((next.getTime() - today.getTime()) / DAY_MS);
  const last = new Date(next.getFullYear() - 1, next.getMonth(), next.getDate());
  const yearProgress = (today.getTime() - last.getTime()) / (next.getTime() - last.getTime());
  const years = (Math.floor((today.getTime() - birthday.getTime()) / DAY_MS) / 365.25).toFixed(1);
  const nextText = daysTo === 0 ? 'Happy birthday!' : `Next birthday in ${daysTo} day${daysTo === 1 ? '' : 's'}`;
  if (slot === 'inline') return <LockInline>{`${name} · ${years} yrs`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`${name} is ${years} years old`}>
        <LockRing progress={yearProgress}>
          <span className={styles.lkBody}>{years}</span>
        </LockRing>
      </LockCircle>
    );
  return (
    <LockRect label={`${name} is ${years} years old. ${nextText}`}>
      <span className={styles.lkEyebrow}>{`${name}'s life`}</span>
      <span className={styles.lkBig}>{years} yrs</span>
      <span className={styles.lkSmall}>{nextText}</span>
    </LockRect>
  );
}

function BirthdayControls({ state, setState }: WidgetProps<string>) {
  return (
    <>
      <TextField label="Name and birthday" value={state} placeholder="Sam, Jan 1 2000" onChange={setState} />
      <Chips
        label="Try"
        value={state}
        options={[
          { value: 'Sam, Jan 1 2000', label: 'Sam' },
          { value: 'mom, Nov 8 1971', label: 'mom' },
          { value: 'Leo, Aug 14 2019', label: 'Leo' },
        ]}
        onChange={setState}
      />
      <Note>
        The format is <code>Name, Mon DD YYYY</code>. Type your own, or break it to see the message the widget shows.
      </Note>
    </>
  );
}

export const birthday = defineWidget<string>({
  id: 'birthday',
  name: 'Birthday',
  group: 'No setup',
  accent: ACCENTS.birthday,
  file: 'HowOldmi.js',
  path: `${REPO_BLOB}/Birthday%20Widget/HowOldmi.js`,
  guide: '/docs/widgets/birthday-widget',
  initial: 'Sam, Jan 1 2000',
  Preview: BirthdayPreview,
  Controls: BirthdayControls,
  Lock: BirthdayLock,
  parameter: (s) => s.trim(),
  code: () => [
    comment('// Settings at the top of the script'),
    line('const DEFAULT_PARAM = "Sam, Jan 1 2000";'),
    line('const LIFE_EXPECTANCY_YEARS = 80;'),
    blank,
    comment('// One widget per person, each with its own parameter'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Color Wear (Hindu color of the day)
// ─────────────────────────────────────────────────────────────

// The same table as the script, with the reasons the large size shows.
const DAYS = [
  { day: 'Sunday', colorName: 'Red', color: '#FF0000', ruler: 'Surya · Sun', reason: 'Red symbolizes energy, vitality, and power. It is associated with Surya (the Sun God), promoting leadership, strength, and the dispelling of negativity.' },
  { day: 'Monday', colorName: 'White', color: '#FFFFFF', ruler: 'Chandra · Moon', reason: 'White stands for peace, purity, and calmness. Monday is sacred to Lord Shiva, and wearing white invites mental clarity, emotional healing, and spiritual focus.' },
  { day: 'Tuesday', colorName: 'Orange-Red', color: '#FF4500', ruler: 'Mangal · Mars', reason: 'Orange-Red embodies strength, passion, and courage. Tuesday is linked to Lord Hanuman, encouraging fearlessness, perseverance, and active energy.' },
  { day: 'Wednesday', colorName: 'Green', color: '#00A86B', ruler: 'Budh · Mercury', reason: 'Green represents growth, prosperity, and renewal. Wednesday is ruled by Mercury (Budh), supporting wisdom, communication skills, and balanced thinking.' },
  { day: 'Thursday', colorName: 'Yellow', color: '#FFD700', ruler: 'Guru · Jupiter', reason: 'Yellow signifies knowledge, learning, and positivity. Thursday, governed by Jupiter (Guru), promotes wisdom, wealth, and spiritual development.' },
  { day: 'Friday', colorName: 'Light Blue', color: '#87CEFA', ruler: 'Shukra · Venus', reason: 'Light Blue represents devotion, harmony, and beauty. Fridays are associated with Goddess Durga and Venus (Shukra), nurturing relationships, love, and creativity.' },
  { day: 'Saturday', colorName: 'Black', color: '#000000', ruler: 'Shani · Saturn', reason: 'Black symbolizes protection, discipline, and endurance. Saturday belongs to Shani (Saturn), wearing black helps absorb negativity and strengthen resilience.' },
];

// The eyebrow is in the day's color, unless it would vanish into the card.
function dayAccent(hex: string): Accent {
  const n = parseInt(hex.slice(1), 16);
  const lum = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
  return { light: lum > 0.75 ? '#6C6C70' : hex, dark: lum < 0.2 ? '#98989F' : hex };
}

type WearState = { day: number | null };

function Swatch({ color, size }: { color: string; size: number }) {
  return <span className={styles.wSwatch} style={{ width: size, height: size, background: color }} aria-hidden="true" />;
}

function WeekList({ index }: { index: number }) {
  return (
    <ul className={styles.wWeek}>
      {Array.from({ length: 7 }, (_, i) => {
        const d = DAYS[(index + i) % 7];
        return (
          <li key={d.day} data-today={i === 0}>
            <Swatch color={d.color} size={10} />
            <span className={styles.wWeekDay}>{d.day.slice(0, 3)}</span>
            <span>{d.colorName}</span>
          </li>
        );
      })}
    </ul>
  );
}

function WearPreview({ family, state, now }: WidgetProps<WearState>) {
  const index = state.day ?? now.getDay();
  const today = DAYS[index];
  if (family === 'large') {
    return (
      <Card family={family} accent={dayAccent(today.color)} label={`${today.day}: wear ${today.colorName}. ${today.reason}`}>
        <Eyebrow>{today.day}</Eyebrow>
        <Space h={12} />
        <div className={styles.wWearToday}>
          <Swatch color={today.color} size={44} />
          <span className={styles.wWearName}>{today.colorName}</span>
        </div>
        <Space h={8} />
        <p className={styles.wCaption}>{today.ruler}</p>
        <Space h={12} />
        <p className={styles.wWearReason}>{today.reason}</p>
        <Grow />
        <WeekList index={index} />
      </Card>
    );
  }
  return (
    <Card family={family} accent={dayAccent(today.color)} label={`${today.day}: wear ${today.colorName}`}>
      <div className={styles.wWearRow}>
        <div className={styles.wWearLeft}>
          <Eyebrow>{today.day}</Eyebrow>
          <Grow />
          <div className={styles.wWearToday}>
            <Swatch color={today.color} size={family === 'small' ? 44 : 36} />
            <span className={family === 'small' ? styles.wWearName : styles.wWearNameMedium}>{today.colorName}</span>
          </div>
          <Grow />
          <p className={styles.wCaption}>{today.ruler}</p>
        </div>
        {family === 'medium' ? <WeekList index={index} /> : null}
      </div>
    </Card>
  );
}

function WearLock({ slot, state, now }: WidgetProps<WearState> & { slot: LockSlot }) {
  const today = DAYS[state.day ?? now.getDay()];
  if (slot === 'inline') return <LockInline>{`${today.day} · wear ${today.colorName}`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`Wear ${today.colorName} today`}>
        <Shirt size={18} strokeWidth={2.4} fill="currentColor" aria-hidden="true" />
        <span className={styles.lkSmall}>{today.colorName}</span>
      </LockCircle>
    );
  return (
    <LockRect label={`${today.day}: wear ${today.colorName}`}>
      <span className={styles.lkEyebrow}>{today.day}</span>
      <span className={styles.lkBig}>{today.colorName}</span>
      <span className={styles.lkSmall}>{today.ruler}</span>
    </LockRect>
  );
}

function WearControls({ state, setState, now }: WidgetProps<WearState>) {
  return (
    <>
      <Chips
        label="Day"
        value={String(state.day ?? now.getDay())}
        options={DAYS.map((d, i) => ({ value: String(i), label: d.day.slice(0, 3) }))}
        onChange={(v) => setState({ day: Number(v) })}
      />
      <Note>It starts on today. The widget changes color just after midnight, on its own.</Note>
    </>
  );
}

export const colorWear = defineWidget<WearState>({
  id: 'color-wear',
  name: 'Color Wear',
  group: 'No setup',
  accent: ACCENTS.wear,
  file: 'WearClrAccHindu.js',
  path: `${REPO_BLOB}/HinduClrWear%20Widget/WearClrAccHindu.js`,
  guide: '/docs/widgets/hindu-color-wear-widget',
  initial: { day: null },
  Preview: WearPreview,
  Controls: WearControls,
  families: ['small', 'medium', 'large'],
  Lock: WearLock,
  parameter: () => '',
  code: () => [
    comment('// One entry per day; edit the colors if your tradition differs'),
    line('const DAYS = ['),
    line('  { day: "Sunday", colorName: "Red", color: "#FF0000", ruler: "Surya · Sun" },'),
    line('  { day: "Monday", colorName: "White", color: "#FFFFFF", ruler: "Chandra · Moon" },'),
    comment('  // …and so on to Saturday'),
    line('];'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Car (Toyota)
// ─────────────────────────────────────────────────────────────

type CarState = { model: string; year: number; mileage: number; unit: 'mi' | 'km'; fuel: string; locked: boolean };

const MODELS = [
  { model: 'Corolla', year: 2020 },
  { model: 'RAV4', year: 2023 },
  { model: 'Prius', year: 2024 },
];

function CarPreview({ family, state }: WidgetProps<CarState>) {
  const status = state.locked ? 'Locked' : 'Unlocked';
  const mileage = formatNumber(state.mileage);
  return (
    <Card family={family} accent={ACCENTS.car} label={`Toyota ${state.model}: ${mileage} ${state.unit}, ${status}`}>
      <Eyebrow right={<IconRight icon={state.locked ? Lock : LockOpen} />}>Toyota</Eyebrow>
      {family === 'large' ? (
        // The script shows a photo of the car here, from CAR.imageURL.
        <div className={styles.wCarPhoto} aria-hidden="true">
          <CarFront size={92} strokeWidth={1.3} />
        </div>
      ) : null}
      <Grow />
      {family === 'large' ? (
        <>
          <p className={styles.wTitle}>
            {state.model} {state.year}
          </p>
          <Hero value={mileage} unit={state.unit} />
          <Space h={12} />
          <dl className={styles.wDetailsRow}>
            <div>
              <dt>Year</dt>
              <dd>{state.year}</dd>
            </div>
            <div>
              <dt>Fuel</dt>
              <dd>{state.fuel}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status}</dd>
            </div>
          </dl>
        </>
      ) : family === 'small' ? (
        <>
          <p className={styles.wTitle}>
            {state.model} {state.year}
          </p>
          <Hero value={mileage} unit={state.unit} long />
          <Space h={4} />
          <p className={styles.wCaption}>
            {status} · {state.fuel}
          </p>
        </>
      ) : (
        <div className={styles.wHeroRow}>
          <div>
            <p className={styles.wTitle}>
              {state.model} {state.year}
            </p>
            <Hero value={mileage} unit={state.unit} long />
          </div>
          <dl className={styles.wDetails}>
            <div>
              <dt>Fuel</dt>
              <dd>{state.fuel}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{status}</dd>
            </div>
          </dl>
        </div>
      )}
    </Card>
  );
}

function CarLock({ slot, state }: WidgetProps<CarState> & { slot: LockSlot }) {
  const status = state.locked ? 'Locked' : 'Unlocked';
  const mileage = formatNumber(state.mileage);
  if (slot === 'inline') return <LockInline>{`${state.model} · ${mileage} ${state.unit} · ${status}`}</LockInline>;
  if (slot === 'circular') {
    const Icon = state.locked ? Lock : LockOpen;
    return (
      <LockCircle label={status}>
        <Icon size={22} strokeWidth={2.4} aria-hidden="true" />
      </LockCircle>
    );
  }
  return (
    <LockRect label={`Toyota ${state.model}: ${mileage} ${state.unit}, ${status}`}>
      <span className={styles.lkEyebrow}>{`Toyota ${state.model}`}</span>
      <span className={styles.lkBig}>{`${mileage} ${state.unit}`}</span>
      <span className={styles.lkSmall}>{`${status} · ${state.fuel}`}</span>
    </LockRect>
  );
}

function CarControls({ state, setState }: WidgetProps<CarState>) {
  return (
    <>
      <Chips
        label="Car"
        value={state.model}
        options={MODELS.map((m) => ({ value: m.model, label: `${m.model} ${m.year}` }))}
        onChange={(model) => setState({ ...state, model, year: MODELS.find((m) => m.model === model)?.year ?? state.year })}
      />
      <Slider
        label="Mileage"
        value={state.mileage}
        min={0}
        max={150000}
        step={250}
        display={`${formatNumber(state.mileage)} ${state.unit}`}
        onChange={(mileage) => setState({ ...state, mileage })}
      />
      <Chips
        label="Status"
        value={state.locked ? 'Locked' : 'Unlocked'}
        options={[
          { value: 'Locked', label: 'Locked' },
          { value: 'Unlocked', label: 'Unlocked' },
        ]}
        onChange={(v) => setState({ ...state, locked: v === 'Locked' })}
      />
      <Chips
        label="Fuel and unit"
        value={`${state.fuel}|${state.unit}`}
        options={[
          { value: 'Gasoline|mi', label: 'Gasoline · mi' },
          { value: 'Hybrid|km', label: 'Hybrid · km' },
          { value: 'Electric|km', label: 'Electric · km' },
        ]}
        onChange={(v) => {
          const [fuel, unit] = v.split('|');
          setState({ ...state, fuel, unit: unit as CarState['unit'] });
        }}
      />
      <Note>The widget doesn&apos;t talk to your car: you type these values into the script.</Note>
    </>
  );
}

export const car = defineWidget<CarState>({
  id: 'car',
  name: 'Car',
  group: 'No setup',
  accent: ACCENTS.car,
  file: 'MyToyota.js',
  path: `${REPO_BLOB}/Toyota%20Widget/MyToyota.js`,
  guide: '/docs/widgets/toyota-widget',
  initial: { model: 'Corolla', year: 2020, mileage: 23456, unit: 'mi', fuel: 'Gasoline', locked: true },
  Preview: CarPreview,
  Controls: CarControls,
  families: ['small', 'medium', 'large'],
  Lock: CarLock,
  parameter: () => '',
  code: (s) => [
    comment('// Edit CAR at the top of the script'),
    line('const CAR = {'),
    line(`  brand: "Toyota",`),
    line(`  model: "${s.model}",`),
    line(`  year: ${s.year},`),
    line(`  mileage: ${s.mileage},`),
    line(`  unit: "${s.unit}",`),
    line(`  fuel: "${s.fuel}",`),
    line(`  status: "${s.locked ? 'Locked' : 'Unlocked'}",`),
    line('};'),
  ],
});
