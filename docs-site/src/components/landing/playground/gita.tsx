import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ACCENTS } from '../WidgetPreviews';
import {
  Card,
  Chips,
  Grow,
  LockCircle,
  LockInline,
  LockRect,
  Note,
  REPO_BLOB,
  blank,
  comment,
  defineWidget,
  line,
  styles,
  type Family,
  type LockSlot,
  type Look,
  type WidgetProps,
} from './kit';
import { useFitText } from './verse';

// ─────────────────────────────────────────────────────────────
// Granthāgāra: the Bhagavad Gita. The 43 built-in verses are copied from
// Granthagara.js; "all" loads any of the 701 verses live from the same
// free API the script uses.
// ─────────────────────────────────────────────────────────────

// [reference, English (Shri Purohit Swami, 1935), Sanskrit]
const VERSES: [string, string, string][] = [
  ['2.14', "Those external relations which bring cold and heat, pain and happiness, they come and go; they are not permanent. Endure them bravely, O Prince!", "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत ॥"],
  ['2.20', "It was not born; It will never die, nor once having been, can It cease to be. Unborn, Eternal, Ever-enduring, yet Most Ancient, the Spirit dies not when the body is dead.", "न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे ॥"],
  ['2.22', "As a man discards his threadbare robes and puts on new, so the Spirit throws off Its worn-out bodies and takes fresh ones.", "वासांसि जीर्णानि यथा विहाय\nनवानि गृह्णाति नरोऽपराणि ।\nतथा शरीराणि विहाय जीर्णा-\nन्यन्यानि संयाति नवानि देही ॥"],
  ['2.23', "Weapons cleave It not, fire burns It not, water drenches It not, and wind dries It not.", "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः ।\nन चैनं क्लेदयन्त्यापो न शोषयति मारुतः ॥"],
  ['2.27', "For death is as sure for that which is born, as birth is for that which is dead. Therefore grieve not for what is inevitable.", "जातस्य हि ध्रुवो मृत्युर्ध्रुवं जन्म मृतस्य च ।\nतस्मादपरिहार्येऽर्थे न त्वं शोचितुमर्हसि ॥"],
  ['2.38', "Look upon pleasure and pain, victory and defeat, with an equal eye. Make ready for the combat, and thou shalt commit no sin.", "सुखदुःखे समे कृत्वा लाभालाभौ जयाजयौ ।\nततो युद्धाय युज्यस्व नैवं पापमवाप्स्यसि ॥"],
  ['2.47', "But thou hast only the right to work, but none to the fruit thereof. Let not then the fruit of thy action be thy motive; nor yet be thou enamored of inaction.", "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"],
  ['2.48', "Perform all thy actions with mind concentrated on the Divine, renouncing attachment and looking upon success and failure with an equal eye. Spirituality implies equanimity.", "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥"],
  ['2.50', "When a man attains to Pure Reason, he renounces in this world the results of good and evil alike. Cling thou to Right Action. Spirituality is the real art of living.", "बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते ।\nतस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम् ॥"],
  ['2.56', "The sage, whose mind is unruffled in suffering, whose desire is not roused by enjoyment, who is without attachment, anger or fear — take him to be one who stands at that lofty level.", "दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः ।\nवीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते ॥"],
  ['2.62', "When a man dwells on the objects of sense, he creates an attraction for them; attraction develops into desire, and desire breeds anger.", "ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते ।\nसङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते ॥"],
  ['2.63', "Anger induces delusion; delusion, loss of memory; through loss of memory, reason is shattered; and loss of reason leads to destruction.", "क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः ।\nस्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥"],
  ['2.70', "He attains Peace, into whom desires flow as rivers into the ocean, which though brimming with water remains ever the same; not he whom desire carries away.", "आपूर्यमाणमचलप्रतिष्ठं\nसमुद्रमापः प्रविशन्ति यद्वत् ।\nतद्वत्कामा यं प्रविशन्ति सर्वे\nस शान्तिमाप्नोति न कामकामी ॥"],
  ['3.8', "Do thy duty as prescribed, for action for duty's sake is superior to inaction. Even the maintenance of the body would be impossible if man remained inactive.", "नियतं कुरु कर्म त्वं कर्म ज्यायो ह्यकर्मणः ।\nशरीरयात्रापि च ते न प्रसिद्ध्येदकर्मणः ॥"],
  ['3.19', "Therefore do thy duty perfectly, without care for the results, for he who does his duty disinterestedly attains the Supreme.", "तस्मादसक्तः सततं कार्यं कर्म समाचर ।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः ॥"],
  ['3.21', "For whatever a great man does, others imitate. People conform to the standard which he has set.", "यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः ।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते ॥"],
  ['3.35', "It is better to do thine own duty, however lacking in merit, than to do that of another, even though efficiently. It is better to die doing one's own duty, for to do the duty of another is fraught with danger.", "श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात् ।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः ॥"],
  ['4.7', "Whenever spirituality decays and materialism is rampant, then, O Arjuna, I reincarnate Myself!", "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥"],
  ['4.8', "To protect the righteous, to destroy the wicked and to establish the kingdom of God, I am reborn from age to age.", "परित्राणाय साधूनां विनाशाय च दुष्कृताम् ।\nधर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥"],
  ['4.18', "He who can see inaction in action, and action in inaction, is the wisest among men. He is a saint, even though he still acts.", "कर्मण्यकर्म यः पश्येदकर्मणि च कर्म यः ।\nस बुद्धिमान्मनुष्येषु स युक्तः कृत्स्नकर्मकृत् ॥"],
  ['4.38', "There is nothing in the world so purifying as wisdom; and he who is a perfect saint finds that at last in his own Self.", "न हि ज्ञानेन सदृशं पवित्रमिह विद्यते ।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति ॥"],
  ['5.10', "He who dedicates his actions to the Spirit, without any personal attachment to them, he is no more tainted by sin than the water lily is wetted by water.", "ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः ।\nलिप्यते न स पापेन पद्मपत्रमिवाम्भसा ॥"],
  ['5.18', "Sages look equally upon all, whether he be a minister of learning and humility, or an infidel, or whether it be a cow, an elephant or a dog.", "विद्याविनयसम्पन्ने ब्राह्मणे गवि हस्तिनि ।\nशुनि चैव श्वपाके च पण्डिताः समदर्शिनः ॥"],
  ['6.5', "Let him seek liberation by the help of his Highest Self, and let him never disgrace his own Self. For that Self is his only friend; yet it may also be his enemy.", "उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥"],
  ['6.6', "To him who has conquered his lower nature by Its help, the Self is a friend, but to him who has not done so, It is an enemy.", "बन्धुरात्मात्मनस्तस्य येनात्मैवात्मना जितः ।\nअनात्मनस्तु शत्रुत्वे वर्तेतात्मैव शत्रुवत् ॥"],
  ['6.17', "But for him who regulates his food and recreation, who is balanced in action, in sleep and in waking, it shall dispel all unhappiness.", "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु ।\nयुक्तस्वप्नावबोधस्य योगो भवति दुःखहा ॥"],
  ['6.19', "The wise man who has conquered his mind and is absorbed in the Self is as a lamp which does not flicker, since it stands sheltered from every wind.", "यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता ।\nयोगिनो यतचित्तस्य युञ्जतो योगमात्मनः ॥"],
  ['6.26', "When the volatile and wavering mind would wander, let him restrain it and bring it again to its allegiance to the Self.", "यतो यतो निश्चरति मनश्चञ्चलमस्थिरम् ।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत् ॥"],
  ['6.35', "Doubtless, O Mighty One, the mind is fickle and exceedingly difficult to restrain, but, O Son of Kunti, with practice and renunciation it can be done.", "श्रीभगवानुवाच ।\nअसंशयं महाबाहो मनो दुर्निग्रहं चलम् ।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥"],
  ['7.7', "O Arjuna! There is nothing higher than Me; all is strung upon Me as rows of pearls upon a thread.", "मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय ।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव ॥"],
  ['9.22', "But if a man will meditate on Me and Me alone, and will worship Me always and everywhere, I will take upon Myself the fulfillment of his aspiration, and I will safeguard whatsoever he shall attain.", "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥"],
  ['9.26', "Whatever a man offers to Me, whether it be a leaf, or a flower, or fruit, or water, I accept it, for it is offered with devotion and purity of mind.", "पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति ।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः ॥"],
  ['9.29', "I am the same to all beings. I favour none, and I hate none. But those who worship Me devotedly, they live in Me, and I in them.", "समोऽहं सर्वभूतेषु न मे द्वेष्योऽस्ति न प्रियः ।\nये भजन्ति तु मां भक्त्या मयि ते तेषु चाप्यहम् ॥"],
  ['10.20', "O Arjuna! I am the Self, seated in the hearts of all beings; I am the beginning and the life, and I am the end of them all.", "अहमात्मा गुडाकेश सर्वभूताशयस्थितः ।\nअहमादिश्च मध्यं च भूतानामन्त एव च ॥"],
  ['12.15', "He who does not harm the world, and whom the world cannot harm, who is not carried away by any impulse of joy, anger or fear, such a one is My beloved.", "यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः ।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः ॥"],
  ['13.28', "He who can see the Supreme Lord in all beings, the Imperishable amidst the perishable, he it is who really sees.", "समं सर्वेषु भूतेषु तिष्ठन्तं परमेश्वरम् ।\nविनश्यत्स्वविनश्यन्तं यः पश्यति स पश्यति ॥"],
  ['15.15', "I am enthroned in the hearts of all; memory, wisdom and discrimination owe their origins to Me. I am He Who is to be realised in the scriptures; I inspire their wisdom and I know their truth.", "सर्वस्य चाहं हृदि सन्निविष्टो\nमत्तः स्मृतिर्ज्ञानमपोहनञ्च ।\nवेदैश्च सर्वैरहमेव वेद्यो\nवेदान्तकृद्वेदविदेव चाहम् ॥"],
  ['16.21', "The gates of hell are three: lust, wrath and avarice. They destroy the Self. Avoid them.", "त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः ।\nकामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत् ॥"],
  ['17.15', "Speech that hurts no one, that is true, is pleasant to listen to and beneficial, and the constant study of the scriptures — this is austerity in speech.", "अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत् ।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते ॥"],
  ['18.46', "Man reaches perfection by dedicating his actions to God, Who is the source of all being, and fills everything.", "यतः प्रवृत्तिर्भूतानां येन सर्वमिदं ततम् ।\nस्वकर्मणा तमभ्यर्च्य सिद्धिं विन्दति मानवः ॥"],
  ['18.63', "Thus have I revealed to thee the Truth, the Mystery of mysteries. Having thought it over, thou art free to act as thou wilt.", "इति ते ज्ञानमाख्यातं गुह्याद्गुह्यतरं मया ।\nविमृश्यैतदशेषेण यथेच्छसि तथा कुरु ॥"],
  ['18.66', "Give up then thy earthly duties, surrender thyself to Me only. Do not be anxious; I will absolve thee from all thy sin.", "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥"],
  ['18.78', "Wherever is the Lord Shri Krishna, the Prince of Wisdom, and wherever is Arjuna, the Great Archer, I am more than convinced that good fortune, victory, happiness and righteousness will follow.", "यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥"],
];

