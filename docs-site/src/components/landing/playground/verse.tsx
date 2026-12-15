import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, RotateCcw } from "lucide-react";
import { ACCENTS } from "../WidgetPreviews";
import {
  ActionButton,
  Card,
  Chips,
  Eyebrow,
  Grow,
  IconRight,
  LockCircle,
  LockInline,
  LockRect,
  Note,
  REPO_BLOB,
  blank,
  comment,
  defineWidget,
  line,
  seeded,
  styles,
  type Family,
  type LockSlot,
  type WidgetProps,
} from "./kit";

// ─────────────────────────────────────────────────────────────
// Verse of the Day: the built-in King James verses, and other
// translations loaded live from bible-api.com, like the script does.
// ─────────────────────────────────────────────────────────────

type Topic =
  "hope" | "peace" | "strength" | "love" | "faith" | "wisdom" | "comfort";
type Translation = "kjv" | "bsb" | "web" | "asv" | "bbe" | "darby";
type VerseState = {
  topic: "" | Topic;
  random: boolean;
  translation: Translation;
  step: number;
};

// Copied from VerseOfTheDay.js: the same 42 King James verses, in the same order.
const VERSES: Record<Topic, [string, string][]> = {
  hope: [
    [
      "Jeremiah 29:11",
      "For I know the thoughts that I think toward you, saith the LORD, thoughts of peace, and not of evil, to give you an expected end.",
    ],
    [
      "Romans 15:13",
      "Now the God of hope fill you with all joy and peace in believing, that ye may abound in hope, through the power of the Holy Ghost.",
    ],
    [
      "Isaiah 40:31",
      "But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.",
    ],
    [
      "Psalm 31:24",
      "Be of good courage, and he shall strengthen your heart, all ye that hope in the LORD.",
    ],
    [
      "Romans 8:28",
      "And we know that all things work together for good to them that love God, to them who are the called according to his purpose.",
    ],
    [
      "Lamentations 3:22-23",
      "It is of the LORD’S mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
    ],
  ],
  peace: [
    [
      "John 14:27",
      "Peace I leave with you, my peace I give unto you: not as the world giveth, give I unto you. Let not your heart be troubled, neither let it be afraid.",
    ],
    [
      "Isaiah 26:3",
      "Thou wilt keep him in perfect peace, whose mind is stayed on thee: because he trusteth in thee.",
    ],
    [
      "Psalm 4:8",
      "I will both lay me down in peace, and sleep: for thou, LORD, only makest me dwell in safety.",
    ],
    [
      "Matthew 11:28",
      "Come unto me, all ye that labour and are heavy laden, and I will give you rest.",
    ],
    [
      "2 Thessalonians 3:16",
      "Now the Lord of peace himself give you peace always by all means. The Lord be with you all.",
    ],
    [
      "Colossians 3:15",
      "And let the peace of God rule in your hearts, to the which also ye are called in one body; and be ye thankful.",
    ],
  ],
  strength: [
    [
      "Philippians 4:13",
      "I can do all things through Christ which strengtheneth me.",
    ],
    [
      "Joshua 1:9",
      "Have not I commanded thee? Be strong and of a good courage; be not afraid, neither be thou dismayed: for the LORD thy God is with thee whithersoever thou goest.",
    ],
    [
      "Isaiah 41:10",
      "Fear thou not; for I am with thee: be not dismayed; for I am thy God: I will strengthen thee; yea, I will help thee; yea, I will uphold thee with the right hand of my righteousness.",
    ],
    [
      "Psalm 46:1",
      "God is our refuge and strength, a very present help in trouble.",
    ],
    [
      "2 Corinthians 12:9",
      "And he said unto me, My grace is sufficient for thee: for my strength is made perfect in weakness. Most gladly therefore will I rather glory in my infirmities, that the power of Christ may rest upon me.",
    ],
    [
      "Isaiah 40:29",
      "He giveth power to the faint; and to them that have no might he increaseth strength.",
    ],
  ],
  love: [
    [
      "John 3:16",
      "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
    ],
    ["1 John 4:19", "We love him, because he first loved us."],
    ["1 John 4:8", "He that loveth not knoweth not God; for God is love."],
    [
      "John 15:13",
      "Greater love hath no man than this, that a man lay down his life for his friends.",
    ],
    [
      "Romans 5:8",
      "But God commendeth his love toward us, in that, while we were yet sinners, Christ died for us.",
    ],
    ["1 Corinthians 16:14", "Let all your things be done with charity."],
  ],
  faith: [
    [
      "Hebrews 11:1",
      "Now faith is the substance of things hoped for, the evidence of things not seen.",
    ],
    [
      "Proverbs 3:5-6",
      "Trust in the LORD with all thine heart; and lean not unto thine own understanding. In all thy ways acknowledge him, and he shall direct thy paths.",
    ],
    ["2 Corinthians 5:7", "(For we walk by faith, not by sight:)"],
    [
      "Ephesians 2:8",
      "For by grace are ye saved through faith; and that not of yourselves: it is the gift of God:",
    ],
    [
      "Mark 9:23",
      "Jesus said unto him, If thou canst believe, all things are possible to him that believeth.",
    ],
    [
      "Romans 10:17",
      "So then faith cometh by hearing, and hearing by the word of God.",
    ],
  ],
  wisdom: [
    [
      "James 1:5",
      "If any of you lack wisdom, let him ask of God, that giveth to all men liberally, and upbraideth not; and it shall be given him.",
    ],
    [
      "Proverbs 1:7",
      "The fear of the LORD is the beginning of knowledge: but fools despise wisdom and instruction.",
    ],
    [
      "Psalm 119:105",
      "Thy word is a lamp unto my feet, and a light unto my path.",
    ],
    [
      "Proverbs 16:3",
      "Commit thy works unto the LORD, and thy thoughts shall be established.",
    ],
    [
      "Proverbs 4:23",
      "Keep thy heart with all diligence; for out of it are the issues of life.",
    ],
    [
      "Colossians 3:23",
      "And whatsoever ye do, do it heartily, as to the Lord, and not unto men;",
    ],
  ],
  comfort: [
    ["Psalm 23:1", "The LORD is my shepherd; I shall not want."],
    [
      "Matthew 5:4",
      "Blessed are they that mourn: for they shall be comforted.",
    ],
    [
      "Psalm 34:18",
      "The LORD is nigh unto them that are of a broken heart; and saveth such as be of a contrite spirit.",
    ],
    [
      "Revelation 21:4",
      "And God shall wipe away all tears from their eyes; and there shall be no more death, neither sorrow, nor crying, neither shall there be any more pain: for the former things are passed away.",
    ],
    [
      "Psalm 147:3",
      "He healeth the broken in heart, and bindeth up their wounds.",
    ],
    [
      "Deuteronomy 31:8",
      "And the LORD, he it is that doth go before thee; he will be with thee, he will not fail thee, neither forsake thee: fear not, neither be dismayed.",
    ],
  ],
};
const TRANSLATIONS: Record<Translation, string> = {
  kjv: "King James Version",
  bsb: "Berean Standard Bible",
  web: "World English Bible",
  asv: "American Standard Version",
  bbe: "Bible in Basic English",
  darby: "Darby Translation",
};

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

