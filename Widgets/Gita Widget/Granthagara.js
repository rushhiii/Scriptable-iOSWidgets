// Variables used by Scriptable.
// These must be at the top of the file. Do not edit.
// icon-color: orange; icon-glyph: book;

// Granthāgāra: a verse of the Bhagavad Gita on your Home Screen and Lock Screen.
// Works with no setup: 43 well-known verses are built in, in Shri Purohit
// Swami's English translation (1935) with the Sanskrit. With the "all"
// parameter it reads the whole Gita, all 701 verses, from the free
// vedicscriptures.github.io API.
//
// Parameter (Edit Widget → Parameter), any mix, separated by commas or spaces:
//   2.47           always show this verse (chapter.verse)
//   all            go through the whole Gita instead of the built-in verses
//   hourly         a new verse every hour instead of every day
//   sanskrit       show the Sanskrit verse too (medium and large)
//   nobuttons      hide the previous and next buttons
//   siva           Swami Sivananda's translation for verses loaded from the API
//   theme:<name>   auto (default), parchment, dusk, sage, lavender, peach, sky,
//                  indigo, teal, ember, plum
//   lang:<name>    chapter names on the Lock Screen: iast (default), english,
//                  sanskrit, transliteration

// ── Settings ──
const SHOW_BUTTONS = true;           // previous and next buttons (iOS 17 or later)
const REFRESH_HOURS = 3;             // how often iOS is asked to redraw the widget
const CACHE_FILE = "granthagara-cache.json";
const STATE_FILE = "granthagara-state.json";
const API = "https://vedicscriptures.github.io/slok";
// Lock Screen circle: "carved" (the carved Om artwork), "plain" (a solid
// white Om) or "text" (the Om character and the verse number). The artwork
// is downloaded once from this repository and kept on the phone.
const OM_ART = "carved";
const OM_ART_URL = "https://raw.githubusercontent.com/rushhiii/Scriptable-iOSWidgets/main/.assets/gita/";

// Palatino is built into iOS. The verse is the heading; the rest is quiet.
const SERIF = {
  regular: size => new Font("Palatino-Roman", size),
  bold: size => new Font("Palatino-Bold", size),
  italic: size => new Font("Palatino-Italic", size),
};

// ── Themes ──
// auto follows the phone: parchment in light mode, dusk in dark mode. Each
// theme is a soft gradient with one text color and one color for references.
const THEMES = {
  parchment: { from: "#F7F0E1", to: "#EADCC0", verse: "#3A2A16", ref: "#8A5A1F" },
  dusk: { from: "#2A1F18", to: "#15100C", verse: "#F4E8D6", ref: "#D9A56B" },
  sage: { from: "#E6EDE3", to: "#C9D8C5", verse: "#1F3A2A", ref: "#3F6350" },
  lavender: { from: "#EAE6F4", to: "#CFC8E6", verse: "#2B2250", ref: "#54498A" },
  peach: { from: "#F8E8DC", to: "#EFCDB5", verse: "#4A2A18", ref: "#7A4425" },
  sky: { from: "#E3EEF7", to: "#C3D9EC", verse: "#17324D", ref: "#2F5A82" },
  indigo: { from: "#1E2233", to: "#3A3358", verse: "#F1EBDD", ref: "#B9A9D6" },
  teal: { from: "#14282B", to: "#264A4E", verse: "#EAF1EE", ref: "#8FC1B5" },
  ember: { from: "#2B211C", to: "#4A3226", verse: "#F6EBDD", ref: "#D9A066" },
  plum: { from: "#2A1830", to: "#4A2A4F", verse: "#F3E6F4", ref: "#C79BCB" },
};