const CHAPTERS: [string, string, string, string][] = [
  ['अर्जुन विषाद योग', 'Arjuna Vishada Yoga', 'Arjuna Viṣāda Yoga', "Arjuna's Dejection"],
  ['सांख्य योग', 'Sankhya Yoga', 'Sāṃkhya Yoga', 'The Yoga of Knowledge'],
  ['कर्म योग', 'Karma Yoga', 'Karma Yoga', 'The Yoga of Action'],
  ['ज्ञान कर्म संन्यास योग', 'Jnana Karma Sanyasa Yoga', 'Jñāna Karma Sannyāsa Yoga', 'Knowledge and Renunciation'],
  ['कर्म संन्यास योग', 'Karma Sanyasa Yoga', 'Karma Sannyāsa Yoga', 'Renunciation of Action'],
  ['आत्म संयम योग', 'Atma Samyama Yoga', 'Ātma Saṃyama Yoga', 'The Yoga of Meditation'],
  ['ज्ञान विज्ञान योग', 'Jnana Vijnana Yoga', 'Jñāna Vijñāna Yoga', 'Knowledge and Realization'],
  ['अक्षर ब्रह्म योग', 'Akshara Brahma Yoga', 'Akṣara Brahma Yoga', 'The Imperishable Brahman'],
  ['राज विद्या राज गुह्य योग', 'Raja Vidya Raja Guhya Yoga', 'Rāja Vidyā Rāja Guhya Yoga', 'Royal Knowledge'],
  ['विभूति योग', 'Vibhuti Yoga', 'Vibhūti Yoga', 'Divine Manifestations'],
  ['विश्वरूप दर्शन योग', 'Vishwarupa Darshana Yoga', 'Viśvarūpa Darśana Yoga', 'The Universal Form'],
  ['भक्ति योग', 'Bhakti Yoga', 'Bhakti Yoga', 'The Yoga of Devotion'],
  ['क्षेत्र क्षेत्रज्ञ विभाग योग', 'Kshetra Kshetragna Vibhaga Yoga', 'Kṣetra Kṣetrajña Vibhāga Yoga', 'The Field and Its Knower'],
  ['गुणत्रय विभाग योग', 'Gunatraya Vibhaga Yoga', 'Guṇatraya Vibhāga Yoga', 'The Three Gunas'],
  ['पुरुषोत्तम योग', 'Purushottama Yoga', 'Puruṣottama Yoga', 'The Supreme Person'],
  ['दैवासुर संपद् विभाग योग', 'Daivasura Sampad Vibhaga Yoga', 'Daivāsura Sampad Vibhāga Yoga', 'Divine and Demonic Natures'],
  ['श्रद्धात्रय विभाग योग', 'Shraddhatraya Vibhaga Yoga', 'Śraddhātraya Vibhāga Yoga', 'The Three Kinds of Faith'],
  ['मोक्ष संन्यास योग', 'Moksha Sanyasa Yoga', 'Mokṣa Sannyāsa Yoga', 'Liberation Through Renunciation'],
];
const VERSE_COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
const TOTAL = 701;

