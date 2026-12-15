import { ChevronRight, RotateCcw } from 'lucide-react';
import { ACCENTS } from '../WidgetPreviews';
import {
  Card,
  Chips,
  DAY_MS,
  Eyebrow,
  Grow,
  Hero,
  Note,
  REPO_BLOB,
  Space,
  accentStyle,
  blank,
  comment,
  defineWidget,
  line,
  shortDate,
  startOfDay,
  styles,
  type Accent,
  type WidgetProps,
} from './kit';

// ─────────────────────────────────────────────────────────────
// Notion Countdowns: per-event colors and the 1.8 buttons.
// ─────────────────────────────────────────────────────────────

type NotionEvent = { type: string; title: string; offset: number; color: string | null; year?: number };

const NOTION_EVENTS: NotionEvent[] = [
  { type: 'Birthday', title: "Mom's Birthday", offset: 12, color: '#FF375F', year: 1971 },
  { type: 'Event', title: 'Trip to Japan', offset: 47, color: null },
  { type: 'Anniversary', title: 'Our anniversary', offset: 103, color: '#BF5AF2', year: 2020 },
  { type: 'Event', title: 'Final exam', offset: 160, color: '#FFD60A' },
];

const NOTION_SINCE: NotionEvent[] = [
  { type: 'Since', title: 'Started the gym', offset: -214, color: '#30D158' },
  { type: 'Since', title: 'Moved to Toronto', offset: -612, color: null },
  { type: 'Since', title: 'Quit sugar', offset: -61, color: '#FF9F0A' },
  { type: 'Ended', title: 'Last day at the café', offset: -330, color: '#64D2FF' },
];

type SinceUnit = 'days' | 'weeks' | 'months';
type NotionState = { mode: 'countdown' | 'since'; unit: SinceUnit; age: boolean; index: number };

const eventAccent = (e: NotionEvent): Accent => (e.color ? { dark: e.color, light: e.color } : ACCENTS.countdown);

function notionValue(e: NotionEvent, unit: SinceUnit) {
  const days = Math.abs(e.offset);
  if (e.offset >= 0) return { value: String(days), unit: days === 1 ? 'day' : 'days' };
  if (unit === 'weeks') return { value: String(Math.floor(days / 7)), unit: 'weeks' };
  if (unit === 'months') return { value: String(Math.floor(days / 30.44)), unit: 'months' };
  return { value: String(days), unit: 'days' };
}

function notionCaption(e: NotionEvent, today: Date, age: boolean) {
  const date = new Date(today.getTime() + e.offset * DAY_MS);
  if (e.offset < 0)
    return date.getFullYear() === today.getFullYear()
      ? `since ${shortDate(date)}`
      : `since ${date.toLocaleDateString('en-US', { month: 'short' })} ${date.getFullYear()}`;
  if (age && e.year) {
    const n = date.getFullYear() - e.year;
    return e.type === 'Birthday' ? `${shortDate(date)}, turning ${n}` : `${shortDate(date)}, ${n} years`;
  }
  return shortDate(date);
}

