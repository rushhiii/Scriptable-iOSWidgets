import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import {
  ArrowRight,
  ArrowUpRight,
  CodeXml,
  Database,
  Folder,
  Gauge,
  Hand,
  KeyRound,
  Layers,
  LayoutGrid,
  MousePointerClick,
  Plug,
  RectangleVertical,
  Smartphone,
} from 'lucide-react';
import styles from '@/components/landing/Landing.module.css';
import { Reveal, WidgetWall } from '@/components/landing/LandingClient';
import { Playground } from '@/components/landing/Playground';
import {
  ACCENTS,
  AqiWidget,
  BirthdayWidget,
  CarWidget,
  CountdownWidget,
  GitHubWidget,
  QuoteWidget,
  ScheduleWidget,
  TimeWidget,
  WeatherWidget,
  WearWidget,
} from '@/components/landing/WidgetPreviews';

export const metadata: Metadata = {
  title: { absolute: 'Scriptable iOS Widgets: sixteen widgets, one design' },
  description:
    'Free, open-source Scriptable widgets for iPhone and iPad: weather, air quality, countdowns, class schedule, quotes, Bible and Gita verses, GitHub stats and more. Home Screen and Lock Screen, light and dark, works offline.',
  alternates: { canonical: '/' },
};

const REPO = 'https://github.com/rushhiii/Scriptable-IOSWidgets';
const SCRIPTABLE = 'https://apps.apple.com/app/scriptable/id1405459188';
const SCRIPTABLE_DOCS = 'https://scriptable.app/docs/';

const ANATOMY = [
  { n: '01', term: 'Eyebrow', text: 'What you are looking at, in the widget’s accent color.' },
  { n: '02', term: 'Hero', text: 'The one number that matters, set large enough to read at a glance.' },
  { n: '03', term: 'Caption', text: 'The supporting detail, quieter, in secondary gray.' },
  { n: '04', term: 'Accent', text: 'One color per widget, with a brighter and a deeper version for dark and light mode.' },
  { n: '05', term: 'Never blank', text: 'Offline, a widget shows the last thing it loaded. When something is wrong, it says what to do.' },
];

const PALETTE = [
  { name: 'Time Progress', accent: ACCENTS.time },
  { name: 'Weather', accent: ACCENTS.weather },
  { name: 'Countdowns', accent: ACCENTS.countdown },
  { name: 'Birthday', accent: ACCENTS.birthday },
  { name: 'GitHub', accent: ACCENTS.github },
  { name: 'Schedule', accent: ACCENTS.schedule },
  { name: 'Quotes', accent: ACCENTS.quote },
  { name: 'Car', accent: ACCENTS.car },
];

const RELEASE = [
  {
    icon: MousePointerClick,
    title: 'Buttons and switches',
    text: 'Widgets can now have controls that run your script without opening the app. Notion Countdowns uses them to step to the next event and back.',
  },
  {
    icon: Hand,
    title: 'Your choice of tap action',
    text: 'Tapping a widget can open Scriptable, run or edit the script, or open a link. Buttons keep their own actions.',
  },
  {
    icon: Gauge,
    title: 'Progress bars and rings',
    text: 'Built-in progress views for widgets, instead of drawing them by hand.',
  },
  {
    icon: Layers,
    title: 'Transparent backgrounds',
    text: 'Widgets can sit directly on your wallpaper.',
  },
  {
    icon: RectangleVertical,
    title: 'Extra large portrait',
    text: 'A new tall widget size on iOS and iPadOS 27.',
  },
  {
    icon: Folder,
    title: 'Folders',
    text: 'Group scripts into folders with their own icon and color, synced over iCloud.',
  },
  {
    icon: LayoutGrid,
    title: 'A gallery to start from',
    text: 'Ready-made widgets and tools inside the app.',
  },
  {
    icon: CodeXml,
    title: 'A better editor',
    text: 'Code suggestions, a font picker and searchable logs.',
  },
];

