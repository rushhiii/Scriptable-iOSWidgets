import { Quote, RotateCcw } from 'lucide-react';
import { ACCENTS } from '../WidgetPreviews';
import {
  ActionButton,
  Card,
  Chips,
  Eyebrow,
  Grow,
  Hero,
  IconRight,
  LockCircle,
  LockInline,
  LockRect,
  Note,
  REPO_BLOB,
  Space,
  TextField,
  blank,
  comment,
  defineWidget,
  formatNumber,
  line,
  seeded,
  styles,
  type Look,
  type LockSlot,
  type WidgetProps,
} from './kit';

// ─────────────────────────────────────────────────────────────
// Schedule (university timetable from a Google Sheet)
// ─────────────────────────────────────────────────────────────

type ClassRow = { start: string; end: string; title: string; type: string; section: string; building: string; room: string };

const c = (start: string, end: string, title: string, type: string, section: string, building: string, room: string): ClassRow => ({
  start,
  end,
  title,
  type,
  section,
  building,
  room,
});

const TIMETABLE: Record<string, ClassRow[]> = {
  Monday: [
    c('09:00', '10:20', 'Calculus I', 'Lecture', '002', 'HH', '1102'),
    c('10:30', '11:50', 'Physics Lab', 'Lab', '105', 'PHY', '145'),
    c('13:00', '14:20', 'Intro to CS', 'Lecture', '001', 'MC', '2065'),
    c('15:00', '15:50', 'Academic Writing', 'Tutorial', '011', 'EV3', '3408'),
  ],
  Tuesday: [
    c('10:00', '11:20', 'Linear Algebra', 'Lecture', '003', 'MC', '4020'),
    c('14:30', '15:50', 'Psychology 101', 'Lecture', '001', 'AL', '116'),
  ],
  Wednesday: [
    c('09:00', '10:20', 'Calculus I', 'Lecture', '002', 'HH', '1102'),
    c('13:00', '14:20', 'Intro to CS', 'Lecture', '001', 'MC', '2065'),
    c('16:00', '17:20', 'Intro to CS', 'Lab', '104', 'MC', '3003'),
  ],
  Thursday: [
    c('10:00', '11:20', 'Linear Algebra', 'Lecture', '003', 'MC', '4020'),
    c('11:30', '12:20', 'Calculus I', 'Tutorial', '102', 'HH', '2107'),
    c('14:30', '15:50', 'Psychology 101', 'Lecture', '001', 'AL', '116'),
  ],
  Friday: [
    c('09:30', '10:50', 'Physics I', 'Lecture', '001', 'PHY', '150'),
    c('12:00', '12:50', 'Linear Algebra', 'Tutorial', '104', 'MC', '4045'),
  ],
};

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + (m || 0);
};
const clock = (mins: number) =>
  new Date(2000, 0, 1, Math.floor(mins / 60), mins % 60).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const duration = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h && m ? `${h} hr ${m} min` : h ? `${h} hr` : `${m} min`;
};
const where = (k: ClassRow) => `${k.building} ${k.room}`;
const kind = (k: ClassRow) => [k.type, k.section ? `Sec ${k.section}` : ''].filter(Boolean).join(' · ');

type ScheduleState = { param: string };

function resolveSchedule(param: string, now: Date) {
  const p = param.trim().toLowerCase();
  const findDay = (word: string) => DAY_NAMES.find((d) => d.toLowerCase().startsWith(word.slice(0, 3)));
  const get = p.match(/^get\s+(\w+)/);
  const test = p.match(/^test\s+(\w+)\s+(\d{1,2}):(\d{2})/);
  if (get && findDay(get[1])) return { dayName: findDay(get[1])!, nowMinutes: 0, otherDay: true };
  if (test && findDay(test[1]))
    return { dayName: findDay(test[1])!, nowMinutes: Number(test[2]) * 60 + Number(test[3]), otherDay: false };
  return { dayName: DAY_NAMES[now.getDay()], nowMinutes: now.getHours() * 60 + now.getMinutes(), otherDay: false };
}

// The class that matters now: the one in progress, else the next one.
function scheduleFocus(classes: ClassRow[], nowMinutes: number, otherDay: boolean) {
  if (otherDay) return { cls: classes[0] ?? null, status: classes[0] ? `First class at ${clock(toMinutes(classes[0].start))}` : '' };
  const current = classes.find((k) => nowMinutes >= toMinutes(k.start) && nowMinutes < toMinutes(k.end));
  const next = classes.find((k) => nowMinutes < toMinutes(k.start));
  if (current) return { cls: current, status: `Ends in ${duration(toMinutes(current.end) - nowMinutes)}` };
  if (next) return { cls: next, status: `Starts in ${duration(toMinutes(next.start) - nowMinutes)}` };
  return { cls: null as ClassRow | null, status: 'Done for the day' };
}