// The script's named themes. "auto" uses parchment and dusk, following the
// Light and Dark switch above the preview.
const THEMES = {
  parchment: { from: '#F7F0E1', to: '#EADCC0', verse: '#3A2A16', ref: '#8A5A1F' },
  dusk: { from: '#2A1F18', to: '#15100C', verse: '#F4E8D6', ref: '#D9A56B' },
  sage: { from: '#E6EDE3', to: '#C9D8C5', verse: '#1F3A2A', ref: '#3F6350' },
  lavender: { from: '#EAE6F4', to: '#CFC8E6', verse: '#2B2250', ref: '#54498A' },
  peach: { from: '#F8E8DC', to: '#EFCDB5', verse: '#4A2A18', ref: '#7A4425' },
  sky: { from: '#E3EEF7', to: '#C3D9EC', verse: '#17324D', ref: '#2F5A82' },
  indigo: { from: '#1E2233', to: '#3A3358', verse: '#F1EBDD', ref: '#B9A9D6' },
  teal: { from: '#14282B', to: '#264A4E', verse: '#EAF1EE', ref: '#8FC1B5' },
  ember: { from: '#2B211C', to: '#4A3226', verse: '#F6EBDD', ref: '#D9A066' },
  plum: { from: '#2A1830', to: '#4A2A4F', verse: '#F3E6F4', ref: '#C79BCB' },
};
type ThemeName = 'auto' | keyof typeof THEMES;
type Lang = 'iast' | 'english' | 'sanskrit' | 'transliteration';