const WIDGETS = [
  { name: 'Time Progress', slug: 'time-progress-widget', what: 'How much of the day, week, month or year is gone', source: 'No setup', accent: ACCENTS.time },
  { name: 'Weather', slug: 'weather-widget', what: 'The weather, said in one sentence', source: 'OpenWeather', accent: ACCENTS.weather },
  { name: 'Air Quality', slug: 'aqi-widget', what: 'AQI with the level as the color, or the temperature', source: 'OpenWeather', accent: ACCENTS.aqi },
  { name: 'Countdowns', slug: 'countdown-widget', what: 'Days until birthdays, anniversaries and dates', source: 'Google Sheets', accent: ACCENTS.countdown },
  { name: 'Countdowns for Notion', slug: 'notion-countdowns', what: 'Countdowns from Notion, with buttons and a color per event', source: 'Notion', accent: ACCENTS.countdown },
  { name: 'How Old Am I', slug: 'birthday-widget', what: 'Your age to the decimal and the next birthday', source: 'No setup', accent: ACCENTS.birthday },
  { name: 'Class Schedule', slug: 'schedule-widget', what: 'The class that matters right now, and the rest of the day', source: 'Google Sheets', accent: ACCENTS.schedule },
  { name: 'Quotes', slug: 'quote-widget', what: 'A quote that fits the widget, from a Google Sheet', source: 'Google Sheets', accent: ACCENTS.quote },
  { name: 'Quotes for Notion', slug: 'notion-quotes', what: 'Your own quotes, with filters and add-from-widget', source: 'Notion', accent: ACCENTS.quote },
  { name: 'Quote of the Day', slug: 'quote-light', what: 'A daily quote with nothing to set up', source: 'No setup', accent: ACCENTS.quote },
  { name: 'Verse of the Day', slug: 'bible-verse-widget', what: 'A Bible verse each day, by topic, in six translations', source: 'No setup', accent: ACCENTS.verse },
  { name: 'Bhagavad Gita', slug: 'gita-widget', what: 'A Gita verse each day, with arrows to step through it', source: 'No setup', accent: ACCENTS.gita },
  { name: 'GitHub Stats', slug: 'github-stats-widget', what: 'Streak, commits, languages or your contribution graph', source: 'GitHub', accent: ACCENTS.github },
  { name: 'Hindu Color Wear', slug: 'hindu-color-wear-widget', what: 'The color to wear today and why', source: 'No setup', accent: ACCENTS.wear },
  { name: 'Car', slug: 'toyota-widget', what: 'Mileage, fuel and lock status as a dashboard card', source: 'Typed in', accent: ACCENTS.car },
];

const NOTION_STEPS = [
  { icon: Database, title: 'A database', text: 'A Notion table with a Quote or Title column. Everything else is optional.' },
  { icon: Plug, title: 'An integration', text: 'Create one at notion.so, copy its secret, and connect it to the database.' },
  { icon: KeyRound, title: 'The Keychain', text: 'Save the secret once on your phone. It never goes in a script.' },
  { icon: Smartphone, title: 'The widget', text: 'Paste the database ID into MasterConfig, then add the widget.' },
];

function accentStyle(accent: { dark: string; light: string }): CSSProperties {
  return { '--a-dark': accent.dark, '--a-light': accent.light } as CSSProperties;
}