// Same choice as the script: one verse per day in a shuffled order, or a
// random one at each refresh. `step` stands in for the days or refreshes
// that the buttons move through.
function chooseVerse(state: VerseState, now: Date) {
  const list = state.topic
    ? VERSES[state.topic].map(([ref, text]) => ({
        ref,
        text,
        topic: state.topic as Topic,
      }))
    : (Object.entries(VERSES) as [Topic, [string, string][]][]).flatMap(
        ([topic, vs]) => vs.map(([ref, text]) => ({ ref, text, topic })),
      );
  const day =
    Math.floor(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000,
    ) + (state.random ? 0 : state.step);
  const index = state.random
    ? Math.floor(seeded(state.step + 1)() * list.length)
    : (day * 11 + 5) % list.length;
  return list[index];
}

// Other translations, fetched once per verse and kept for the visit.
// null means the request failed, so the preview shows the KJV as offline.
// The fetch waits a moment, so clicking through verses quickly doesn't
// send a request for each one (bible-api.com limits how often you can ask).
const LOADED = new Map<string, string | null>();
const PENDING = new Set<string>();

function useTranslation(ref: string, translation: Translation) {
  const key = `${translation}|${ref}`;
  const [, setVersion] = useState(0);
  useEffect(() => {
    if (translation === "kjv" || LOADED.has(key) || PENDING.has(key)) return;
    const timer = window.setTimeout(() => {
      PENDING.add(key);
      fetch(
        `https://bible-api.com/${encodeURIComponent(ref)}?translation=${translation}`,
      )
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { text?: string } | null) => {
          const text = String(data?.text ?? "")
            .replace(/<[^>]*>|\{[^}]*\}/g, "")
            .replace(/\s+/g, " ")
            .trim();
          LOADED.set(key, text || null);
        })
        .catch(() => LOADED.set(key, null))
        .finally(() => {
          PENDING.delete(key);
          setVersion((v) => v + 1);
        });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [key, ref, translation]);
  if (translation === "kjv") return { status: "ready" as const };
  if (!LOADED.has(key)) return { status: "loading" as const };
  const text = LOADED.get(key);
  return text
    ? { status: "ready" as const, text }
    : { status: "offline" as const };
}