// ── Chapters: Sanskrit, transliteration, IAST and English names ──
const CHAPTERS = [
  ["अर्जुन विषाद योग", "Arjuna Vishada Yoga", "Arjuna Viṣāda Yoga", "Arjuna's Dejection"],
  ["सांख्य योग", "Sankhya Yoga", "Sāṃkhya Yoga", "The Yoga of Knowledge"],
  ["कर्म योग", "Karma Yoga", "Karma Yoga", "The Yoga of Action"],
  ["ज्ञान कर्म संन्यास योग", "Jnana Karma Sanyasa Yoga", "Jñāna Karma Sannyāsa Yoga", "Knowledge and Renunciation"],
  ["कर्म संन्यास योग", "Karma Sanyasa Yoga", "Karma Sannyāsa Yoga", "Renunciation of Action"],
  ["आत्म संयम योग", "Atma Samyama Yoga", "Ātma Saṃyama Yoga", "The Yoga of Meditation"],
  ["ज्ञान विज्ञान योग", "Jnana Vijnana Yoga", "Jñāna Vijñāna Yoga", "Knowledge and Realization"],
  ["अक्षर ब्रह्म योग", "Akshara Brahma Yoga", "Akṣara Brahma Yoga", "The Imperishable Brahman"],
  ["राज विद्या राज गुह्य योग", "Raja Vidya Raja Guhya Yoga", "Rāja Vidyā Rāja Guhya Yoga", "Royal Knowledge"],
  ["विभूति योग", "Vibhuti Yoga", "Vibhūti Yoga", "Divine Manifestations"],
  ["विश्वरूप दर्शन योग", "Vishwarupa Darshana Yoga", "Viśvarūpa Darśana Yoga", "The Universal Form"],
  ["भक्ति योग", "Bhakti Yoga", "Bhakti Yoga", "The Yoga of Devotion"],
  ["क्षेत्र क्षेत्रज्ञ विभाग योग", "Kshetra Kshetragna Vibhaga Yoga", "Kṣetra Kṣetrajña Vibhāga Yoga", "The Field and Its Knower"],
  ["गुणत्रय विभाग योग", "Gunatraya Vibhaga Yoga", "Guṇatraya Vibhāga Yoga", "The Three Gunas"],
  ["पुरुषोत्तम योग", "Purushottama Yoga", "Puruṣottama Yoga", "The Supreme Person"],
  ["दैवासुर संपद् विभाग योग", "Daivasura Sampad Vibhaga Yoga", "Daivāsura Sampad Vibhāga Yoga", "Divine and Demonic Natures"],
  ["श्रद्धात्रय विभाग योग", "Shraddhatraya Vibhaga Yoga", "Śraddhātraya Vibhāga Yoga", "The Three Kinds of Faith"],
  ["मोक्ष संन्यास योग", "Moksha Sanyasa Yoga", "Mokṣa Sannyāsa Yoga", "Liberation Through Renunciation"],
];
const VERSE_COUNTS = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78];
const TOTAL_VERSES = VERSE_COUNTS.reduce((a, b) => a + b, 0); // 701

