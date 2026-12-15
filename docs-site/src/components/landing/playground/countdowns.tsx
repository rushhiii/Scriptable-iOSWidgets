import { CalendarDays, Cake, ChevronRight, Hourglass, Plane, Repeat, RotateCcw, Sparkles, Wine } from 'lucide-react';
import { ACCENTS } from '../WidgetPreviews';
import {
  Card,
  Chips,
  DAY_MS,
  Eyebrow,
  Grow,
  Hero,
  LockCircle,
  LockInline,
  LockRect,
  Note,
  REPO_BLOB,
  Space,
  blank,
  comment,
  defineWidget,
  line,
  startOfDay,
  styles,
  type LockSlot,
  type Look,
  type WidgetProps,
} from './kit';

// ─────────────────────────────────────────────────────────────
// Notion Countdowns: the layout from the script. Small is a dark card in
// the event's color; medium and large are lists with a color bar per event.
// ─────────────────────────────────────────────────────────────

type NotionEvent = { type: string; name: string; offset: number; color: string | null; year?: number };

const NOTION_EVENTS: NotionEvent[] = [
  { type: 'Birthday', name: 'Mom', offset: 12, color: '#B4233C', year: 1971 },
  { type: 'Trip', name: 'Trip to Kyoto', offset: 47, color: null },
  { type: 'Anniversary', name: 'Ria & Dev', offset: 68, color: null, year: 2019 },
  { type: 'Birthday', name: 'Aarav', offset: 103, color: '#D6409F', year: 2001 },
  { type: 'Event', name: 'Final exams', offset: 141, color: null },
  { type: 'Holiday', name: 'Diwali', offset: 290, color: '#F76B15' },
  { type: 'Birthday', name: 'Grandpa', offset: 305, color: null, year: 1948 },
];

const NOTION_SINCE: NotionEvent[] = [
  { type: 'Since', name: 'Quit sugar', offset: -61, color: '#30A46C' },
  { type: 'Since', name: 'Started the gym', offset: -214, color: null },
  { type: 'Ended', name: 'Last day at the café', offset: -330, color: '#12A594' },
  { type: 'Since', name: 'Moved to Toronto', offset: -612, color: null },
  { type: 'Since', name: 'Learning Spanish', offset: -803, color: '#8E4EC6' },
  { type: 'Since', name: 'Together', offset: -1460, color: '#D6409F' },
  { type: 'Since', name: 'First job', offset: -2210, color: null },
];

// Same palette, color pick and blend as the script.
const EVENT_PALETTE = ['#E5484D', '#D6409F', '#8E4EC6', '#3E63DD', '#0091FF', '#12A594', '#30A46C', '#F76B15', '#FFB224'];

function eventHex(e: NotionEvent) {
  if (e.color) return e.color;
  let hash = 0;
  for (let i = 0; i < e.name.length; i++) hash = (hash * 31 + e.name.charCodeAt(i)) >>> 0;
  return EVENT_PALETTE[hash % EVENT_PALETTE.length];
}