// Bigger type for shorter verses, the same steps as the script.
function verseSize(family: Family, length: number) {
  const steps =
    family === "small" ? [15, 13, 12] : family === "large" ? [26, 22, 19] : [19, 16, 14];
  return length <= 80 ? steps[0] : length <= 140 ? steps[1] : steps[2];
}

// Like minimumScaleFactor in the script: a verse too long for its card
// shrinks, down to half its size, until it fits.
export function useFitText(base: number, deps: unknown[]) {
  const ref = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const card = el?.closest<HTMLElement>('[role="group"]');
    if (!el || !card) return;
    let size = base;
    el.style.fontSize = `${size}px`;
    const over = () =>
      el.scrollHeight > el.clientHeight + 1 ||
      card.scrollHeight > card.clientHeight + 1;
    while (over() && size > base / 2) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, ...deps]);
  return ref;
}

function VersePreview({ family, state, now }: WidgetProps<VerseState>) {
  const verse = chooseVerse(state, now);
  const loaded = useTranslation(verse.ref, state.translation);
  const text =
    loaded.status === "ready" && "text" in loaded && loaded.text
      ? loaded.text
      : verse.text;
  const shown: Translation =
    loaded.status === "ready" ? state.translation : "kjv";
  const label =
    family === "small"
      ? "Verse"
      : state.topic
        ? `Verse · ${capital(state.topic)}`
        : "Verse of the day";
  const caption = `${verse.ref} · ${shown.toUpperCase()}${loaded.status === "offline" ? " · offline" : ""}`;
  const fitRef = useFitText(verseSize(family, text.length), [text, family]);
  return (
    <Card
      family={family}
      accent={ACCENTS.verse}
      label={`Verse of the day, ${verse.ref}: ${text}`}
    >
      <Eyebrow right={<IconRight icon={BookOpen} />}>{label}</Eyebrow>
      <Grow />
      <p
        ref={fitRef}
        className={styles.wVerse}
        style={{
          fontSize: verseSize(family, text.length),
          WebkitLineClamp: family === "small" ? 8 : family === "large" ? 12 : 5,
        }}
        aria-busy={loaded.status === "loading"}
      >
        {text}
      </p>
      <Grow />
      {family === "large" ? (
        <>
          <p className={styles.wVerseRef}>{verse.ref}</p>
          <p className={styles.wCaption}>
            {TRANSLATIONS[shown]}
            {loaded.status === "offline" ? " · offline" : ""}
          </p>
        </>
      ) : (
        <p className={styles.wCaption}>{caption}</p>
      )}
    </Card>
  );
}