// "full view": Monday to Friday, one column each (best in large).
function ScheduleWeek({ family, now }: { family: WidgetProps<ScheduleState>['family']; now: Date }) {
  return (
    <Card family={family} accent={ACCENTS.schedule} label="Schedule, Monday to Friday">
      <div className={styles.wWeekCols}>
        {DAY_NAMES.slice(1, 6).map((d, i) => {
          const classes = TIMETABLE[d] ?? [];
          return (
            <div key={d} className={styles.wWeekCol}>
              <p className={styles.wWeekColHead} data-today={now.getDay() === i + 1}>
                {d.slice(0, 3)}
              </p>
              {!classes.length ? <p className={styles.wCaption}>Free</p> : null}
              {classes.map((k) => (
                <div key={k.start + k.title} className={styles.wWeekColClass}>
                  <p className={styles.wCaption}>{clock(toMinutes(k.start))}</p>
                  <p className={styles.wWeekColTitle}>{k.title}</p>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

function SchedulePreview({ family, state, now }: WidgetProps<ScheduleState>) {
  if (state.param.trim().toLowerCase().startsWith('full view')) return <ScheduleWeek family={family} now={now} />;
  const { dayName, nowMinutes, otherDay } = resolveSchedule(state.param, now);
  const classes = TIMETABLE[dayName] ?? [];
  const count = `${classes.length} class${classes.length === 1 ? '' : 'es'}`;
  const label = otherDay ? `${dayName} (preview)` : dayName;

  let focus: { cls: ClassRow | null; status: string } = { cls: null, status: 'Done for the day' };
  if (otherDay) {
    focus = { cls: classes[0] ?? null, status: classes[0] ? `First class at ${clock(toMinutes(classes[0].start))}` : '' };
  } else {
    const current = classes.find((k) => nowMinutes >= toMinutes(k.start) && nowMinutes < toMinutes(k.end));
    const next = classes.find((k) => nowMinutes < toMinutes(k.start));
    if (current) focus = { cls: current, status: `Ends in ${duration(toMinutes(current.end) - nowMinutes)}` };
    else if (next) focus = { cls: next, status: `Starts in ${duration(toMinutes(next.start) - nowMinutes)}` };
  }

  const small = family === 'small';
  const featured = focus.cls ?? classes[classes.length - 1];
  const statusLine = [focus.status, focus.cls && !small ? where(focus.cls) : ''].filter(Boolean).join(' · ');
  const after = featured ? classes.filter((k) => toMinutes(k.start) > toMinutes(featured.start)).slice(0, 2) : [];

  return (
    <Card family={family} accent={ACCENTS.schedule} label={`Schedule for ${label}`}>
      <Eyebrow right={count}>{small ? dayName.slice(0, 3) + (otherDay ? ' (preview)' : '') : label}</Eyebrow>
      <Space h={8} />
      {!classes.length ? (
        <>
          <Grow />
          <p className={styles.wErrorTitle}>{otherDay ? `No classes on ${dayName}` : 'No classes today'}</p>
          <Grow />
        </>
      ) : (
        <>
          <p className={small ? styles.wClassTitleSmall : styles.wBigTitle} data-dim={!focus.cls}>
            {featured.title}
          </p>
          <Space h={2} />
          <p className={small ? styles.wStatusSmall : styles.wStatus}>{statusLine}</p>
          <Grow />
          {family === 'large' ? (
            <>
              <Space h={4} />
              <hr className={styles.wDivider} />
              <Space h={4} />
              <div className={styles.wRowsLarge}>
                {classes.slice(0, 5).map((k) => {
                  const past = !otherDay && nowMinutes >= toMinutes(k.end);
                  const live = !otherDay && nowMinutes >= toMinutes(k.start) && !past;
                  return (
                    <div key={k.start} className={styles.wRowLarge}>
                      <span className={styles.wRowTimeLarge} data-live={live}>
                        {clock(toMinutes(k.start))}
                      </span>
                      <span>
                        <span className={styles.wRowTitleLarge} data-dim={past}>
                          {k.title}
                        </span>
                        <span className={styles.wRowSub}>{[kind(k), where(k)].filter(Boolean).join(' · ')}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
              {classes.length > 5 ? <p className={styles.wCaption}>+{classes.length - 5} more</p> : null}
              <Grow />
            </>
          ) : small ? (
            focus.cls ? (
              <p className={styles.wCaption}>
                {clock(toMinutes(focus.cls.start))} · {where(focus.cls)}
              </p>
            ) : null
          ) : (
            <div className={styles.wRows}>
              {after.map((k) => {
                const past = !otherDay && nowMinutes >= toMinutes(k.end);
                return (
                  <div key={k.start} className={styles.wRow}>
                    <span className={styles.wRowTime}>{clock(toMinutes(k.start))}</span>
                    <span className={styles.wRowTitle} data-dim={past}>
                      {k.title}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function ScheduleLock({ slot, state, now }: WidgetProps<ScheduleState> & { slot: LockSlot }) {
  // The script draws the rectangular and inline slots only.
  if (slot === 'circular') return null;
  const { dayName, nowMinutes, otherDay } = resolveSchedule(state.param.replace(/^full view\s*/i, ''), now);
  const classes = TIMETABLE[dayName] ?? [];
  const f = scheduleFocus(classes, nowMinutes, otherDay);
  const label = otherDay ? `${dayName} (preview)` : dayName;
  if (slot === 'inline')
    return <LockInline>{f.cls ? `${f.cls.title} · ${f.status}` : classes.length ? f.status : 'No classes today'}</LockInline>;
  return (
    <LockRect label={`Schedule for ${label}`}>
      <span className={styles.lkEyebrow}>{label}</span>
      <span className={styles.lkTitle}>{f.cls ? f.cls.title : classes.length ? f.status : 'No classes'}</span>
      {f.cls ? <span className={styles.lkSmall}>{`${f.status} · ${where(f.cls)}`}</span> : null}
    </LockRect>
  );
}

function ScheduleControls({ state, setState, now }: WidgetProps<ScheduleState>) {
  const { dayName } = resolveSchedule('', now);
  return (
    <>
      <Chips
        label="Parameter"
        value={state.param}
        options={[
          { value: 'test mon 10:30', label: 'test mon 10:30' },
          { value: 'test thu 14:00', label: 'test thu 14:00' },
          { value: 'get fri', label: 'get fri' },
          { value: 'full view', label: 'full view' },
          { value: '', label: `Today (${dayName.slice(0, 3)}, live)` },
        ]}
        onChange={(param) => setState({ param })}
      />
      <Note>
        <code>test</code> pretends it&apos;s that day and time, <code>get</code> previews another day. Empty follows
        your clock, so on a weekend it says there are no classes. Sample timetable.
      </Note>
    </>
  );
}

export const schedule = defineWidget<ScheduleState>({
  id: 'schedule',
  name: 'Schedule',
  group: 'Your data',
  accent: ACCENTS.schedule,
  file: 'MyUniSchedule.js',
  path: `${REPO_BLOB}/Schedule%20Widget/MyUniSchedule.js`,
  guide: '/docs/widgets/schedule-widget',
  initial: { param: 'test mon 10:30' },
  Preview: SchedulePreview,
  Controls: ScheduleControls,
  families: ['small', 'medium', 'large'],
  Lock: ScheduleLock,
  parameter: (s) => s.param,
  code: () => [
    comment('// Your sheet, published as CSV (File → Share → Publish to web)'),
    line('const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/.../pub?output=csv";'),
    line('const TAP_URL = ""; // optional: your course portal'),
    blank,
    comment('// Columns: Day, Start, End, Title, Type, Section, Building, Location'),
    comment('// Monday, 10:30, 11:50, Physics Lab, Lab, 105, PHY, 145'),
  ],
});

// ─────────────────────────────────────────────────────────────
// GitHub
// ─────────────────────────────────────────────────────────────

type GitHubMode = 'profile' | 'heatmap' | 'repo';
type GitHubState = { mode: GitHubMode; theme: string; user: string };

// What the script shows at the top: "@" plus the username set in the script.
const handle = (user: string) => `@${user.trim().replace(/^@+/, '') || 'your-username'}`;

const HEAT_THEMES: Record<string, { bg: [string, string]; text: string; accent: string; box: string[] }> = {
  dark: { bg: ['#0d1117', '#0d1117'], text: '#ffffff', accent: '#56d364', box: ['#2e2f37', '#196c2e', '#196c2e', '#2ea043', '#56d364'] },
  forestCalm: { bg: ['#0d1117', '#0d1117'], text: '#e9f5db', accent: '#95d5b2', box: ['#0d1b1e', '#1b4332', '#2d6a4f', '#52b788', '#95d5b2'] },
  cyberPurple: { bg: ['#0d1117', '#0d1117'], text: '#ffffff', accent: '#c77dff', box: ['#1a1a2e', '#4b0082', '#6a0dad', '#9b59b6', '#c77dff'] },
  sunsetGold: { bg: ['#000000', '#000000'], text: '#ffffff', accent: '#fcd34d', box: ['#1a1a1a', '#a05a2c', '#e76f51', '#f4a261', '#fcd34d'] },
  nordBlueV2: { bg: ['#0d1117', '#0d1117'], text: '#c9d1d9', accent: '#43D0FF', box: ['#1a1a2e', '#113f67', '#1c7293', '#0086B3', '#43D0FF'] },
};

const GH = { streak: 23, longest: 61, total: 1208, allCommits: 3420, stars: 342, repos: 38, followers: 156, prs: 87, issues: 41, repoStars: 214 };

// Sample top languages for the large profile, with GitHub's own colors.
const LANGS: [string, number, string][] = [
  ['JavaScript', 58, '#f1e05a'],
  ['TypeScript', 21, '#3178c6'],
  ['Python', 9, '#3572A5'],
  ['CSS', 6, '#663399'],
  ['HTML', 4, '#e34c26'],
  ['Shell', 2, '#89e051'],
];

// 19 weeks of sample contributions, ending today, with a 23-day streak.
function contributions(now: Date) {
  const rand = seeded(1208);
  const todayIndex = 18 * 7 + now.getDay();
  return Array.from({ length: 19 * 7 }, (_, i) => {
    if (i > todayIndex) return -1;
    const daysAgo = todayIndex - i;
    const r = rand();
    if (daysAgo < GH.streak) return 1 + Math.floor(r * r * 24);
    if (daysAgo === GH.streak) return 0;
    if (r < 0.3) return 0;
    return 1 + Math.floor(Math.pow(rand(), 2) * 26);
  });
}

const level = (n: number) => (n <= 0 ? 0 : n >= 20 ? 4 : n >= 10 ? 3 : n >= 5 ? 2 : 1);

function Heatmap({ weeks, now, theme, box }: { weeks: number; now: Date; theme: string; box: number }) {
  const all = contributions(now);
  const cells = all.slice(all.length - weeks * 7);
  const t = HEAT_THEMES[theme];
  return (
    <div
      className={styles.wHeatGrid}
      style={{ gridTemplateColumns: `repeat(${weeks}, ${box}px)`, gridTemplateRows: `repeat(7, ${box}px)` }}
      aria-hidden="true"
    >
      {cells.map((n, i) => (
        <span
          key={i}
          className={styles.wHeatCell}
          data-level={level(n)}
          style={{
            borderRadius: Math.max(2, box / 5),
            ...(n < 0 ? { background: 'transparent' } : t ? { background: t.box[level(n)] } : {}),
          }}
        />
      ))}
    </div>
  );
}

function GitHubPreview({ family, state, now }: WidgetProps<GitHubState>) {
  const who = handle(state.user);
  const t = HEAT_THEMES[state.theme];
  const look: Look | undefined =
    state.mode === 'heatmap' && t ? { bg1: t.bg[0], bg2: t.bg[1], text: t.text, sec: t.text, accent: t.accent } : undefined;
  const year = `'${String(now.getFullYear()).slice(2)}`;

  if (state.mode === 'heatmap') {
    if (family === 'large') {
      return (
        <Card family="large" accent={ACCENTS.github} look={look} label={`GitHub ${who}: ${GH.streak} day streak, 19 weeks of contributions`}>
          <Eyebrow handle right="GitHub">
            {who}
          </Eyebrow>
          <Grow />
          <Hero value={String(GH.streak)} unit="day streak" />
          <Space h={12} />
          <div className={styles.wHeatCenter}>
            <Heatmap weeks={19} now={now} theme={state.theme} box={13} />
          </div>
          <Space h={12} />
          <p className={styles.wCaption}>{formatNumber(GH.total)} contributions · 19 wks</p>
        </Card>
      );
    }
    if (family === 'small') {
      return (
        <Card family="small" accent={ACCENTS.github} look={look} label={`GitHub ${who}: ${GH.streak} day streak`}>
          <Eyebrow handle right={`${GH.streak}-day streak`}>
            {who}
          </Eyebrow>
          <Grow />
          <Heatmap weeks={9} now={now} theme={state.theme} box={10} />
          <Grow />
          <p className={styles.wCaption}>{formatNumber(GH.total)} contributions</p>
        </Card>
      );
    }
    return (
      <Card family="medium" accent={ACCENTS.github} look={look} label={`GitHub ${who}: ${GH.streak} day streak, 12 weeks of contributions`}>
        <div className={styles.wSplit}>
          <div className={styles.wSplitLeft}>
            <Eyebrow handle>{who}</Eyebrow>
            <Grow />
            <Hero value={String(GH.streak)} />
            <p className={styles.wUnitLine}>day streak</p>
            <Grow />
            <p className={styles.wCaptionWrap}>{formatNumber(GH.total)} contributions · 12 wks</p>
          </div>
          <div className={styles.wHeatHolder}>
            <Heatmap weeks={12} now={now} theme={state.theme} box={14} />
          </div>
        </div>
      </Card>
    );
  }

  if (state.mode === 'repo' && family === 'small') {
    return (
      <Card family="small" accent={ACCENTS.github} label={`Scriptable-IOSWidgets: ${GH.repoStars} stars`}>
        <Eyebrow>Scriptable-IOSWidgets</Eyebrow>
        <Grow />
        <Hero value={formatNumber(GH.repoStars)} long />
        <Space h={4} />
        <p className={styles.wCaption}>stars</p>
      </Card>
    );
  }

  if (family === 'small') {
    return (
      <Card family="small" accent={ACCENTS.github} label={`GitHub ${who}: ${GH.streak} day streak`}>
        <Eyebrow handle>{who}</Eyebrow>
        <Grow />
        <Hero value={String(GH.streak)} unit="day streak" />
        <Space h={4} />
        <p className={styles.wCaption}>
          {formatNumber(GH.total)} commits in {year}
        </p>
      </Card>
    );
  }
  if (family === 'large') {
    const big: [string, number][] = [
      ['Stars', GH.stars],
      [`Commits ${year}`, GH.total],
      ['All commits', GH.allCommits],
      ['Repos', GH.repos],
      ['Followers', GH.followers],
      ['Pull requests', GH.prs],
    ];
    return (
      <Card family="large" accent={ACCENTS.github} label={`GitHub profile ${who}: ${GH.streak} day streak`}>
        <Eyebrow handle>{who}</Eyebrow>
        <Grow />
        <Hero value={String(GH.streak)} unit="day streak" />
        <p className={styles.wCaption}>
          Longest {GH.longest} days · {formatNumber(GH.total)} contributions
        </p>
        <Space h={14} />
        <dl className={styles.wStatGrid3}>
          {big.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{formatNumber(v)}</dd>
            </div>
          ))}
        </dl>
        <Space h={14} />
        <p className={styles.wEyebrowPlain}>Top languages</p>
        <Space h={8} />
        <div className={styles.wLangBar} aria-hidden="true">
          {LANGS.map(([name, share, color]) => (
            <span key={name} style={{ width: `${share}%`, background: color }} />
          ))}
        </div>
        <Space h={8} />
        <ul className={styles.wLangLegend}>
          {LANGS.map(([name, share, color]) => (
            <li key={name}>
              <span style={{ color }} aria-hidden="true">
                ●
              </span>
              {name} {share}%
            </li>
          ))}
        </ul>
        <Grow />
      </Card>
    );
  }
  const stats: [string, number][] = [
    ['Stars', GH.stars],
    [`Commits ${year}`, GH.total],
    ['Repos', GH.repos],
    ['Followers', GH.followers],
    ['Pull requests', GH.prs],
    ['Issues', GH.issues],
  ];
  return (
    <Card family="medium" accent={ACCENTS.github} label={`GitHub profile ${who}: ${GH.streak} day streak`}>
      <div className={styles.wSplit}>
        <div className={styles.wSplitLeft}>
          <Eyebrow handle>{who}</Eyebrow>
          <Grow />
          <Hero value={String(GH.streak)} />
          <p className={styles.wUnitLine}>day streak</p>
          <Grow />
          <p className={styles.wCaption}>Longest {GH.longest} days</p>
        </div>
        <dl className={styles.wStatGrid}>
          {stats.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{formatNumber(v)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Card>
  );
}

function GitHubLock({ slot, state }: WidgetProps<GitHubState> & { slot: LockSlot }) {
  const who = handle(state.user);
  if (slot === 'inline') return <LockInline>{`${GH.streak}-day streak · ${formatNumber(GH.total)} commits`}</LockInline>;
  if (slot === 'circular')
    return (
      <LockCircle label={`${GH.streak} day streak`}>
        <span className={styles.lkBig}>{GH.streak}</span>
        <span className={styles.lkSmall}>days</span>
      </LockCircle>
    );
  return (
    <LockRect label={`GitHub ${who}: ${GH.streak} day streak`}>
      <span className={styles.lkEyebrowCase}>{who}</span>
      <span className={styles.lkBig}>{`${GH.streak}-day streak`}</span>
      <span className={styles.lkSmall}>{`${formatNumber(GH.total)} commits this year`}</span>
    </LockRect>
  );
}

function GitHubControls({ family, state, setState }: WidgetProps<GitHubState>) {
  return (
    <>
      <Chips
        label="Shows"
        value={family === 'medium' && state.mode === 'repo' ? 'profile' : state.mode}
        options={[
          { value: 'profile', label: 'Profile' },
          { value: 'heatmap', label: 'heatmap' },
          ...(family === 'small' ? [{ value: 'repo' as const, label: 'owner/repo, stars' }] : []),
        ]}
        onChange={(mode) => setState({ ...state, mode })}
      />
      {state.mode === 'heatmap' ? (
        <Chips
          label="Graph theme"
          value={state.theme}
          options={[
            { value: '', label: 'Default' },
            ...Object.keys(HEAT_THEMES).map((k) => ({ value: k, label: k })),
          ]}
          onChange={(theme) => setState({ ...state, theme })}
        />
      ) : null}
      <TextField
        label="Username"
        value={state.user}
        placeholder="your-username"
        onChange={(v) => setState({ ...state, user: v.replace(/[^A-Za-z0-9-]/g, '').slice(0, 39) })}
      />
      <Note>Sample numbers. The widget reads yours with a GitHub token saved in the Keychain.</Note>
    </>
  );
}

export const github = defineWidget<GitHubState>({
  id: 'github',
  name: 'GitHub Stats',
  group: 'Your data',
  accent: ACCENTS.github,
  file: 'MyGitHubStats.js',
  path: `${REPO_BLOB}/GitHubStats%20Widget/MyGitHubStats.js`,
  guide: '/docs/widgets/github-stats-widget',
  initial: { mode: 'heatmap', theme: '', user: 'rushhiii' },
  Preview: GitHubPreview,
  Controls: GitHubControls,
  families: ['small', 'medium', 'large'],
  Lock: GitHubLock,
  parameter: (s, family) =>
    s.mode === 'heatmap'
      ? ['heatmap', s.theme].filter(Boolean).join(', ')
      : s.mode === 'repo' && family === 'small'
        ? 'rushhiii/Scriptable-IOSWidgets, stars'
        : '',
  code: (s) => [
    comment('// Run once in Scriptable to save a GitHub token'),
    line('Keychain.set("github_token", "YOUR_GITHUB_TOKEN");'),
    blank,
    comment('// Then set your username at the top of the script'),
    line(`const username = "${handle(s.user).slice(1)}";`),
  ],
});

// ─────────────────────────────────────────────────────────────
// Quotes (Google Sheet)
// ─────────────────────────────────────────────────────────────

const SHEET_QUOTES: Record<string, { name: string; quotes: { text: string; author: string }[] }> = {
  aurelius: {
    name: 'Aurelius',
    quotes: [
      { text: 'Waste no more time arguing about what a good man should be. Be one.', author: 'Marcus Aurelius' },
      { text: 'The happiness of your life depends upon the quality of your thoughts.', author: 'Marcus Aurelius' },
      { text: 'You have power over your mind, not outside events. Realize this, and you will find strength.', author: 'Marcus Aurelius' },
    ],
  },
  gita: {
    name: 'Gita',
    quotes: [
      { text: 'You have a right to your actions, but never to the fruits of your actions.', author: 'Bhagavad Gita 2.47' },
      { text: 'It is better to do your own duty imperfectly than another’s duty perfectly.', author: 'Bhagavad Gita 3.35' },
    ],
  },
  zen: {
    name: 'Zen',
    quotes: [
      { text: 'Before enlightenment, chop wood, carry water. After enlightenment, chop wood, carry water.', author: 'Zen proverb' },
      { text: 'In the beginner’s mind there are many possibilities, in the expert’s there are few.', author: 'Shunryu Suzuki' },
    ],
  },
  machiavelli: {
    name: 'Machiavelli',
    quotes: [
      { text: 'Everyone sees what you appear to be, few experience what you really are.', author: 'Niccolò Machiavelli' },
      { text: 'Never was anything great achieved without danger.', author: 'Niccolò Machiavelli' },
    ],
  },
  fyodor: {
    name: 'Dostoevsky',
    quotes: [
      { text: 'Pain and suffering are always inevitable for a large intelligence and a deep heart.', author: 'Fyodor Dostoevsky' },
      { text: 'To go wrong in one’s own way is better than to go right in someone else’s.', author: 'Fyodor Dostoevsky' },
    ],
  },
  kafka: {
    name: 'Kafka',
    quotes: [
      { text: 'A book must be the axe for the frozen sea within us.', author: 'Franz Kafka' },
      { text: 'A cage went in search of a bird.', author: 'Franz Kafka' },
    ],
  },
};

type SheetQuoteState = { category: string; index: number };

function SheetQuotePreview({ family, state }: WidgetProps<SheetQuoteState>) {
  const cat = SHEET_QUOTES[state.category] ?? SHEET_QUOTES.aurelius;
  const q = cat.quotes[state.index % cat.quotes.length];
  return (
    <Card family={family} accent={ACCENTS.quote} label={`Quote by ${q.author}: ${q.text}`}>
      <Eyebrow right={<IconRight icon={Quote} />}>{`Quote · ${cat.name}`}</Eyebrow>
      <Grow />
      <p className={`${styles.wQuote} ${family === 'medium' ? styles.wQuoteMedium : family === 'large' ? styles.wQuoteLarge : ''}`}>“{q.text}”</p>
      <Grow />
      <p className={styles.wCaption}>— {q.author}</p>
    </Card>
  );
}

// MyQuotes and the light version draw the same Lock Screen: the quote, then the author.
function QuoteLockSlots({ slot, text, author }: { slot: LockSlot; text: string; author: string }) {
  if (slot === 'inline') return <LockInline>{`“${text}”`}</LockInline>;
  // Neither script has a circular layout of its own.
  if (slot === 'circular') return null;
  return (
    <LockRect label={`Quote by ${author}: ${text}`}>
      <span className={styles.lkQuote}>“{text}”</span>
      <span className={styles.lkSmall}>— {author}</span>
    </LockRect>
  );
}

function SheetQuoteLock({ slot, state }: WidgetProps<SheetQuoteState> & { slot: LockSlot }) {
  const cat = SHEET_QUOTES[state.category] ?? SHEET_QUOTES.aurelius;
  const q = cat.quotes[state.index % cat.quotes.length];
  return <QuoteLockSlots slot={slot} text={q.text} author={q.author} />;
}

function SheetQuoteControls({ state, setState }: WidgetProps<SheetQuoteState>) {
  return (
    <>
      <Chips
        label="Category"
        value={state.category}
        options={Object.keys(SHEET_QUOTES).map((value) => ({ value, label: value }))}
        onChange={(category) => setState({ category, index: 0 })}
      />
      <ActionButton icon={RotateCcw} onClick={() => setState({ ...state, index: state.index + 1 })}>
        Next quote, as on the next refresh
      </ActionButton>
      <Note>Sample quotes. The widget reads them from a Google Sheet, which can be yours.</Note>
    </>
  );
}

export const quotes = defineWidget<SheetQuoteState>({
  id: 'quotes',
  name: 'Quotes',
  group: 'No setup',
  accent: ACCENTS.quote,
  file: 'MyQuotes.js',
  path: `${REPO_BLOB}/Quote%20Widget/MyQuotes.js`,
  guide: '/docs/widgets/quote-widget',
  initial: { category: 'aurelius', index: 0 },
  Preview: SheetQuotePreview,
  Controls: SheetQuoteControls,
  families: ['small', 'medium', 'large'],
  Lock: SheetQuoteLock,
  parameter: (s, family) => (family === 'small' || family === 'lock' ? s.category : `${s.category}, ${family === 'large' ? 'l' : 'm'}`),
  code: () => [
    comment('// Settings at the top of the script'),
    line('const USE_SHEET_COLORS = false;'),
    blank,
    comment('// Categories you can put in the parameter'),
    line('const validCategories = ["myquotes", "gita", "zen",'),
    line('  "machiavelli", "aurelius", "fyodor", "kafka"];'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Notion Quotes
// ─────────────────────────────────────────────────────────────

type NotionQuote = { text: string; author: string; source: string; reference?: string };

const NOTION_LIBRARY: NotionQuote[] = [
  { text: 'We suffer more often in imagination than in reality.', author: 'Seneca', source: 'Book', reference: 'Letters from a Stoic' },
  { text: 'It is not that we have a short time to live, but that we waste a lot of it.', author: 'Seneca', source: 'Book', reference: 'On the Shortness of Life' },
  { text: 'What you seek is seeking you.', author: 'Rumi', source: 'Poem' },
  { text: 'Let yourself be silently drawn by the strange pull of what you really love.', author: 'Rumi', source: 'Poem' },
  { text: 'The impediment to action advances action. What stands in the way becomes the way.', author: 'Marcus Aurelius', source: 'Book', reference: 'Meditations' },
  { text: 'Get busy living, or get busy dying.', author: 'Red', source: 'Movie', reference: 'The Shawshank Redemption' },
];

// The optional looks: "auto" colors by author, then by source; the rest are named palettes.
const AUTHOR_COLORS: Record<string, { bg: string; fg: string }> = {
  seneca: { bg: '#1a2d1a', fg: '#a0d8a0' },
  rumi: { bg: '#10281c', fg: '#86e0a9' },
  'marcus aurelius': { bg: '#2d2d1a', fg: '#f4d48a' },
};
const SOURCE_COLORS: Record<string, { bg: string; fg: string }> = {
  book: { bg: '#1a2d1a', fg: '#a0e0a0' },
  movie: { bg: '#1a1a2d', fg: '#a0c8ff' },
  poem: { bg: '#2d1a2d', fg: '#e0a0ff' },
};
const PALETTES: Record<string, { from: string; to: string; verse: string; ref: string }> = {
  sage: { from: '#e6ede3', to: '#c9d8c5', verse: '#1f3a2a', ref: '#3f6350' },
  lavender: { from: '#eae6f4', to: '#cfc8e6', verse: '#2b2250', ref: '#54498a' },
  peach: { from: '#f8e8dc', to: '#efcdb5', verse: '#4a2a18', ref: '#7a4425' },
  duskIndigo: { from: '#1e2233', to: '#3a3358', verse: '#f1ebdd', ref: '#b9a9d6' },
  ember: { from: '#2b211c', to: '#4a3226', verse: '#f6ebdd', ref: '#d9a066' },
};

type NotionQuoteState = { filter: string; theme: string; index: number };

function filtered(filter: string) {
  const [key, value] = filter.split(':');
  if (key === 'author') return NOTION_LIBRARY.filter((q) => q.author.toLowerCase().includes(value));
  if (key === 'source') return NOTION_LIBRARY.filter((q) => q.source.toLowerCase() === value);
  return NOTION_LIBRARY;
}

function notionLook(theme: string, q: NotionQuote): Look | undefined {
  if (theme === 'auto') {
    const t = AUTHOR_COLORS[q.author.toLowerCase()] ?? SOURCE_COLORS[q.source.toLowerCase()];
    if (!t) return undefined;
    return { bg1: t.bg, bg2: t.bg, text: t.fg, sec: `${t.fg}b3`, accent: t.fg, track: `${t.fg}33` };
  }
  const p = PALETTES[theme];
  return p ? { bg1: p.from, bg2: p.to, text: p.verse, sec: p.ref, accent: p.ref, track: `${p.ref}33` } : undefined;
}

function NotionQuotePreview({ family, state }: WidgetProps<NotionQuoteState>) {
  const list = filtered(state.filter);
  const q = list[state.index % list.length];
  const media = q.source === 'Movie';
  const attribution = media && q.reference ? q.reference : q.author;
  return (
    <Card family={family} accent={ACCENTS.quote} look={notionLook(state.theme, q)} label={`Quote by ${q.author}: ${q.text}`}>
      <Eyebrow right={<IconRight icon={Quote} />}>{`Quote · ${q.source}`}</Eyebrow>
      <Grow />
      <p className={`${styles.wQuoteSerif} ${family === 'medium' ? styles.wQuoteSerifMedium : family === 'large' ? styles.wQuoteSerifLarge : ''}`}>“{q.text}”</p>
      <Grow />
      <p className={styles.wCaptionItalic}>— {attribution}</p>
    </Card>
  );
}

// The Notion script's own Lock Screen: an italic line inline, the quote mark and
// author in the circle, and the quote alone (no author) in the rectangle.
function NotionQuoteLock({ slot, state }: WidgetProps<NotionQuoteState> & { slot: LockSlot }) {
  const list = filtered(state.filter);
  const q = list[state.index % list.length];
  const attribution = q.source === 'Movie' && q.reference ? q.reference : q.author;
  if (slot === 'inline') {
    const short = q.text.length > 25 ? `${q.text.slice(0, 24).trimEnd()}…` : q.text;
    return <LockInline><span className={styles.lkItalic}>{short}</span></LockInline>;
  }
  if (slot === 'circular')
    return (
      <LockCircle label={`Quote by ${attribution}`}>
        <span className={styles.lkBig}>❝</span>
        <span className={`${styles.lkSmall} ${styles.lkItalic}`}>{attribution}</span>
      </LockCircle>
    );
  return (
    <LockRect label={`Quote: ${q.text}`}>
      <span className={styles.lkQuote}>“{q.text}”</span>
    </LockRect>
  );
}

function NotionQuoteControls({ state, setState }: WidgetProps<NotionQuoteState>) {
  return (
    <>
      <Chips
        label="Filter"
        value={state.filter}
        options={[
          { value: '', label: 'Everything' },
          { value: 'author:seneca', label: 'author:seneca' },
          { value: 'author:rumi', label: 'author:rumi' },
          { value: 'source:book', label: 'source:book' },
          { value: 'source:movie', label: 'source:movie' },
        ]}
        onChange={(filter) => setState({ ...state, filter, index: 0 })}
      />
      <Chips
        label="Look"
        value={state.theme}
        options={[
          { value: '', label: 'Default' },
          { value: 'auto', label: 'theme:auto' },
          ...Object.keys(PALETTES).map((k) => ({ value: k, label: `theme:${k}` })),
        ]}
        onChange={(theme) => setState({ ...state, theme })}
      />
      <ActionButton icon={RotateCcw} onClick={() => setState({ ...state, index: state.index + 1 })}>
        next
      </ActionButton>
      <Note>Sample quotes. The widget reads yours from a Notion database you connect in the setup guide.</Note>
    </>
  );
}

export const notionQuotes = defineWidget<NotionQuoteState>({
  id: 'notion-quotes',
  name: 'Notion Quotes',
  group: 'Your data',
  accent: ACCENTS.quote,
  file: 'NotionQuotes.js',
  path: `${REPO_BLOB}/Quote%20Widget/NotionQuotes.js`,
  guide: '/docs/widgets/notion-quotes',
  initial: { filter: '', theme: '', index: 0 },
  Preview: NotionQuotePreview,
  Controls: NotionQuoteControls,
  families: ['small', 'medium', 'large'],
  Lock: NotionQuoteLock,
  parameter: (s) => [s.filter, s.theme ? `theme:${s.theme}` : ''].filter(Boolean).join(','),
  code: () => [
    comment('// Run once in Scriptable to save your Notion secret'),
    line('Keychain.set("notion_token", "YOUR_NOTION_SECRET");'),
    blank,
    comment('// The database ID goes in the shared MasterConfig script'),
    line('notion: {'),
    line('  quotesDatabaseId: "YOUR_QUOTES_DATABASE_ID",'),
    line('},'),
  ],
});

// ─────────────────────────────────────────────────────────────
// Quote of the day (light version, zenquotes.io)
// ─────────────────────────────────────────────────────────────

const ZEN_SAMPLES = [
  { text: 'Well begun is half done.', author: 'Aristotle' },
  { text: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { text: 'The journey of a thousand miles begins with one step.', author: 'Lao Tzu' },
];

type LightQuoteState = { look: '' | 'dark' | 'light' | 'ipad'; index: number };

const FIXED_LOOKS: Record<'dark' | 'light', Look> = {
  dark: { bg1: '#1c1c1e', bg2: '#0a0a0a', text: '#ffffff', sec: '#98989f', accent: ACCENTS.quote.dark, track: '#2c2c2e' },
  light: { bg1: '#ffffff', bg2: '#f2f2f7', text: '#000000', sec: '#6c6c70', accent: ACCENTS.quote.light, track: '#e5e5ea' },
};

function LightQuotePreview({ family, state }: WidgetProps<LightQuoteState>) {
  const q = ZEN_SAMPLES[state.index % ZEN_SAMPLES.length];
  const look = state.look === 'dark' || state.look === 'light' ? FIXED_LOOKS[state.look] : undefined;
  return (
    <Card
      family={family}
      accent={ACCENTS.quote}
      look={look}
      transparent={state.look === 'ipad'}
      label={`Quote of the day by ${q.author}: ${q.text}`}
    >
      <Eyebrow right={<IconRight icon={Quote} />}>{family === 'small' ? 'Quote' : 'Quote of the day'}</Eyebrow>
      <Grow />
      <p className={`${styles.wQuoteLight} ${family === 'medium' ? styles.wQuoteLightMedium : family === 'large' ? styles.wQuoteLightLarge : ''}`}>“{q.text}”</p>
      <Grow />
      <p className={styles.wCaption}>— {q.author}</p>
    </Card>
  );
}

function LightQuoteLock({ slot, state }: WidgetProps<LightQuoteState> & { slot: LockSlot }) {
  const q = ZEN_SAMPLES[state.index % ZEN_SAMPLES.length];
  return <QuoteLockSlots slot={slot} text={q.text} author={q.author} />;
}

function LightQuoteControls({ state, setState }: WidgetProps<LightQuoteState>) {
  return (
    <>
      <Chips
        label="Look"
        value={state.look}
        options={[
          { value: '', label: 'Follows the phone' },
          { value: 'dark', label: 'dark' },
          { value: 'light', label: 'light' },
          { value: 'ipad', label: 'ipad' },
        ]}
        onChange={(look) => setState({ ...state, look })}
      />
      <ActionButton icon={RotateCcw} onClick={() => setState({ ...state, index: state.index + 1 })}>
        Another day&apos;s quote
      </ActionButton>
      <Note>
        <code>ipad</code> drops the card for a transparent background. The quote comes from zenquotes.io, no account
        needed.
      </Note>
    </>
  );
}

export const quoteLight = defineWidget<LightQuoteState>({
  id: 'quote-light',
  name: 'Quote of the Day',
  group: 'No setup',
  accent: ACCENTS.quote,
  file: 'quote.js',
  path: `${REPO_BLOB}/Quote%20Widget/light%20version/quote.js`,
  guide: '/docs/widgets/quote-light',
  initial: { look: '', index: 0 },
  Preview: LightQuotePreview,
  Controls: LightQuoteControls,
  families: ['small', 'medium', 'large'],
  Lock: LightQuoteLock,
  parameter: (s) => s.look,
  code: () => [
    comment('// No settings, no key: the quote comes from zenquotes.io'),
    line('const QUOTE_API_URL = "https://zenquotes.io/api/today";'),
    blank,
    comment('// It refreshes about every 3 hours'),
  ],
});