// ── Built-in verses: [reference, English (Purohit Swami), Sanskrit] ──
const VERSES = [
    ["2.14", "Those external relations which bring cold and heat, pain and happiness, they come and go; they are not permanent. Endure them bravely, O Prince!", "मात्रास्पर्शास्तु कौन्तेय शीतोष्णसुखदुःखदाः ।\nआगमापायिनोऽनित्यास्तांस्तितिक्षस्व भारत ॥"],
    ["2.20", "It was not born; It will never die, nor once having been, can It cease to be. Unborn, Eternal, Ever-enduring, yet Most Ancient, the Spirit dies not when the body is dead.", "न जायते म्रियते वा कदाचिन्\nनायं भूत्वा भविता वा न भूयः ।\nअजो नित्यः शाश्वतोऽयं पुराणो\nन हन्यते हन्यमाने शरीरे ॥"],
    ["2.22", "As a man discards his threadbare robes and puts on new, so the Spirit throws off Its worn-out bodies and takes fresh ones.", "वासांसि जीर्णानि यथा विहाय\nनवानि गृह्णाति नरोऽपराणि ।\nतथा शरीराणि विहाय जीर्णा-\nन्यन्यानि संयाति नवानि देही ॥"],
    ["2.23", "Weapons cleave It not, fire burns It not, water drenches It not, and wind dries It not.", "नैनं छिन्दन्ति शस्त्राणि नैनं दहति पावकः ।\nन चैनं क्लेदयन्त्यापो न शोषयति मारुतः ॥"],
    ["2.27", "For death is as sure for that which is born, as birth is for that which is dead. Therefore grieve not for what is inevitable.", "जातस्य हि ध्रुवो मृत्युर्ध्रुवं जन्म मृतस्य च ।\nतस्मादपरिहार्येऽर्थे न त्वं शोचितुमर्हसि ॥"],
    ["2.38", "Look upon pleasure and pain, victory and defeat, with an equal eye. Make ready for the combat, and thou shalt commit no sin.", "सुखदुःखे समे कृत्वा लाभालाभौ जयाजयौ ।\nततो युद्धाय युज्यस्व नैवं पापमवाप्स्यसि ॥"],
    ["2.47", "But thou hast only the right to work, but none to the fruit thereof. Let not then the fruit of thy action be thy motive; nor yet be thou enamored of inaction.", "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥"],
    ["2.48", "Perform all thy actions with mind concentrated on the Divine, renouncing attachment and looking upon success and failure with an equal eye. Spirituality implies equanimity.", "योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।\nसिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥"],
    ["2.50", "When a man attains to Pure Reason, he renounces in this world the results of good and evil alike. Cling thou to Right Action. Spirituality is the real art of living.", "बुद्धियुक्तो जहातीह उभे सुकृतदुष्कृते ।\nतस्माद्योगाय युज्यस्व योगः कर्मसु कौशलम् ॥"],
    ["2.56", "The sage, whose mind is unruffled in suffering, whose desire is not roused by enjoyment, who is without attachment, anger or fear — take him to be one who stands at that lofty level.", "दुःखेष्वनुद्विग्नमनाः सुखेषु विगतस्पृहः ।\nवीतरागभयक्रोधः स्थितधीर्मुनिरुच्यते ॥"],
    ["2.62", "When a man dwells on the objects of sense, he creates an attraction for them; attraction develops into desire, and desire breeds anger.", "ध्यायतो विषयान्पुंसः सङ्गस्तेषूपजायते ।\nसङ्गात्सञ्जायते कामः कामात्क्रोधोऽभिजायते ॥"],
    ["2.63", "Anger induces delusion; delusion, loss of memory; through loss of memory, reason is shattered; and loss of reason leads to destruction.", "क्रोधाद्भवति सम्मोहः सम्मोहात्स्मृतिविभ्रमः ।\nस्मृतिभ्रंशाद् बुद्धिनाशो बुद्धिनाशात्प्रणश्यति ॥"],
    ["2.70", "He attains Peace, into whom desires flow as rivers into the ocean, which though brimming with water remains ever the same; not he whom desire carries away.", "आपूर्यमाणमचलप्रतिष्ठं\nसमुद्रमापः प्रविशन्ति यद्वत् ।\nतद्वत्कामा यं प्रविशन्ति सर्वे\nस शान्तिमाप्नोति न कामकामी ॥"],
    ["3.8", "Do thy duty as prescribed, for action for duty's sake is superior to inaction. Even the maintenance of the body would be impossible if man remained inactive.", "नियतं कुरु कर्म त्वं कर्म ज्यायो ह्यकर्मणः ।\nशरीरयात्रापि च ते न प्रसिद्ध्येदकर्मणः ॥"],
    ["3.19", "Therefore do thy duty perfectly, without care for the results, for he who does his duty disinterestedly attains the Supreme.", "तस्मादसक्तः सततं कार्यं कर्म समाचर ।\nअसक्तो ह्याचरन्कर्म परमाप्नोति पूरुषः ॥"],
    ["3.21", "For whatever a great man does, others imitate. People conform to the standard which he has set.", "यद्यदाचरति श्रेष्ठस्तत्तदेवेतरो जनः ।\nस यत्प्रमाणं कुरुते लोकस्तदनुवर्तते ॥"],
    ["3.35", "It is better to do thine own duty, however lacking in merit, than to do that of another, even though efficiently. It is better to die doing one's own duty, for to do the duty of another is fraught with danger.", "श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात् ।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः ॥"],
    ["4.7", "Whenever spirituality decays and materialism is rampant, then, O Arjuna, I reincarnate Myself!", "यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।\nअभ्युत्थानमधर्मस्य तदात्मानं सृजाम्यहम् ॥"],
    ["4.8", "To protect the righteous, to destroy the wicked and to establish the kingdom of God, I am reborn from age to age.", "परित्राणाय साधूनां विनाशाय च दुष्कृताम् ।\nधर्मसंस्थापनार्थाय सम्भवामि युगे युगे ॥"],
    ["4.18", "He who can see inaction in action, and action in inaction, is the wisest among men. He is a saint, even though he still acts.", "कर्मण्यकर्म यः पश्येदकर्मणि च कर्म यः ।\nस बुद्धिमान्मनुष्येषु स युक्तः कृत्स्नकर्मकृत् ॥"],
    ["4.38", "There is nothing in the world so purifying as wisdom; and he who is a perfect saint finds that at last in his own Self.", "न हि ज्ञानेन सदृशं पवित्रमिह विद्यते ।\nतत्स्वयं योगसंसिद्धः कालेनात्मनि विन्दति ॥"],
    ["5.10", "He who dedicates his actions to the Spirit, without any personal attachment to them, he is no more tainted by sin than the water lily is wetted by water.", "ब्रह्मण्याधाय कर्माणि सङ्गं त्यक्त्वा करोति यः ।\nलिप्यते न स पापेन पद्मपत्रमिवाम्भसा ॥"],
    ["5.18", "Sages look equally upon all, whether he be a minister of learning and humility, or an infidel, or whether it be a cow, an elephant or a dog.", "विद्याविनयसम्पन्ने ब्राह्मणे गवि हस्तिनि ।\nशुनि चैव श्वपाके च पण्डिताः समदर्शिनः ॥"],
    ["6.5", "Let him seek liberation by the help of his Highest Self, and let him never disgrace his own Self. For that Self is his only friend; yet it may also be his enemy.", "उद्धरेदात्मनात्मानं नात्मानमवसादयेत् ।\nआत्मैव ह्यात्मनो बन्धुरात्मैव रिपुरात्मनः ॥"],
    ["6.6", "To him who has conquered his lower nature by Its help, the Self is a friend, but to him who has not done so, It is an enemy.", "बन्धुरात्मात्मनस्तस्य येनात्मैवात्मना जितः ।\nअनात्मनस्तु शत्रुत्वे वर्तेतात्मैव शत्रुवत् ॥"],
    ["6.17", "But for him who regulates his food and recreation, who is balanced in action, in sleep and in waking, it shall dispel all unhappiness.", "युक्ताहारविहारस्य युक्तचेष्टस्य कर्मसु ।\nयुक्तस्वप्नावबोधस्य योगो भवति दुःखहा ॥"],
    ["6.19", "The wise man who has conquered his mind and is absorbed in the Self is as a lamp which does not flicker, since it stands sheltered from every wind.", "यथा दीपो निवातस्थो नेङ्गते सोपमा स्मृता ।\nयोगिनो यतचित्तस्य युञ्जतो योगमात्मनः ॥"],
    ["6.26", "When the volatile and wavering mind would wander, let him restrain it and bring it again to its allegiance to the Self.", "यतो यतो निश्चरति मनश्चञ्चलमस्थिरम् ।\nततस्ततो नियम्यैतदात्मन्येव वशं नयेत् ॥"],
    ["6.35", "Doubtless, O Mighty One, the mind is fickle and exceedingly difficult to restrain, but, O Son of Kunti, with practice and renunciation it can be done.", "श्रीभगवानुवाच ।\nअसंशयं महाबाहो मनो दुर्निग्रहं चलम् ।\nअभ्यासेन तु कौन्तेय वैराग्येण च गृह्यते ॥"],
    ["7.7", "O Arjuna! There is nothing higher than Me; all is strung upon Me as rows of pearls upon a thread.", "मत्तः परतरं नान्यत्किञ्चिदस्ति धनञ्जय ।\nमयि सर्वमिदं प्रोतं सूत्रे मणिगणा इव ॥"],
    ["9.22", "But if a man will meditate on Me and Me alone, and will worship Me always and everywhere, I will take upon Myself the fulfillment of his aspiration, and I will safeguard whatsoever he shall attain.", "अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते ।\nतेषां नित्याभियुक्तानां योगक्षेमं वहाम्यहम् ॥"],
    ["9.26", "Whatever a man offers to Me, whether it be a leaf, or a flower, or fruit, or water, I accept it, for it is offered with devotion and purity of mind.", "पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति ।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः ॥"],
    ["9.29", "I am the same to all beings. I favour none, and I hate none. But those who worship Me devotedly, they live in Me, and I in them.", "समोऽहं सर्वभूतेषु न मे द्वेष्योऽस्ति न प्रियः ।\nये भजन्ति तु मां भक्त्या मयि ते तेषु चाप्यहम् ॥"],
    ["10.20", "O Arjuna! I am the Self, seated in the hearts of all beings; I am the beginning and the life, and I am the end of them all.", "अहमात्मा गुडाकेश सर्वभूताशयस्थितः ।\nअहमादिश्च मध्यं च भूतानामन्त एव च ॥"],
    ["12.15", "He who does not harm the world, and whom the world cannot harm, who is not carried away by any impulse of joy, anger or fear, such a one is My beloved.", "यस्मान्नोद्विजते लोको लोकान्नोद्विजते च यः ।\nहर्षामर्षभयोद्वेगैर्मुक्तो यः स च मे प्रियः ॥"],
    ["13.28", "He who can see the Supreme Lord in all beings, the Imperishable amidst the perishable, he it is who really sees.", "समं सर्वेषु भूतेषु तिष्ठन्तं परमेश्वरम् ।\nविनश्यत्स्वविनश्यन्तं यः पश्यति स पश्यति ॥"],
    ["15.15", "I am enthroned in the hearts of all; memory, wisdom and discrimination owe their origins to Me. I am He Who is to be realised in the scriptures; I inspire their wisdom and I know their truth.", "सर्वस्य चाहं हृदि सन्निविष्टो\nमत्तः स्मृतिर्ज्ञानमपोहनञ्च ।\nवेदैश्च सर्वैरहमेव वेद्यो\nवेदान्तकृद्वेदविदेव चाहम् ॥"],
    ["16.21", "The gates of hell are three: lust, wrath and avarice. They destroy the Self. Avoid them.", "त्रिविधं नरकस्येदं द्वारं नाशनमात्मनः ।\nकामः क्रोधस्तथा लोभस्तस्मादेतत्त्रयं त्यजेत् ॥"],
    ["17.15", "Speech that hurts no one, that is true, is pleasant to listen to and beneficial, and the constant study of the scriptures — this is austerity in speech.", "अनुद्वेगकरं वाक्यं सत्यं प्रियहितं च यत् ।\nस्वाध्यायाभ्यसनं चैव वाङ्मयं तप उच्यते ॥"],
    ["18.46", "Man reaches perfection by dedicating his actions to God, Who is the source of all being, and fills everything.", "यतः प्रवृत्तिर्भूतानां येन सर्वमिदं ततम् ।\nस्वकर्मणा तमभ्यर्च्य सिद्धिं विन्दति मानवः ॥"],
    ["18.63", "Thus have I revealed to thee the Truth, the Mystery of mysteries. Having thought it over, thou art free to act as thou wilt.", "इति ते ज्ञानमाख्यातं गुह्याद्गुह्यतरं मया ।\nविमृश्यैतदशेषेण यथेच्छसि तथा कुरु ॥"],
    ["18.66", "Give up then thy earthly duties, surrender thyself to Me only. Do not be anxious; I will absolve thee from all thy sin.", "सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज ।\nअहं त्वा सर्वपापेभ्यो मोक्षयिष्यामि मा शुचः ॥"],
    ["18.78", "Wherever is the Lord Shri Krishna, the Prince of Wisdom, and wherever is Arjuna, the Great Archer, I am more than convinced that good fortune, victory, happiness and righteousness will follow.", "यत्र योगेश्वरः कृष्णो यत्र पार्थो धनुर्धरः ।\nतत्र श्रीर्विजयो भूतिर्ध्रुवा नीतिर्मतिर्मम ॥"],
];