type GitaState = {
  all: boolean;
  hourly: boolean;
  sanskrit: boolean;
  buttons: boolean;
  theme: ThemeName;
  lang: Lang;
  step: number;
  om: OmArt;
};

// The Lock Screen circle, as the script's OM_ART setting: the carved Om
// artwork, a solid Om, or the Om character with the verse number.
type OmArt = 'carved' | 'plain' | 'text';
const OM_IMAGE: Record<Exclude<OmArt, 'text'>, string> = {
  carved: '/gita/om-symbol.webp',
  plain: '/gita/om-plain.webp',
};

const mod = (n: number, m: number) => ((n % m) + m) % m;

function refFromIndex(i: number) {
  let n = mod(i, TOTAL);
  for (let c = 0; c < VERSE_COUNTS.length; c++) {
    if (n < VERSE_COUNTS[c]) return `${c + 1}.${n + 1}`;
    n -= VERSE_COUNTS[c];
  }
  return '2.47';
}

// The same pick as the script: one verse per day (or hour), moved by the buttons.
function pickRef(s: GitaState, now: Date) {
  const serial = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / (s.hourly ? 3600000 : 86400000));
  return s.all ? refFromIndex(serial * 53 + s.step) : VERSES[mod(serial * 17 + s.step, VERSES.length)][0];
}