// "1 John 4:18" → "1JO" and "4:18", for the round Lock Screen widget.
const bookCode = (ref: string) =>
  ref
    .replace(/\s+\d+:[\d-]+$/, "")
    .replace(/^(\d)\s+/, "$1")
    .slice(0, 3)
    .toUpperCase();
const chapterVerse = (ref: string) => (ref.match(/\d+:[\d-]+$/) || [""])[0];

function VerseLock({
  slot,
  state,
  now,
}: WidgetProps<VerseState> & { slot: LockSlot }) {
  const verse = chooseVerse(state, now);
  const loaded = useTranslation(verse.ref, state.translation);
  const text =
    loaded.status === "ready" && "text" in loaded && loaded.text
      ? loaded.text
      : verse.text;
  if (slot === "inline")
    return <LockInline>{`${verse.ref} · ${text}`}</LockInline>;
  if (slot === "circular")
    return (
      <LockCircle label={verse.ref}>
        <span className={styles.lkSmall}>{bookCode(verse.ref)}</span>
        <span className={styles.lkBig}>{chapterVerse(verse.ref)}</span>
      </LockCircle>
    );
  return (
    <LockRect label={`${verse.ref}: ${text}`}>
      <span className={styles.lkEyebrow}>{verse.ref}</span>
      <span className={styles.lkClamp3}>{text}</span>
    </LockRect>
  );
}

function VerseControls({ state, setState }: WidgetProps<VerseState>) {
  return (
    <>
      <Chips
        label="Topic"
        value={state.topic}
        options={[
          { value: "", label: "Every topic" },
          ...(Object.keys(VERSES) as Topic[]).map((t) => ({
            value: t,
            label: t,
          })),
        ]}
        onChange={(topic) => setState({ ...state, topic, step: 0 })}
      />
      <Chips
        label="Changes"
        value={state.random ? "random" : "daily"}
        options={[
          { value: "daily", label: "Once a day" },
          { value: "random", label: "random" },
        ]}
        onChange={(v) =>
          setState({ ...state, random: v === "random", step: 0 })
        }
      />
      <Chips
        label="Translation"
        value={state.translation}
        options={(Object.keys(TRANSLATIONS) as Translation[]).map((t) => ({
          value: t,
          label: t,
        }))}
        onChange={(translation) => setState({ ...state, translation })}
      />
      <ActionButton
        icon={RotateCcw}
        onClick={() => setState({ ...state, step: state.step + 1 })}
      >
        {state.random ? "Refresh the widget" : "Next day’s verse"}
      </ActionButton>
      <Note>
        The King James text is built into the script, so it works offline. Other
        translations load live from bible-api.com, here and in the widget.
      </Note>
    </>
  );
}

export const verseOfTheDay = defineWidget<VerseState>({
  id: "verse-of-the-day",
  name: "Verse of the Day",
  group: "No setup",
  accent: ACCENTS.verse,
  file: "VerseOfTheDay.js",
  path: `${REPO_BLOB}/Bible%20Verse%20Widget/VerseOfTheDay.js`,
  guide: "/docs/widgets/bible-verse-widget",
  initial: { topic: "", random: false, translation: "kjv", step: 0 },
  Preview: VersePreview,
  Controls: VerseControls,
  families: ["small", "medium", "large"],
  Lock: VerseLock,
  parameter: (s) =>
    [
      s.topic,
      s.random ? "random" : "",
      s.translation === "kjv" ? "" : s.translation,
    ]
      .filter(Boolean)
      .join(", "),
  code: (s) => [
    comment("// Settings at the top of the script"),
    line(`const TRANSLATION = "kjv"; // used when the parameter names none`),
    line("const REFRESH_HOURS = 3;"),
    blank,
    comment(
      `// ${s.topic ? `The "${s.topic}" verses` : "Seven topics, six verses each"}; add your own the same way`,
    ),
    line(`${s.topic || "hope"}: [`),
    line(
      `  ["${VERSES[s.topic || "hope"][0][0]}", "${VERSES[s.topic || "hope"][0][1].slice(0, 38)}…"],`,
    ),
    line("],"),
  ],
});