// ── Parameter ──
const words = String(args.widgetParameter || "").toLowerCase().split(/[\s,]+/).filter(Boolean);
const options = { pinned: null, all: false, hourly: false, sanskrit: false, buttons: SHOW_BUTTONS, siva: false, theme: "auto", lang: "iast" };
const unknown = [];
for (const w of words) {
  if (/^\d{1,2}\.\d{1,2}$/.test(w)) options.pinned = w;
  else if (w === "all") options.all = true;
  else if (w === "hourly") options.hourly = true;
  else if (w === "daily") options.hourly = false;
  else if (w === "sanskrit") options.sanskrit = true;
  else if (w === "nobuttons") options.buttons = false;
  else if (w === "buttons" || w === "controls") options.buttons = true;
  else if (w === "siva") options.siva = true;
  else if (w.startsWith("theme:") && (THEMES[w.slice(6)] || w.slice(6) === "auto")) options.theme = w.slice(6);
  else if (/^lang:(iast|english|sanskrit|transliteration)$/.test(w)) options.lang = w.slice(5);
  else unknown.push(w);
}
if (options.pinned) {
  const [c, v] = options.pinned.split(".").map(Number);
  if (!(c >= 1 && c <= 18 && v >= 1 && v <= VERSE_COUNTS[c - 1])) unknown.push(options.pinned);
}