function chapterName(ref: string, lang: Lang) {
  const row = CHAPTERS[Number(ref.split('.')[0]) - 1];
  return row[{ sanskrit: 0, transliteration: 1, iast: 2, english: 3 }[lang]];
}

// Verses loaded from the API, kept for the visit. Same clean-up as the script.
type Loaded = { en: string; sa: string } | null;
const LOADED = new Map<string, Loaded>();
const PENDING = new Set<string>();

function cleanEnglish(s: string) {
  return s
    .replace(/^\s*\d+\.\d+(?:-\d+)?\.?\s*/, '')
    .replace(/^[^.:;!?"]{0,40}\b(?:said|asked|replied|continued|spoke)\s*:\s*/i, '')
    .replace(/^"|"$/g, '')
    .replace(/\s+-\s+/g, ' — ')
    .replace(/\s+/g, ' ')
    .trim();
}

const cleanSanskrit = (s: string) =>
  s.replace(/\|\|[^|]*\|\|/g, '॥').replace(/\|/g, '।').replace(/\s*\n\s*/g, '\n').trim();

function useVerse(ref: string) {
  const builtIn = VERSES.find((v) => v[0] === ref);
  const [, setVersion] = useState(0);
  useEffect(() => {
    if (builtIn || LOADED.has(ref) || PENDING.has(ref)) return;
    const timer = window.setTimeout(() => {
      PENDING.add(ref);
      const [c, v] = ref.split('.');
      fetch(`https://vedicscriptures.github.io/slok/${c}/${v}/`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { slok?: string; purohit?: { et?: string } } | null) => {
          const en = cleanEnglish(String(data?.purohit?.et ?? ''));
          LOADED.set(ref, en ? { en, sa: cleanSanskrit(String(data?.slok ?? '')) } : null);
        })
        .catch(() => LOADED.set(ref, null))
        .finally(() => {
          PENDING.delete(ref);
          setVersion((n) => n + 1);
        });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [ref, builtIn]);
  if (builtIn) return { status: 'ready' as const, en: builtIn[1], sa: builtIn[2] };
  if (!LOADED.has(ref)) return { status: 'loading' as const, en: '', sa: '' };
  const got = LOADED.get(ref);
  return got ? { status: 'ready' as const, ...got } : { status: 'offline' as const, en: '', sa: '' };
}

const lookOf = (theme: ThemeName): Look | undefined => {
  if (theme === 'auto') return undefined;
  const t = THEMES[theme];
  return { bg1: t.from, bg2: t.to, text: t.verse, sec: t.ref, accent: t.ref, track: `${t.verse}1A` };
};

const SIZES: Record<string, number[]> = { small: [14, 12.5, 11.5, 10.5], medium: [17, 15, 14, 13], large: [23, 21, 19, 18] };
const sizeFor = (family: Family, n: number) => {
  const s = SIZES[family] ?? SIZES.small;
  return n <= 90 ? s[0] : n <= 130 ? s[1] : n <= 170 ? s[2] : s[3];
};

function GitaPreview({ family, state, setState, now, onAction }: WidgetProps<GitaState>) {
  const ref = pickRef(state, now);
  const verse = useVerse(ref);
  const text = verse.status === 'ready' ? verse.en : verse.status === 'loading' ? 'Loading the verse…' : 'Could not reach the Gita API.';
  const fitRef = useFitText(sizeFor(family, text.length), [text, family, state.sanskrit]);
  const step = (d: number) => {
    setState({ ...state, step: state.step + d });
    onAction(d > 0 ? 'verse-next' : 'verse-previous');
  };
  const label = family === 'small' ? ref : `Bhagavad Gita ${ref}`;
  const date = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  return (
    <Card
      family={family}
      accent={ACCENTS.gita}
      look={lookOf(state.theme)}
      label={`Bhagavad Gita ${ref}: ${text}`}
    >
      <div className={`${styles.gita} ${state.theme === 'auto' ? styles.gitaAuto : ''}`} data-family={family}>
        {family === 'large' ? (
          <p className={styles.gitaMeta}>
            {state.hourly ? 'Hourly' : 'Daily'} Wisdom · {date}
          </p>
        ) : null}
        <Grow />
        {state.sanskrit && family !== 'small' && verse.sa ? (
          <p className={styles.gitaSanskrit} data-family={family}>
            {family === 'large' ? verse.sa : verse.sa.replace(/\n/g, ' ')}
          </p>
        ) : null}
        <p ref={fitRef} className={styles.gitaVerse} aria-busy={verse.status === 'loading'}>
          {text}
        </p>
        {family === 'large' ? (
          <p className={styles.gitaMeta}>
            Chapter {ref.split('.')[0]} · {chapterName(ref, state.lang)}
          </p>
        ) : null}
        <Grow />
        <div className={styles.gitaNav} data-family={family}>
          {state.buttons ? (
            <button type="button" className={`${styles.gitaButton} ${styles.wButtonLive}`} aria-label="Previous verse" onClick={() => step(-1)}>
              <ChevronLeft size={family === 'large' ? 15 : 12} strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : null}
          <span className={styles.gitaRef}>{label}</span>
          {state.buttons ? (
            <button type="button" className={`${styles.gitaButton} ${styles.wButtonLive}`} aria-label="Next verse" onClick={() => step(1)}>
              <ChevronRight size={family === 'large' ? 15 : 12} strokeWidth={2.6} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </Card>
  );
}

function GitaLock({ slot, state, now }: WidgetProps<GitaState> & { slot: LockSlot }) {
  const ref = pickRef(state, now);
  const verse = useVerse(ref);
  if (slot === 'inline') return <LockInline>{`${ref} · ${chapterName(ref, state.lang)}`}</LockInline>;
  if (slot === 'circular') {
    if (state.om !== 'text') {
      return (
        <LockCircle label={`Bhagavad Gita ${ref}`} plain>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={styles.gitaOmArt} src={OM_IMAGE[state.om]} alt="" width={70} height={70} />
        </LockCircle>
      );
    }
    return (
      <LockCircle label={`Bhagavad Gita ${ref}`}>
        <span className={styles.gitaOm}>ॐ</span>
        <span className={styles.gitaLockRef}>{ref}</span>
      </LockCircle>
    );
  }
  return (
    <LockRect label={`Bhagavad Gita ${ref}`}>
      <p className={styles.gitaLockTitle}>Bhagavad Gita {ref}</p>
      <p className={`${styles.gitaLockText} ${styles.lkClamp}`}>{verse.en || '…'}</p>
    </LockRect>
  );
}

const THEME_NAMES = Object.keys(THEMES) as (keyof typeof THEMES)[];

function GitaControls({ family, state, setState }: WidgetProps<GitaState>) {
  return (
    <>
      <Chips
        label="Verses"
        value={state.all ? 'all' : 'builtin'}
        options={[
          { value: 'builtin', label: '43 built in' },
          { value: 'all', label: 'all' },
        ]}
        onChange={(v) => setState({ ...state, all: v === 'all', step: 0 })}
      />
      <Chips
        label="New verse"
        value={state.hourly ? 'hourly' : 'daily'}
        options={[
          { value: 'daily', label: 'Every day' },
          { value: 'hourly', label: 'hourly' },
        ]}
        onChange={(v) => setState({ ...state, hourly: v === 'hourly', step: 0 })}
      />
      {family === 'lock' ? (
        <>
          <Chips
            label="Chapter names"
            value={state.lang}
            options={[
              { value: 'iast', label: 'IAST' },
              { value: 'english', label: 'lang:english' },
              { value: 'sanskrit', label: 'lang:sanskrit' },
            ]}
            onChange={(lang) => setState({ ...state, lang })}
          />
          <Chips
            label="Om circle"
            value={state.om}
            options={[
              { value: 'carved' as OmArt, label: 'carved' },
              { value: 'plain' as OmArt, label: 'plain' },
              { value: 'text' as OmArt, label: 'text' },
            ]}
            onChange={(om) => setState({ ...state, om })}
          />
        </>
      ) : (
        <>
          <Chips
            label="Extras"
            value={`${state.sanskrit ? 's' : ''}${state.buttons ? 'b' : ''}`}
            options={[
              { value: 'b', label: 'Buttons' },
              { value: 'sb', label: 'sanskrit' },
              { value: '', label: 'nobuttons' },
            ]}
            onChange={(v) => setState({ ...state, sanskrit: v.includes('s'), buttons: v.includes('b') })}
          />
          <Chips
            label="Theme"
            value={state.theme}
            options={[{ value: 'auto' as ThemeName, label: 'auto' }, ...THEME_NAMES.map((t) => ({ value: t as ThemeName, label: t }))]}
            onChange={(theme) => setState({ ...state, theme })}
          />
        </>
      )}
      <Note>
        {state.all
          ? 'Any of the 701 verses, loaded live from vedicscriptures.github.io. The arrows walk through the Gita in order.'
          : 'Tap the arrows on the widget for the previous or next verse. Tomorrow starts again from that day’s verse.'}
      </Note>
    </>
  );
}

export const gita = defineWidget<GitaState>({
  id: 'gita',
  name: 'Bhagavad Gita',
  group: 'No setup',
  accent: ACCENTS.gita,
  file: 'Granthagara.js',
  path: `${REPO_BLOB}/Gita%20Widget/Granthagara.js`,
  guide: '/docs/widgets/gita-widget',
  initial: { all: false, hourly: false, sanskrit: false, buttons: true, theme: 'auto', lang: 'iast', step: 0, om: 'carved' },
  families: ['small', 'medium', 'large'],
  Preview: GitaPreview,
  Lock: GitaLock,
  Controls: GitaControls,
  parameter: (s) =>
    [
      s.all ? 'all' : '',
      s.hourly ? 'hourly' : '',
      s.sanskrit ? 'sanskrit' : '',
      s.buttons ? '' : 'nobuttons',
      s.theme !== 'auto' ? `theme:${s.theme}` : '',
      s.lang !== 'iast' ? `lang:${s.lang}` : '',
    ]
      .filter(Boolean)
      .join(', '),
  code: (s, family) => [
    ...(family === 'lock'
      ? [
          comment('// Lock Screen circle: "carved", "plain" or "text"'),
          line(`const OM_ART = "${s.om}";`),
          blank,
        ]
      : []),
    comment('// The buttons beside the reference (Scriptable 1.8)'),
    line('button.setAction("Previous verse", { id: "verse-previous" });'),
    line('button.setAction("Next verse", { id: "verse-next" });'),
    blank,
    comment('// Verses outside the 43 built in come from a free API'),
    line('const API = "https://vedicscriptures.github.io/slok";'),
  ],
});