function NotionPreview({ family, state, setState, now, onAction }: WidgetProps<NotionState>) {
  const today = startOfDay(now);
  const events = state.mode === 'since' ? NOTION_SINCE : NOTION_EVENTS;

  if (family === 'medium') {
    return (
      <Card family="medium" accent={ACCENTS.countdown} label="Notion Countdowns, a grid of four events">
        <div className={styles.wCells}>
          {events.slice(0, 4).map((e) => {
            const v = notionValue(e, state.unit);
            return (
              <div key={e.title} className={styles.wCell} style={accentStyle(eventAccent(e))}>
                <p className={styles.wCellTitle}>{e.title}</p>
                <div className={styles.wHero}>
                  <span className={styles.wCellValue}>{v.value}</span>
                  <span className={styles.wCellUnit}>{v.unit}</span>
                </div>
                <p className={styles.wCaption}>{notionCaption(e, today, state.age)}</p>
              </div>
            );
          })}
        </div>
      </Card>
    );
  }

  const e = events[state.index % events.length];
  const v = notionValue(e, state.unit);
  return (
    <Card family="small" accent={eventAccent(e)} label={`Notion Countdowns: ${e.title}, ${v.value} ${v.unit}`}>
      <Eyebrow>{e.type}</Eyebrow>
      <Grow />
      <Hero value={v.value} unit={v.unit} />
      <p className={styles.wTitle}>{e.title}</p>
      <div className={styles.wFoot}>
        <p className={styles.wFootCaption}>{notionCaption(e, today, state.age)}</p>
        <div className={styles.wButtons}>
          <button
            type="button"
            className={`${styles.wButton} ${styles.wButtonLive}`}
            aria-label="Reset to the default date-sorted event"
            onClick={() => {
              setState({ ...state, index: 0 });
              onAction('reset-event');
            }}
          >
            <RotateCcw size={11} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.wButton} ${styles.wButtonLive}`}
            aria-label="Next countdown event"
            onClick={() => {
              setState({ ...state, index: (state.index + 1) % events.length });
              onAction('next-event');
            }}
          >
            <ChevronRight size={12} strokeWidth={2.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </Card>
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
      ) : (
        <Chips
          label="Age"
          value={state.age ? 'on' : 'off'}
          options={[
            { value: 'off', label: 'Off' },
            { value: 'on', label: 'age' },
          ]}
          onChange={(v) => setState({ ...state, age: v === 'on' })}
        />
      )}
      <Note>
        {family === 'small'
          ? 'Tap the arrow on the widget for the next event, and the circular arrow to go back. Each event uses its own color from Notion.'
          : 'Medium shows a grid. The buttons live on the small widget.'}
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
  Preview: NotionPreview,
  Controls: NotionControls,
  parameter: (s, family) =>
    [
      s.mode === 'since' ? 'since' : '',
      s.mode === 'since' && s.unit !== 'days' ? `.${s.unit}` : '',
      s.mode === 'countdown' && s.age ? 'age' : '',
      family === 'medium' ? 'col' : '',
    ]
      .filter(Boolean)
      .join(','),
  code: () => [
    comment('// The two buttons on the small widget (Scriptable 1.8)'),
    line('button.setAction("Reset to the default date-sorted event", { id: "reset-event" });'),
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

const SUFFIX: Record<string, string> = { Birthday: "'s Birthday", Anniversary: "'s Anniversary" };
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
];

type SheetState = { pick: string; age: boolean; layout: 'list' | 'col'; page: number };

const titleOf = (e: SheetEvent) => `${e.name}${SUFFIX[e.kind] ?? ''}`;
const dateOf = (e: SheetEvent, today: Date) => new Date(today.getTime() + e.offset * DAY_MS);
const longDate = (d: Date) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
const dayWord = (n: number) => (n === 1 ? 'day' : 'days');

function ageOf(e: SheetEvent, today: Date) {
  if (!e.year || !AGE_TEXT[e.kind]) return '';
  const n = dateOf(e, today).getFullYear() - e.year;
  return n > 0 ? AGE_TEXT[e.kind](n) : '';
}

function makeSheetPreview(events: SheetEvent[], name: string) {
  return function SheetPreview({ family, state, now }: WidgetProps<SheetState>) {
    const today = startOfDay(now);
    const caption = (e: SheetEvent) => {
      const age = state.age ? ageOf(e, today) : '';
      return age ? `${longDate(dateOf(e, today))} · ${age}` : longDate(dateOf(e, today));
    };

    if (family === 'small') {
      const picked =
        state.pick === ''
          ? events[0]
          : /^\d+$/.test(state.pick)
            ? events[Number(state.pick) - 1]
            : events.find((e) => e.name.toLowerCase().includes(state.pick.toLowerCase()));
      const e = picked ?? events[0];
      return (
        <Card family="small" accent={ACCENTS.countdown} label={`${name}: ${titleOf(e)} in ${e.offset} days`}>
          <Eyebrow>{e.kind}</Eyebrow>
          <Grow />
          <Hero value={String(e.offset)} unit={dayWord(e.offset)} />
          <p className={styles.wTitleWrap}>{titleOf(e)}</p>
          <Space h={2} />
          <p className={styles.wCaption}>{caption(e)}</p>
        </Card>
      );
    }

    if (state.layout === 'col') {
      const page = events.slice((state.page - 1) * 4, state.page * 4);
      return (
        <Card family="medium" accent={ACCENTS.countdown} label={`${name}: a grid of events`}>
          <div className={styles.wSheetGrid}>
            {page.map((e) => (
              <div key={e.name} className={styles.wSheetCell}>
                <p className={styles.wSheetCellTitle} data-long={titleOf(e).length > 18}>
                  {titleOf(e)}
                </p>
                <div className={styles.wSheetCellFoot}>
                  <span className={styles.wCaption}>{longDate(dateOf(e, today))}</span>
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

    const page = events.slice((state.page - 1) * 3, state.page * 3);
    return (
      <Card family="medium" accent={ACCENTS.countdown} label={`${name}: upcoming events`}>
        <Eyebrow right={state.page > 1 ? `page ${state.page}` : `${page.length} of ${events.length}`}>Upcoming</Eyebrow>
        <Grow />
        {page.map((e, i) => (
          <div key={e.name}>
            <div className={styles.wListRow}>
              <div className={styles.wListLeft}>
                <p className={styles.wListTitle}>{titleOf(e)}</p>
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
        {family === 'small' ? (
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
  (family === 'small'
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