const family = config.widgetFamily || "large";
const isLock = family.startsWith("accessory");

// ── Colors ──
function themeColors() {
  if (options.theme !== "auto") {
    const t = THEMES[options.theme];
    return { from: new Color(t.from), to: new Color(t.to), verse: new Color(t.verse), ref: new Color(t.ref), soft: new Color(t.verse, 0.1) };
  }
  const l = THEMES.parchment;
  const d = THEMES.dusk;
  const dyn = (a, b, alpha = 1) => Color.dynamic(new Color(a, alpha), new Color(b, alpha));
  return { from: dyn(l.from, d.from), to: dyn(l.to, d.to), verse: dyn(l.verse, d.verse), ref: dyn(l.ref, d.ref), soft: dyn(l.verse, d.verse, 0.1) };
}
const C = themeColors();

// ── Picking the verse ──
// Each day (or hour) has its own verse. The buttons step forward or back
// from it; the step is forgotten when the next day (or hour) starts.
const now = new Date();
const serial = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / (options.hourly ? 3600000 : 86400000));
const fm = FileManager.local();
const statePath = fm.joinPath(fm.documentsDirectory(), STATE_FILE);
const cachePath = fm.joinPath(fm.documentsDirectory(), CACHE_FILE);

function readJSON(path, fallback) {
  try {
    return fm.fileExists(path) ? JSON.parse(fm.readString(path)) : fallback;
  } catch (e) {
    return fallback;
  }
}