function blend(hex: string, target: string, w: number) {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(ch(hex, i) * (1 - w) + ch(target, i) * w).toString(16).padStart(2, '0'))
    .join('')}`;
}

const cardLook = (e: NotionEvent): Look => ({
  bg1: blend(eventHex(e), '#0B0B0F', 0.34),
  bg2: blend(eventHex(e), '#0B0B0F', 0.74),
  text: '#FFFFFF',
  sec: 'rgba(255,255,255,0.75)',
  accent: '#FFFFFF',
  track: 'rgba(255,255,255,0.2)',
});

function EventIcon({ e, size }: { e: NotionEvent; size: number }) {
  const t = e.type.toLowerCase();
  const Icon =
    t === 'birthday'
      ? Cake
      : t === 'anniversary'
        ? Wine
        : t === 'holiday'
          ? Sparkles
          : t === 'trip'
            ? Plane
            : t === 'since' || t === 'ended'
              ? Hourglass
              : CalendarDays;
  return <Icon size={size} strokeWidth={2.2} aria-hidden="true" className={styles.cdIcon} />;
}

const SUFFIX: Record<string, string> = { Birthday: "'s Birthday", Anniversary: "'s Anniversary" };
const titleOf = (e: NotionEvent) => `${e.name}${SUFFIX[e.type] ?? ''}`;
const dateOf = (e: NotionEvent, today: Date) => new Date(today.getTime() + e.offset * DAY_MS);
const monthOf = (d: Date) => d.toLocaleDateString('en-US', { month: 'short' });
const smallDate = (d: Date) => `${d.toLocaleDateString('en-US', { weekday: 'short' })}, ${d.getDate()} ${monthOf(d)}`;
const listDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

type SinceUnit = 'days' | 'weeks' | 'months';
type NotionState = { mode: 'countdown' | 'since'; unit: SinceUnit; age: boolean; index: number };

function countOf(e: NotionEvent, unit: SinceUnit) {
  const days = Math.abs(e.offset);
  if (e.offset >= 0) return { value: String(days), unit: days === 1 ? 'day left' : 'days left' };
  if (unit === 'weeks') return { value: (days / 7).toFixed(2).replace(/\.00$/, ''), unit: 'weeks' };
  if (unit === 'months') return { value: (days / 30.44).toFixed(2).replace(/\.00$/, ''), unit: 'months' };
  return { value: String(days), unit: 'days' };
}

function ageOf(e: NotionEvent, today: Date) {
  if (!e.year || e.offset < 0) return '';
  const n = dateOf(e, today).getFullYear() - e.year;
  return e.type === 'Birthday' ? `turning ${n}` : `${n} yrs together`;
}

function DateLine({ e, today, long }: { e: NotionEvent; today: Date; long: boolean }) {
  const d = dateOf(e, today);
  const since = e.offset < 0;
  const Icon = since ? CalendarDays : Repeat;
  return (
    <span className={styles.cdDate}>
      <Icon size={long ? 11 : 12} strokeWidth={2.4} aria-hidden="true" />
      <span>{since ? `Since ${d.getDate()} ${monthOf(d)} ${d.getFullYear()}` : long ? listDate(d) : smallDate(d)}</span>
    </span>
  );
}

function NotionPreview({ family, state, setState, now, onAction }: WidgetProps<NotionState>) {
  const today = startOfDay(now);
  const events = state.mode === 'since' ? NOTION_SINCE : NOTION_EVENTS;

  if (family === 'medium' || family === 'large') {
    const rows = events.slice(0, family === 'large' ? 7 : 3);
    return (
      <Card family={family} accent={ACCENTS.countdown} label={`Notion Countdowns, a list of ${rows.length} events`}>
        <div className={styles.cdList}>
          {rows.map((e) => {
            const c = countOf(e, state.unit);
            return (
              <div key={e.name} className={styles.cdRow}>
                <span className={styles.cdBar} style={{ background: eventHex(e) }} />
                <div className={styles.cdLeft}>
                  <p className={styles.cdRowTitle}>
                    <EventIcon e={e} size={15} />
                    <span>{titleOf(e)}</span>
                  </p>
                  <DateLine e={e} today={today} long />
                </div>
                <div className={styles.cdRight}>
                  <span className={styles.cdRowValue}>{c.value}</span>
                  <span className={styles.cdRowUnit}>{c.unit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    );
  }

  const e = events[state.index % events.length];
  const c = countOf(e, state.unit);
  const age = state.age ? ageOf(e, today) : '';
  return (
    <Card family="small" accent={ACCENTS.countdown} look={cardLook(e)} label={`Notion Countdowns: ${titleOf(e)}, ${c.value} ${c.unit}`}>
      <p className={styles.cdHead}>
        <EventIcon e={e} size={18} />
        <span>{titleOf(e)}</span>
      </p>
      <Grow />
      <p className={styles.cdCount}>{c.value}</p>
      <p className={styles.cdUnit}>{c.unit}</p>
      {age ? <p className={styles.cdAge}>{age}</p> : null}
      <Grow />
      <div className={styles.cdFoot}>
        <DateLine e={e} today={today} long={false} />
        <div className={styles.wButtons}>
          {state.index !== 0 ? (
            <button
              type="button"
              className={`${styles.wButton} ${styles.wButtonLive} ${styles.cdButton}`}
              aria-label="Back to the next event"
              onClick={() => {
                setState({ ...state, index: 0 });
                onAction('reset-event');
              }}
            >
              <RotateCcw size={10} strokeWidth={2.8} aria-hidden="true" />
            </button>
          ) : null}
          <button
            type="button"
            className={`${styles.wButton} ${styles.wButtonLive} ${styles.cdButton}`}
            aria-label="Next countdown event"
            onClick={() => {
              setState({ ...state, index: (state.index + 1) % events.length });
              onAction('next-event');
            }}
          >
            <ChevronRight size={11} strokeWidth={3} aria-hidden="true" />
          </button>
        </div>
      </div>
    </Card>
  );
}

function NotionLock({ slot, state, now }: WidgetProps<NotionState> & { slot: LockSlot }) {
  const today = startOfDay(now);
  const e = (state.mode === 'since' ? NOTION_SINCE : NOTION_EVENTS)[0];
  const c = countOf(e, state.unit);
  if (slot === 'inline') {
    return <LockInline>{e.offset >= 0 ? `${e.offset}d left · ${e.name}` : `${c.value} ${c.unit} · ${e.name}`}</LockInline>;
  }
  if (slot === 'circular') {
    return (
      <LockCircle label={`${titleOf(e)}, ${c.value} ${c.unit}`}>
        <EventIcon e={e} size={12} />
        <span className={styles.lkBig}>{c.value}</span>
        <span className={styles.lkTiny}>{c.unit.replace(' left', '')}</span>
      </LockCircle>
    );
  }
  return (
    <LockRect label={`${titleOf(e)}, ${c.value} ${c.unit}`}>
      <p className={styles.lkRow}>
        <EventIcon e={e} size={13} />
        <span className={styles.lkTitle}>{titleOf(e)}</span>
      </p>
      <p className={styles.lkBody}>
        {c.value} {c.unit}
      </p>
      <p className={styles.lkSmall}>
        <DateLine e={e} today={today} long={false} />
      </p>
    </LockRect>
  );
}

function NotionControls({ family, state, setState }: WidgetProps<NotionState>) {
  return (
    <>
      <Chips
        label="Mode"
        value={state.mode}
        options={[
          { value: 'countdown', label: 'Countdown' },
          { value: 'since', label: 'since' },
        ]}
        onChange={(mode) => setState({ ...state, mode, index: 0 })}
      />
      {state.mode === 'since' ? (
        <Chips
          label="Unit"
          value={state.unit}
          options={[
            { value: 'days', label: 'days' },
            { value: 'weeks', label: '.weeks' },
            { value: 'months', label: '.months' },
          ]}
          onChange={(unit) => setState({ ...state, unit })}
        />
      ) : family === 'small' ? (
        <Chips
          label="Age"
          value={state.age ? 'on' : 'off'}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'on', label: 'age' },
          ]}
          onChange={(v) => setState({ ...state, age: v === 'on' })}
        />
      ) : null}
      <Note>
        {family === 'small'
          ? 'Tap the arrow on the widget for the next event; the circular arrow brings back the nearest one. Each event keeps one color: its Widget Clr from Notion, or one picked from its name.'
          : family === 'lock'
            ? 'The Lock Screen shows the nearest event: above the clock, as a circle, or as a rectangle.'
            : 'Each row has a bar in the event’s color. Medium shows 3 events and Large shows 7; pg2 shows the next page.'}
      </Note>
    </>
  );
}

export const notionCountdowns = defineWidget<NotionState>({
  id: 'notion-countdowns',
  name: 'Notion Countdowns',
  group: 'Your data',
  accent: ACCENTS.countdown,
  file: 'NotionCountdowns.js',
  path: `${REPO_BLOB}/Countdown%20Widget/v2/NotionCountdowns.js`,
  guide: '/docs/widgets/notion-countdowns',
  initial: { mode: 'countdown', unit: 'days', age: false, index: 0 },
  families: ['small', 'medium', 'large'],
  Preview: NotionPreview,
  Lock: NotionLock,
  Controls: NotionControls,
  parameter: (s, family) =>
    [
      s.mode === 'since' ? 'since' : '',
      s.mode === 'since' && s.unit !== 'days' ? `.${s.unit}` : '',
      s.mode === 'countdown' && s.age && family === 'small' ? 'age' : '',
    ]
      .filter(Boolean)
      .join(','),
  code: () => [
    comment('// The buttons on the small widget (Scriptable 1.8)'),
    line('button.setAction("Back to the next event", { id: "reset-event" });'),
    line('button.setAction("Next countdown event", { id: "next-event" });'),
    blank,
    comment('// A tap runs the script again with the button’s id'),
    line('if (args.widgetAction?.id === "next-event") {'),
    comment('  // remember the next event, then draw the widget'),
    line('}'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Countdowns (Google Sheet) and Countdowns v2 (Sheets + Calendar).
// Both scripts draw the same layouts.
// ─────────────────────────────────────────────────────────────

type SheetEvent = { name: string; kind: string; offset: number; year?: number };

const SHEET_SUFFIX: Record<string, string> = { Birthday: "'s Birthday", Anniversary: "'s Anniversary" };
const AGE_TEXT: Record<string, (n: number) => string> = {
  Birthday: (n) => `turning ${n}`,
  Anniversary: (n) => `${n} yrs together`,
  Together: (n) => `${n} yrs together`,
};

const SHEET_EVENTS: SheetEvent[] = [
  { name: 'Mom', kind: 'Birthday', offset: 12, year: 1971 },
  { name: 'Diwali', kind: 'Observance', offset: 34 },
  { name: 'Trip to Japan', kind: 'Countdown', offset: 47 },
  { name: 'Alex & Jordan', kind: 'Anniversary', offset: 58, year: 2019 },
  { name: 'Grandpa', kind: 'Birthday', offset: 96, year: 1948 },
  { name: 'Graduation', kind: 'Countdown', offset: 140 },
  { name: 'Us', kind: 'Together', offset: 171, year: 2021 },
  { name: 'Riya', kind: 'Birthday', offset: 203, year: 2004 },
];

const CALENDAR_EVENTS: SheetEvent[] = [
  { name: 'Dentist appointment', kind: 'Countdown', offset: 3 },
  { name: 'Rent due', kind: 'Countdown', offset: 17 },
  { name: 'Sam', kind: 'Birthday', offset: 22, year: 1999 },
  { name: 'Flight to Lisbon', kind: 'Countdown', offset: 40 },
  { name: 'Hackathon', kind: 'Countdown', offset: 66 },
  { name: 'Mom & Dad', kind: 'Anniversary', offset: 81, year: 1994 },
  { name: 'Concert: Arcade Lights', kind: 'Countdown', offset: 120 },
  { name: 'Lease renewal', kind: 'Countdown', offset: 152 },
  { name: 'City marathon', kind: 'Countdown', offset: 188 },
  { name: 'Dad', kind: 'Birthday', offset: 231, year: 1966 },
];

type SheetState = { pick: string; age: boolean; layout: 'list' | 'col'; page: number };

const sheetTitle = (e: SheetEvent) => `${e.name}${SHEET_SUFFIX[e.kind] ?? ''}`;
const sheetDate = (e: SheetEvent, today: Date) => new Date(today.getTime() + e.offset * DAY_MS);
const longDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const dayWord = (n: number) => (n === 1 ? 'day' : 'days');

function sheetAge(e: SheetEvent, today: Date) {
  if (!e.year || !AGE_TEXT[e.kind]) return '';
  const n = sheetDate(e, today).getFullYear() - e.year;
  return n > 0 ? AGE_TEXT[e.kind](n) : '';
}

// The event a small widget or the Lock Screen shows: by name, by number, or the next one.
function pickEvent(events: SheetEvent[], pick: string) {
  const picked =
    pick === ''
      ? events[0]
      : /^\d+$/.test(pick)
        ? events[Number(pick) - 1]
        : events.find((e) => e.name.toLowerCase().includes(pick.toLowerCase()));
  return picked ?? events[0];
}

// The scripts draw an emoji here; the playground draws the matching icon instead.
function KindIcon({ kind, size }: { kind: string; size: number }) {
  const Icon = kind === 'Birthday' ? Cake : kind === 'Anniversary' || kind === 'Together' ? Wine : CalendarDays;
  return <Icon size={size} strokeWidth={2.4} aria-hidden="true" />;
}

function makeSheetLock(events: SheetEvent[], name: string) {
  return function SheetLock({ slot, state, now }: WidgetProps<SheetState> & { slot: LockSlot }) {
    const today = startOfDay(now);
    const e = pickEvent(events, state.pick);
    const days = e.offset;
    const age = state.age ? sheetAge(e, today) : '';
    if (slot === 'inline')
      return <LockInline>{days === 0 ? `${sheetTitle(e)} today` : `${sheetTitle(e)} in ${days} ${dayWord(days)}`}</LockInline>;
    if (slot === 'circular')
      return (
        <LockCircle label={`${name}: ${sheetTitle(e)} in ${days} days`}>
          <KindIcon kind={e.kind} size={12} />
          <span className={styles.lkBig}>{days === 0 ? 'Today' : days}</span>
          {days !== 0 ? <span className={styles.lkTiny}>{dayWord(days)}</span> : null}
        </LockCircle>
      );
    return (
      <LockRect label={`${name}: ${sheetTitle(e)} in ${days} days`}>
        <span className={styles.lkEyebrow}>{e.kind}</span>
        <span className={styles.lkTitle}>{sheetTitle(e)}</span>
        <span className={styles.lkSmall}>
          {days === 0 ? `Today${age ? ` · ${age}` : ''}` : `${days} ${dayWord(days)} · ${longDate(sheetDate(e, today))}`}
        </span>
      </LockRect>
    );
  };
}

function makeSheetPreview(events: SheetEvent[], name: string) {
  return function SheetPreview({ family, state, now }: WidgetProps<SheetState>) {
    const today = startOfDay(now);
    const caption = (e: SheetEvent) => {
      const age = state.age ? sheetAge(e, today) : '';
      return age ? `${longDate(sheetDate(e, today))} · ${age}` : longDate(sheetDate(e, today));
    };

    if (family === 'small') {
      const e = pickEvent(events, state.pick);
      return (
        <Card family="small" accent={ACCENTS.countdown} label={`${name}: ${sheetTitle(e)} in ${e.offset} days`}>
          <Eyebrow>{e.kind}</Eyebrow>
          <Grow />
          <Hero value={String(e.offset)} unit={dayWord(e.offset)} />
          <p className={styles.wTitleWrap}>{sheetTitle(e)}</p>
          <Space h={2} />
          <p className={styles.wCaption}>{caption(e)}</p>
        </Card>
      );
    }

    const large = family === 'large';
    if (state.layout === 'col') {
      const cells = large ? 10 : 4;
      const page = events.slice((state.page - 1) * cells, state.page * cells);
      return (
        <Card family={family} accent={ACCENTS.countdown} label={`${name}: a grid of events`}>
          <div className={styles.wSheetGrid} data-rows={large ? 5 : 2}>
            {page.map((e) => (
              <div key={e.name} className={styles.wSheetCell}>
                <p className={styles.wSheetCellTitle} data-long={sheetTitle(e).length > 18}>
                  {sheetTitle(e)}
                </p>
                <div className={styles.wSheetCellFoot}>
                  <span className={styles.wCaption}>{longDate(sheetDate(e, today))}</span>
                  <strong>
                    {e.offset} {dayWord(e.offset)}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        </Card>
      );
    }

    const perPage = large ? 7 : 3;
    const page = events.slice((state.page - 1) * perPage, state.page * perPage);
    if (!page.length)
      return (
        <Card family={family} accent={ACCENTS.countdown} label={`${name}: nothing on page ${state.page}`}>
          <Eyebrow>Upcoming</Eyebrow>
          <Grow />
          <p className={styles.wErrorTitle}>Nothing on page {state.page}</p>
          <Space h={4} />
          <p className={styles.wCaptionWrap}>You have {events.length} events. Try pg1.</p>
          <Grow />
        </Card>
      );
    return (
      <Card family={family} accent={ACCENTS.countdown} label={`${name}: upcoming events`}>
        <Eyebrow right={state.page > 1 ? `page ${state.page}` : `${page.length} of ${events.length}`}>Upcoming</Eyebrow>
        <Grow />
        {page.map((e, i) => (
          <div key={e.name}>
            <div className={styles.wListRow}>
              <div className={styles.wListLeft}>
                <p className={styles.wListTitle}>{sheetTitle(e)}</p>
                <p className={styles.wCaption}>{caption(e)}</p>
              </div>
              <p className={styles.wListDays}>
                <strong>{e.offset}</strong>
                <span>{dayWord(e.offset)}</span>
              </p>
            </div>
            {i < page.length - 1 ? <Space h={6} /> : null}
          </div>
        ))}
        <Grow />
      </Card>
    );
  };
}

function makeSheetControls(events: SheetEvent[]) {
  return function SheetControls({ family, state, setState }: WidgetProps<SheetState>) {
    const named = events.find((e) => e.kind === 'Birthday');
    return (
      <>
        {family === 'small' || family === 'lock' ? (
          <Chips
            label="Which event"
            value={state.pick}
            options={[
              { value: '', label: 'The next one' },
              { value: (named?.name ?? '').toLowerCase().split(' ')[0], label: (named?.name ?? '').toLowerCase().split(' ')[0] },
              { value: '3', label: '3' },
            ]}
            onChange={(pick) => setState({ ...state, pick })}
          />
        ) : (
          <>
            <Chips
              label="Layout"
              value={state.layout}
              options={[
                { value: 'list', label: 'List' },
                { value: 'col', label: 'col' },
              ]}
              onChange={(layout) => setState({ ...state, layout, page: 1 })}
            />
            <Chips
              label="Page"
              value={String(state.page)}
              options={[
                { value: '1', label: 'Page 1' },
                { value: '2', label: 'pg2' },
              ]}
              onChange={(p) => setState({ ...state, page: Number(p) })}
            />
          </>
        )}
        <Chips
          label="Age"
          value={state.age ? 'on' : 'off'}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'on', label: 'age' },
          ]}
          onChange={(v) => setState({ ...state, age: v === 'on' })}
        />
        <Note>Sample events. The widget reads yours from a Google Sheet, with the days counted from today.</Note>
      </>
    );
  };
}

const sheetParameter = (s: SheetState, family: string) =>
  (family === 'small' || family === 'lock'
    ? [s.pick, s.age ? 'age' : '']
    : [s.layout === 'col' ? 'col' : '', s.page > 1 ? `pg${s.page}` : '', s.age ? 'age' : '']
  )
    .filter(Boolean)
    .join(', ');

export const countdowns = defineWidget<SheetState>({
  id: 'countdowns',
  name: 'Countdowns',
  group: 'Your data',
  accent: ACCENTS.countdown,
  file: 'MyCountdowns.js',
  path: `${REPO_BLOB}/Countdown%20Widget/MyCountdowns.js`,
  guide: '/docs/widgets/countdown-widget',
  initial: { pick: '', age: true, layout: 'list', page: 1 },
  Preview: makeSheetPreview(SHEET_EVENTS, 'Countdowns'),
  Controls: makeSheetControls(SHEET_EVENTS),
  families: ['small', 'medium', 'large'],
  Lock: makeSheetLock(SHEET_EVENTS, 'Countdowns'),
  parameter: sheetParameter,
  code: () => [
    comment('// Your Apps Script web app, which returns the sheet as JSON'),
    line('const SHEET_API_URL = "https://script.google.com/macros/s/YOUR_ID/exec";'),
    blank,
    comment('// The sheet has three columns: name, date, icon'),
    comment('// The icon sets the kind: birthday, anniversary, together, observance'),
  ],
});

export const countdownsV2 = defineWidget<SheetState>({
  id: 'countdowns-v2',
  name: 'Countdowns v2',
  group: 'Your data',
  accent: ACCENTS.countdown,
  file: 'MyCountdowns-v2.js',
  path: `${REPO_BLOB}/Countdown%20Widget/v2/MyCountdowns-v2.js`,
  guide: '/docs/widgets/countdown-widget-v2',
  initial: { pick: '', age: false, layout: 'col', page: 1 },
  Preview: makeSheetPreview(CALENDAR_EVENTS, 'Countdowns v2'),
  Controls: makeSheetControls(CALENDAR_EVENTS),
  families: ['small', 'medium', 'large'],
  Lock: makeSheetLock(CALENDAR_EVENTS, 'Countdowns v2'),
  parameter: sheetParameter,
  code: () => [
    comment('// Settings at the top of the script'),
    line('const SHEET_API_URL = "https://script.google.com/macros/s/YOUR_ID/exec";'),
    line('const HARDCODED_NOTIFY_HOUR = 9;'),
    blank,
    comment('// Events come from Google Calendar, synced into a sheet'),
    comment('// by the Apps Script files Code.gs and event_sync.gs'),
  ],
});