export default function HomePage() {
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>

      <header className={styles.nav}>
        <Link href="/" className={styles.brand} aria-label="Scriptable iOS Widgets, home">
          <span className={styles.brandMark} aria-hidden="true">
            {'{ }'}
          </span>
          <span>Scriptable Widgets</span>
        </Link>
        <nav className={styles.navLinks} aria-label="Main">
          <Link href="#playground">Playground</Link>
          <Link href="/docs/widgets">Widgets</Link>
          <Link href="/docs/installation">Install</Link>
          <Link href="/docs/changelog">Changelog</Link>
          <a href={REPO} className={styles.navGithub} target="_blank" rel="noreferrer">
            <FontAwesomeIcon icon={faGithub} className={styles.faIcon} aria-hidden="true" />
            <span>GitHub</span>
          </a>
        </nav>
      </header>

      <main id="main">
        {/* Hero */}
        <section className={styles.hero}>
          <div className={styles.heroGlow} aria-hidden="true" />
          <Reveal className={styles.heroText}>
            <Link href="#scriptable-1-8" className={styles.pill}>
              <span className={styles.pillDot} aria-hidden="true" />
              Ready for Scriptable 1.8: buttons in widgets
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
            <h1 className={styles.h1}>
              Sixteen widgets.
              <br />
              <em className={styles.serif}>One quiet design.</em>
            </h1>
            <p className={styles.lede}>
              Free, open-source widgets for Scriptable on iPhone and iPad: weather, air quality, countdowns, your class
              schedule, quotes, Bible and Gita verses, GitHub and more. Each one is a single script you paste in. They follow light and dark
              mode, fit the Lock Screen, and keep showing something useful when you&apos;re offline.
            </p>
            <div className={styles.ctaRow}>
              <Link href="/docs/widgets" className={styles.btnPrimary}>
                Browse the widgets
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link href="/docs/installation" className={styles.btnGhost}>
                Install in five minutes
              </Link>
            </div>
          </Reveal>

          <Reveal className={styles.heroWall} delay={120}>
            <WidgetWall>
              <CountdownWidget />
              <WeatherWidget />
              <GitHubWidget />
              <ScheduleWidget />
              <TimeWidget />
              <QuoteWidget />
              <AqiWidget />
              <BirthdayWidget />
              <CarWidget />
              <WearWidget />
            </WidgetWall>
          </Reveal>

          <dl className={styles.facts}>
            <div>
              <dt>Scripts</dt>
              <dd>16</dd>
            </div>
            <div>
              <dt>Sizes</dt>
              <dd>S · M · L · Lock</dd>
            </div>
            <div>
              <dt>Keys in code</dt>
              <dd>0</dd>
            </div>
            <div>
              <dt>License</dt>
              <dd>MIT</dd>
            </div>
          </dl>
        </section>

        {/* Playground */}
        <section className={styles.section} id="playground" aria-labelledby="playground-title">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>01 / Playground</p>
            <h2 id="playground-title" className={styles.h2}>
              Try every widget <em className={styles.serif}>before you install it.</em>
            </h2>
            <p className={styles.sectionLede}>
              Pick a widget, change its parameter, switch sizes and light or dark mode. The buttons on Notion Countdowns
              work, like they do on your Home Screen. When it looks right, copy the parameter, or flip the card to see the
              code behind it.
            </p>
          </Reveal>
          <Reveal>
            <Playground />
          </Reveal>
        </section>

        {/* Anatomy */}
        <section className={styles.section} aria-labelledby="anatomy">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>02 / The design</p>
            <h2 id="anatomy" className={styles.h2}>
              Every widget reads <em className={styles.serif}>the same way.</em>
            </h2>
            <p className={styles.sectionLede}>
              Learn one, and you can read all of them. The same three lines, the same spacing, the same card that
              matches your phone&apos;s appearance. Only the accent color changes.
            </p>
          </Reveal>

          <div className={styles.anatomy}>
            <Reveal className={styles.anatomyFigure}>
              <div className={styles.anatomyStage} data-appearance="dark">
                <div className={styles.anatomyScale}>
                  <CountdownWidget />
                </div>
                <span className={`${styles.tag} ${styles.tag1}`}>01</span>
                <span className={`${styles.tag} ${styles.tag2}`}>02</span>
                <span className={`${styles.tag} ${styles.tag3}`}>03</span>
              </div>
            </Reveal>
            <ol className={styles.anatomyList}>
              {ANATOMY.map((item, i) => (
                <Reveal as="li" key={item.n} delay={i * 60} className={styles.anatomyItem}>
                  <span className={styles.anatomyNum}>{item.n}</span>
                  <div>
                    <h3>{item.term}</h3>
                    <p>{item.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal className={styles.palette}>
            {PALETTE.map((p) => (
              <div key={p.name} className={styles.swatch} style={accentStyle(p.accent)}>
                <span className={styles.swatchChip} aria-hidden="true">
                  <span />
                  <span />
                </span>
                <span className={styles.swatchName}>{p.name}</span>
                <span className={styles.swatchHex}>
                  {p.accent.dark} / {p.accent.light}
                </span>
              </div>
            ))}
          </Reveal>
        </section>

        {/* Scriptable 1.8 */}
        <section className={`${styles.section} ${styles.sectionAlt}`} id="scriptable-1-8" aria-labelledby="release">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>03 / Scriptable 1.8</p>
            <h2 id="release" className={styles.h2}>
              Widgets you can <em className={styles.serif}>press.</em>
            </h2>
            <p className={styles.sectionLede}>
              Scriptable 1.8 arrived in November 2026, and it&apos;s the update widget makers were waiting for. Widgets
              can finally do things, not just show them. Notion Countdowns already has buttons, and the rest of the
              collection is built to grow into it.
            </p>
          </Reveal>

          <div className={styles.releaseGrid}>
            {RELEASE.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.title} delay={(i % 4) * 70} className={styles.releaseCard}>
                  <span className={styles.releaseIcon}>
                    <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </Reveal>
              );
            })}
          </div>
          <Reveal className={styles.releaseFoot}>
            <p>Scriptable is free on the App Store and needs iOS or iPadOS 17 or later.</p>
            <div className={styles.releaseLinks}>
              <a href={SCRIPTABLE} target="_blank" rel="noreferrer" className={styles.textLink}>
                Get Scriptable
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
              <a href={SCRIPTABLE_DOCS} target="_blank" rel="noreferrer" className={styles.textLink}>
                Scriptable documentation
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </section>

        {/* Widget index */}
        <section className={styles.section} aria-labelledby="widgets">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>04 / The collection</p>
            <h2 id="widgets" className={styles.h2}>
              Pick one. <em className={styles.serif}>Or all of them.</em>
            </h2>
          </Reveal>
          <ul className={styles.indexList}>
            {WIDGETS.map((w, i) => (
              <Reveal as="li" key={w.slug} delay={Math.min(i, 6) * 40}>
                <Link href={`/docs/widgets/${w.slug}`} className={styles.indexRow} style={accentStyle(w.accent)}>
                  <span className={styles.indexNum}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={styles.indexName}>{w.name}</span>
                  <span className={styles.indexWhat}>{w.what}</span>
                  <span className={styles.indexSource}>{w.source}</span>
                  <ArrowUpRight size={20} className={styles.indexArrow} aria-hidden="true" />
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Notion */}
        <section className={`${styles.section} ${styles.sectionAlt}`} aria-labelledby="notion">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>05 / Notion</p>
            <h2 id="notion" className={styles.h2}>
              Your Notion, <em className={styles.serif}>on your Home Screen.</em>
            </h2>
            <p className={styles.sectionLede}>
              Keep your quotes and important dates in Notion and see them without opening it. Setup takes about fifteen
              minutes, once, and the guide walks through every tap.
            </p>
          </Reveal>
          <ol className={styles.flow}>
            {NOTION_STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <Reveal as="li" key={step.title} delay={i * 80} className={styles.flowStep}>
                  <span className={styles.flowIcon}>
                    <Icon size={22} strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span className={styles.flowNum}>Step {i + 1}</span>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </Reveal>
              );
            })}
          </ol>
          <Reveal className={styles.ctaRow}>
            <Link href="/docs/guides/connect-notion" className={styles.btnPrimary}>
              Connect Notion, step by step
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
        </section>

        {/* Install */}
        <section className={styles.section} aria-labelledby="install">
          <Reveal as="header" className={styles.sectionHead}>
            <p className={styles.index}>06 / Install</p>
            <h2 id="install" className={styles.h2}>
              Three steps. <em className={styles.serif}>No build tools.</em>
            </h2>
          </Reveal>
          <ol className={styles.steps}>
            <Reveal as="li" className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <h3>Get Scriptable</h3>
              <p>A free app that runs JavaScript on iOS and turns it into widgets.</p>
            </Reveal>
            <Reveal as="li" delay={80} className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <h3>Paste a script</h3>
              <p>Copy a widget&apos;s code from GitHub, tap + in Scriptable, paste it and give it a name.</p>
            </Reveal>
            <Reveal as="li" delay={160} className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <h3>Add the widget</h3>
              <p>Long-press the Home Screen, add a Scriptable widget, and pick your script in Edit Widget.</p>
            </Reveal>
          </ol>
        </section>

        {/* Closing */}
        <section className={styles.closing}>
          <Reveal>
            <h2 className={styles.closingTitle}>
              Start with <em className={styles.serif}>one.</em>
            </h2>
            <div className={styles.ctaRow}>
              <Link href="/docs/widgets/time-progress-widget" className={styles.btnPrimary}>
                Try Time Progress, no setup
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <a href={REPO} className={styles.btnGhost} target="_blank" rel="noreferrer">
                <FontAwesomeIcon icon={faGithub} className={styles.faIcon} aria-hidden="true" />
                Star on GitHub
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>
          Made by{' '}
          <a href="https://github.com/rushhiii" target="_blank" rel="noreferrer">
            @rushhiii
          </a>
          . MIT license.
        </span>
        <nav aria-label="Footer">
          <Link href="/docs/home">Docs</Link>
          <Link href="/docs/changelog">Changelog</Link>
          <Link href="/docs/contributing">Contributing</Link>
          <a href={SCRIPTABLE_DOCS} target="_blank" rel="noreferrer">
            Scriptable docs
          </a>
          <a href={REPO} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </nav>
      </footer>
    </div>
  );
}