const stateKey = `${options.all ? "all" : "builtin"}:${options.hourly ? "h" : "d"}:${serial}`;
let state = readJSON(statePath, {});
if (state.key !== stateKey) state = { key: stateKey, step: 0 };
const action = args.widgetAction && args.widgetAction.id;
if (!options.pinned && (action === "verse-next" || action === "verse-previous")) {
  state.step += action === "verse-next" ? 1 : -1;
}
try {
  fm.writeString(statePath, JSON.stringify(state));
} catch (e) {
  console.warn(`[STATE] ${e.message}`);
}

const mod = (n, m) => ((n % m) + m) % m;

// Verse number 0..700 to "chapter.verse", and back.
function refFromIndex(i) {
  let n = mod(i, TOTAL_VERSES);
  for (let c = 0; c < VERSE_COUNTS.length; c++) {
    if (n < VERSE_COUNTS[c]) return `${c + 1}.${n + 1}`;
    n -= VERSE_COUNTS[c];
  }
  return "2.47";
}

function pickRef() {
  if (options.pinned) return options.pinned;
  if (options.all) return refFromIndex(serial * 53 + state.step); // 53 shares no factor with 701
  return VERSES[mod(serial * 17 + state.step, VERSES.length)][0];
}

// ── Loading the text ──
function cleanSanskrit(s) {
  return String(s || "").replace(/\|\|[^|]*\|\|/g, "॥").replace(/\|/g, "।").replace(/\s*\n\s*/g, "\n").trim();
}

// The API's English drops every "qu" ("conered") and its dashes; put them back.
function cleanEnglish(s) {
  return String(s || "")
    .replace(/^\s*\d+\.\d+(?:-\d+)?\.?\s*/, "")
    .replace(/^[^.:;!?"]{0,40}\b(?:said|asked|replied|continued|spoke)\s*:\s*/i, "")
    .replace(/^"|"$/g, "")
    .replace(/\b(un)?conered\b/g, "$1conquered")
    .replace(/\beal(ly)?\b/g, "equal$1")
    .replace(/\beanimity\b/g, "equanimity")
    .replace(/\s+-\s+/g, " — ")
    .replace(/\s+/g, " ")
    .trim();
}

async function loadVerse(ref) {
  const builtIn = VERSES.find(v => v[0] === ref);
  if (builtIn && !options.siva) return { ref, en: builtIn[1], sa: builtIn[2] };
  const cache = readJSON(cachePath, {});
  const key = `${options.siva ? "siva" : "purohit"}:${ref}`;
  try {
    const [c, v] = ref.split(".");
    const req = new Request(`${API}/${c}/${v}/`);
    req.timeoutInterval = 12;
    const json = await req.loadJSON();
    const en = cleanEnglish((options.siva ? json.siva : json.purohit || json.siva || {}).et);
    if (!en) throw new Error("No English text for this verse");
    const verse = { ref, en, sa: cleanSanskrit(json.slok) };
    cache[key] = verse;
    const keys = Object.keys(cache);
    if (keys.length > 80) delete cache[keys[0]];
    fm.writeString(cachePath, JSON.stringify(cache));
    return verse;
  } catch (e) {
    console.warn(`[API] ${ref}: ${e.message}`);
    if (cache[key]) return { ...cache[key], offline: true };
    if (builtIn) return { ref, en: builtIn[1], sa: builtIn[2], offline: true };
    if (options.pinned) return null;
    // Nothing saved: show today's built-in verse instead.
    const fallback = VERSES[mod(serial * 17, VERSES.length)];
    return { ref: fallback[0], en: fallback[1], sa: fallback[2], offline: true };
  }
}

function chapterName(ref) {
  const row = CHAPTERS[Number(ref.split(".")[0]) - 1];
  const i = { sanskrit: 0, transliteration: 1, iast: 2, english: 3 }[options.lang];
  return row ? row[i] : "";
}

// ── Drawing ──
function addText(stack, text, font, color, align) {
  const t = stack.addText(String(text));
  t.font = font;
  t.textColor = color;
  if (align === "center") t.centerAlignText();
  return t;
}

// Bigger type for short verses, smaller for long ones.
function verseSize(text, sizes) {
  const n = text.length;
  return n <= 90 ? sizes[0] : n <= 130 ? sizes[1] : n <= 170 ? sizes[2] : sizes[3];
}

function addButton(row, symbol, label, id, size) {
  const b = row.addStack();
  b.size = new Size(size, size);
  b.cornerRadius = size / 2;
  b.backgroundColor = C.soft;
  b.centerAlignContent();
  const sf = SFSymbol.named(symbol);
  sf.applySemiboldWeight();
  const img = b.addImage(sf.image);
  img.imageSize = new Size(Math.round(size * 0.32), Math.round(size * 0.5));
  img.tintColor = C.ref;
  b.setAction(label, { id });
}

// The reference, with the previous and next buttons around it.
function addReferenceRow(widget, text, size, buttonSize) {
  const row = widget.addStack();
  row.layoutHorizontally();
  row.centerAlignContent();
  const buttons = options.buttons && !options.pinned && typeof row.setAction === "function";
  if (buttons) addButton(row, "chevron.left", "Previous verse", "verse-previous", buttonSize);
  row.addSpacer();
  const t = addText(row, text, SERIF.italic(size), C.ref, "center");
  t.lineLimit = 1;
  t.minimumScaleFactor = 0.7;
  row.addSpacer();
  if (buttons) addButton(row, "chevron.right", "Next verse", "verse-next", buttonSize);
}

function homeWidget(verse) {
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [C.from, C.to];
  g.locations = [0, 1];
  w.backgroundGradient = g;
  const pad = family === "small" ? 12 : 16;
  w.setPadding(pad, pad, family === "small" ? 10 : 14, pad);

  if (family === "large") {
    const df = new DateFormatter();
    df.dateFormat = "MMMM d, yyyy";
    const top = w.addStack();
    top.addSpacer();
    addText(top, `${options.hourly ? "Hourly" : "Daily"} Wisdom · ${df.string(now)}`, SERIF.italic(13), C.ref, "center").lineLimit = 1;
    top.addSpacer();
  }

  w.addSpacer();
  if (options.sanskrit && family !== "small" && verse.sa) {
    const large = family === "large";
    const sa = addText(w, large ? verse.sa : verse.sa.replace(/\n/g, " "), Font.mediumSystemFont(large ? 14 : 11), C.ref, "center");
    sa.minimumScaleFactor = 0.7;
    sa.lineLimit = large ? 4 : 2;
    w.addSpacer(family === "large" ? 12 : 6);
  }
  const sizes = family === "small" ? [14, 12.5, 11.5, 10.5] : family === "medium" ? [17, 15, 14, 13] : [23, 21, 19, 18];
  const en = addText(w, verse.en, SERIF.bold(verseSize(verse.en, sizes)), C.verse, "center");
  en.minimumScaleFactor = 0.55;
  if (family === "large") {
    w.addSpacer(10);
    addText(w, `Chapter ${verse.ref.split(".")[0]} · ${chapterName(verse.ref)}`, SERIF.italic(13), C.ref, "center").lineLimit = 1;
  }
  w.addSpacer();

  const label = family === "small" ? verse.ref : `Bhagavad Gita ${verse.ref}`;
  addReferenceRow(w, verse.offline ? `${label} · offline` : label, family === "large" ? 15 : 13, family === "large" ? 30 : family === "small" ? 22 : 26);
  return w;
}

async function lockWidget(verse) {
  const w = new ListWidget();
  const white = Color.white();
  if (family === "accessoryInline") {
    // The chapter name only, as the Lock Screen shows it after the date.
    addText(w, chapterName(verse.ref), Font.mediumSystemFont(13), white);
  } else if (family === "accessoryCircular") {
    const art = OM_ART === "text" ? null : await omArtwork(OM_ART === "plain" ? "om-plain" : "om-symbol");
    if (art) {
      // The artwork fills the circle on its own, as on the original widget.
      w.setPadding(0, 0, 0, 0);
      const image = w.addImage(art);
      image.imageSize = new Size(70, 70);
      image.applyFittingContentMode();
      image.centerAlignImage();
    } else {
      w.addAccessoryWidgetBackground = true;
      addText(w, "ॐ", Font.systemFont(26), white, "center").minimumScaleFactor = 0.6;
      addText(w, verse.ref, SERIF.bold(12), white, "center").minimumScaleFactor = 0.6;
    }
  } else {
    addText(w, `Bhagavad Gita ${verse.ref}`, SERIF.bold(13), white).lineLimit = 1;
    const t = addText(w, verse.en, SERIF.regular(12), white);
    t.lineLimit = 3;
    t.minimumScaleFactor = 0.75;
  }
  return w;
}

// The Om artwork for the Lock Screen circle: read from the phone, or
// downloaded once and saved. Returns null when it can't be had (first run
// with no connection), and the circle falls back to the Om character.
async function omArtwork(name) {
  const path = fm.joinPath(fm.documentsDirectory(), `granthagara-${name}.png`);
  if (fm.fileExists(path)) {
    const saved = fm.readImage(path);
    if (saved) return saved;
  }
  try {
    const image = await new Request(`${OM_ART_URL}${name}.png`).loadImage();
    fm.writeImage(path, image);
    return image;
  } catch (e) {
    return null;
  }
}

function messageWidget(title, detail) {
  const w = new ListWidget();
  const g = new LinearGradient();
  g.colors = [C.from, C.to];
  g.locations = [0, 1];
  if (!isLock) w.backgroundGradient = g;
  if (family === "accessoryInline") {
    addText(w, title, Font.mediumSystemFont(13), Color.white());
    return w;
  }
  addText(w, title, SERIF.bold(isLock ? 12 : 15), isLock ? Color.white() : C.verse);
  if (detail && !isLock) {
    w.addSpacer(4);
    addText(w, detail, SERIF.regular(12), C.ref);
  }
  return w;
}

// ── Run ──
let widget;
if (unknown.length) {
  widget = messageWidget(`Unknown option: ${unknown.join(", ")}`, "Try 2.47, all, hourly, sanskrit, nobuttons, siva, theme:sage or lang:english.");
} else {
  const verse = await loadVerse(pickRef());
  if (!verse) {
    widget = messageWidget(`Can't load ${options.pinned}`, "This verse isn't built in. Connect to the internet once and it will be saved for offline use.");
  } else {
    widget = isLock ? await lockWidget(verse) : homeWidget(verse);
    const [c, v] = verse.ref.split(".");
    widget.url = `https://www.holy-bhagavad-gita.org/chapter/${c}/verse/${v}`;
  }
}

const next = new Date(now);
if (options.hourly) next.setHours(now.getHours() + 1, 0, 5, 0);
else next.setHours(24, 0, 5, 0);
widget.refreshAfterDate = new Date(Math.min(next.getTime(), now.getTime() + REFRESH_HOURS * 3600000));

if (config.runsInWidget) Script.setWidget(widget);
else await widget.presentLarge();
Script.complete();
