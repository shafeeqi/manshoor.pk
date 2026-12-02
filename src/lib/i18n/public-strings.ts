import type { PublicStatus } from "@/lib/workflow";

export type Locale = "en" | "ur";

export function formatNumber(
  value: number | string,
  locale: Locale,
  numeralStyle: "western" | "urdu" = "western"
): string {
  const str = String(value);
  if (locale === "ur" && numeralStyle === "urdu") {
    const urduDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    return str.replace(/\d/g, (d) => urduDigits[Number(d)] ?? d);
  }
  return str;
}

const URDU_MONTHS = [
  "جنوری",
  "فروری",
  "مارچ",
  "اپریل",
  "مئی",
  "جون",
  "جولائی",
  "اگست",
  "ستمبر",
  "اکتوبر",
  "نومبر",
  "دسمبر",
];

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDateLocalized(
  isoDate: string | null,
  locale: Locale
): string {
  if (!isoDate) return locale === "ur" ? "ابھی جائزہ باقی ہے" : "Pending review";
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  const day = d.getUTCDate();
  const month = d.getUTCMonth();
  const year = d.getUTCFullYear();
  if (locale === "ur") {
    return `${day} ${URDU_MONTHS[month]} ${year}`;
  }
  return `${day} ${EN_MONTHS[month]} ${year}`;
}

export const PUBLIC_STRINGS = {
  en: {
    siteName: "manshoor.pk",
    orgName: "The Enlight Lab",
    tagline: "Promises, on the record.",
    footerWink: "Look, but with evidence.",
    skipToContent: "Skip to main content",
    demoBanner:
      "Phase 2 Preview: PML-N 2024 pledges are extracted verbatim from the manifesto (strictly Unverified); KP & verified examples marked [DEMO] are fictional placeholders until PTI 2024 PDF & field verification are loaded.",
    nav: {
      home: "Home",
      pledges: "Explore",
      federal: "Federal",
      kp: "KP",
      compare: "Compare",
      methodology: "Methodology",
      data: "Open Data",
      submit: "Submit Tip",
      about: "About",
    },
    modes: {
      nightTruck: "Night Truck",
      dayPanel: "Day Panel",
      liteOn: "Lite ON",
      liteOff: "Lite OFF",
      switchLang: "اردو",
    },
    statuses: {
      fulfilled: "Fulfilled",
      partially_fulfilled: "Partially Fulfilled",
      unfulfilled: "Unfulfilled",
      unverified: "Unverified",
    } as Record<PublicStatus, string>,
    home: {
      heroBadge: "2024 ELECTION LEDGER • FEDERAL & KP",
      heroSub:
        "Tracking governing responsibility across parties on identical evidence rules — never party loyalty.",
      exploreCta: "Explore All Pledges",
      methodCta: "How Verification Works",
      meterTitle: "The Promise Meter",
      meterSub: "Equal visual weight for Federal (PML-N-led) and KP (PTI-led) responsibilities.",
      recentlyStamped: "Recently Stamped",
      recentlyStampedSub: "Latest approved updates backed by dated sources.",
      sectorsTitle: "What Matters to You?",
      sectorsSub: "Jump directly to promises affecting daily life across Pakistan.",
      howTitle: "How manshoor.pk Works",
      steps: [
        {
          title: "1. Extract Verbatim",
          body: "Research consultants extract discrete promises from official manifestos with exact page citations.",
        },
        {
          title: "2. Two-Tier Verification",
          body: "Civic Innovators gather dated sources and propose a status; independent Journalists must approve before publication.",
        },
        {
          title: "3. Open Public Ledger",
          body: "Every status links to archived evidence, append-only history, and downloadable open data.",
        },
      ],
      totafalTitle: "Tota Fāl — Let the Parrot Pick a Promise",
      totafalHint: "Draws evenly across Federal and KP records.",
      totafalBtn: "Draw Another Promise",
      whatsappTitle: "Follow Updates on WhatsApp",
      whatsappBody: "Get weekly bilingual digests of newly verified pledges.",
      whatsappCta: "Join WhatsApp Channel",
      trustLinks: {
        methodology: "Methodology",
        corrections: "Corrections Log",
        openData: "Open Data & API",
      },
    },
    explore: {
      title: "Explore Pledges",
      subtitle: "Search in English or Urdu. Filters stay in the URL so any view can be shared.",
      searchPlaceholder: "Search promises, codes (MNS-FED-0001), or Urdu text...",
      applyFilters: "Apply Filters",
      clearFilters: "Reset",
      resultsLabel: "matching pledges",
      gridView: "Grid",
      listView: "List",
      emptyTitle: "No pledges matched those filters",
      emptyBody: "Try clearing one or more filters or searching broader keywords.",
      vagueBadge: "Vague promise",
      priorityBadge: "Priority group",
      filters: {
        status: "Status",
        government: "Government",
        party: "Party",
        sector: "Sector",
        measurability: "Measurability",
        deadline: "Deadline",
        sort: "Sort by",
        all: "All",
        measurableOnly: "Measurable only",
        vagueOnly: "Vague promises",
        overdue: "Overdue (pre-2026)",
        thisYear: "Due 2026",
        later: "2027–2029",
        sortNewest: "Newest update",
        sortDeadline: "Nearest deadline",
        sortSector: "Sector",
        sortCode: "Pledge code",
      },
    },
    detail: {
      backToExplore: "Back to Explore",
      verbatimHeading: "Verbatim Manifesto Quote",
      summaryHeading: "Plain-Language Summary",
      toggleOtherLang: "View summary in Urdu",
      evidenceRoadTitle: "The Evidence Road",
      evidenceRoadSub: "From manifesto commitment to dated sources and independent review.",
      startMile: "Manifesto Promise Recorded",
      noEvidenceYet: "No verified evidence attached yet — pledge remains Unverified.",
      checkpointTitle: "Journalist Checkpoint",
      currentStandTitle: "Where the Truck Stands Now",
      lastReviewed: "Last reviewed",
      verifiedBy: "Verified by",
      deadlineLabel: "Deadline",
      budgetLabel: "Stated budget",
      vagueExplain: "Why this is labelled vague:",
      shareWhatsapp: "Share on WhatsApp",
      reportError: "Submit Evidence / Report Error",
      relatedTitle: "Related Pledges in This Sector",
      correctionsTitle: "Corrections History",
    },
    scorecard: {
      pledgesTracked: "Pledges tracked",
      sectorBreakdown: "Sector Breakdown",
      sectorTableTitle: "Accessible Sector Data Table",
      tollPlazaTitle: "Deadline Road & Toll Plaza",
      tollPlazaSub: "Overdue items queue at the Toll Plaza; upcoming deadlines line the highway ahead.",
      overdueLane: "Toll Plaza Queue (Overdue)",
      recentUpdates: "Most Recently Updated",
      tableHeaders: {
        sector: "Sector",
        total: "Total",
        fulfilled: "Fulfilled",
        partial: "Partial",
        unfulfilled: "Unfulfilled",
        unverified: "Unverified",
      },
    },
    compare: {
      title: "Compare Governing Responsibilities",
      subtitle: "Federal (PML-N-led) vs. Khyber Pakhtunkhwa (PTI-led) across identical sectors and criteria.",
      neutralNote: "Neutral framing: each party is checked only where it holds executive power.",
    },
    notFound: {
      urduHeading: "آگے راستہ بند ہے",
      title: "Road closed ahead (404)",
      body: "The promise or page you looked for is not at this milestone.",
      backBtn: "Return to All Pledges",
    },
  },
  ur: {
    siteName: "منشور ڈاٹ پی کے",
    orgName: "دی اینلائٹ لیب",
    tagline: "کیا وعدہ کیا، کتنا نبھایا؟", // TODO-UR-REVIEW
    footerWink: "دیکھ مگر ثبوت سے", // TODO-UR-REVIEW
    skipToContent: "اصل مواد پر جائیں",
    demoBanner:
      "مرحلہ 2 پیش نظارہ: مسلم لیگ (ن) 2024 کے وعدے اصل منشور سے لفظ بہ لفظ شامل ہیں (حیثیت: غیر تصدیق شدہ)؛ [ڈیمو] نشان زد خیبر پختونخوا اور تصدیق شدہ مثالیں فرضی نمونے ہیں۔", // TODO-UR-REVIEW
    nav: {
      home: "صفحہ اول",
      pledges: "وعدے دیکھیں",
      federal: "وفاق",
      kp: "خیبر پختونخوا",
      compare: "موازنہ",
      methodology: "طریقہ کار",
      data: "اوپن ڈیٹا",
      submit: "ثبوت بھیجیں",
      about: "تعارف",
    },
    modes: {
      nightTruck: "رات کا ٹرک",
      dayPanel: "روشن پینل",
      liteOn: "لائٹ موڈ آن",
      liteOff: "لائٹ موڈ آف",
      switchLang: "English",
    },
    statuses: {
      fulfilled: "پورا ہوا", // TODO-UR-REVIEW
      partially_fulfilled: "جزوی طور پر پورا", // TODO-UR-REVIEW
      unfulfilled: "پورا نہیں ہوا", // TODO-UR-REVIEW
      unverified: "غیر تصدیق شدہ", // TODO-UR-REVIEW
    } as Record<PublicStatus, string>,
    home: {
      heroBadge: "انتخابی منشور 2024 • وفاق اور خیبر پختونخوا",
      heroSub:
        "جماعتی وفاداری کے بجائے حکومتی ذمہ داری کی یکساں اور شواہد پر مبنی جانچ۔", // TODO-UR-REVIEW
      exploreCta: "تمام وعدے دیکھیں",
      methodCta: "تصدیق کا طریقہ کار",
      meterTitle: "وعدہ میٹر",
      meterSub: "وفاقی اور خیبر پختونخوا حکومتوں کے لیے یکساں وزن اور معیار۔",
      recentlyStamped: "حالیہ تصدیق شدہ وعدے",
      recentlyStampedSub: "تاریخ اور مستند حوالوں کے ساتھ تازہ ترین تبدیلیاں۔",
      sectorsTitle: "آپ کے لیے کیا اہم ہے؟",
      sectorsSub: "روزمرہ زندگی سے جڑے شعبوں کے وعدے دیکھیں۔",
      howTitle: "منشور ڈاٹ پی کے کیسے کام کرتا ہے",
      steps: [
        {
          title: "1. اصل عبارت کا اندراج",
          body: "تحقیقی ماہرین سرکاری منشور سے صفحہ نمبر اور لفظ بہ لفظ عبارت درج کرتے ہیں۔",
        },
        {
          title: "2. دو سطحی تصدیق",
          body: "سِوک انوویٹرز شواہد جمع کر کے حیثیت تجویز کرتے ہیں؛ آزاد صحافی کی منظوری کے بغیر کچھ شائع نہیں ہوتا۔",
        },
        {
          title: "3. کھلا عوامی ریکارڈ",
          body: "ہر اسٹیٹس کے ساتھ محفوظ شواہد، تبدیلیوں کی تاریخ اور ڈاؤن لوڈ کے قابل ڈیٹا موجود ہوتا ہے۔",
        },
      ],
      totafalTitle: "طوطا فال — طوطے سے ایک وعدہ چنوائیں",
      totafalHint: "وفاق اور خیبر پختونخوا سے غیر جانبدار انتخاب۔",
      totafalBtn: "ایک اور وعدہ نکالیں",
      whatsappTitle: "واٹس ایپ چینل پر اپڈیٹس پائیں",
      whatsappBody: "تازہ تصدیق شدہ وعدوں کا ہفتہ وار خلاصہ حاصل کریں۔",
      whatsappCta: "واٹس ایپ چینل جوائن کریں",
      trustLinks: {
        methodology: "طریقہ کار",
        corrections: "تصحیح لاگ",
        openData: "اوپن ڈیٹا اور API",
      },
    },
    explore: {
      title: "وعدے تلاش کریں",
      subtitle: "انگریزی یا اردو میں تلاش کریں۔ فلٹرز URL میں محفوظ رہتے ہیں تاکہ لنک شیئر کیا جا سکے۔",
      searchPlaceholder: "وعدہ، کوڈ (MNS-FED-0001) یا اردو الفاظ لکھیں...",
      applyFilters: "فلٹر لگائیں",
      clearFilters: "صاف کریں",
      resultsLabel: "متعلقہ وعدے",
      gridView: "کارڈز",
      listView: "فہرست",
      emptyTitle: "ان فلٹرز سے کوئی وعدہ نہیں ملا",
      emptyBody: "براہِ کرم کوئی فلٹر ہٹائیں یا مختلف الفاظ سے تلاش کریں۔",
      vagueBadge: "غیر واضح ہدف",
      priorityBadge: "ترجیحی گروپ",
      filters: {
        status: "حیثیت",
        government: "حکومت",
        party: "جماعت",
        sector: "شعبہ",
        measurability: "پیمائش",
        deadline: "مدت",
        sort: "ترتیب",
        all: "تمام",
        measurableOnly: "قابلِ پیمائش",
        vagueOnly: "غیر واضح وعدے",
        overdue: "مدت گزر چکی (قبل 2026)",
        thisYear: "2026 تک",
        later: "2027–2029",
        sortNewest: "تازہ ترین",
        sortDeadline: "قریب ترین مدت",
        sortSector: "شعبہ",
        sortCode: "وعدہ کوڈ",
      },
    },
    detail: {
      backToExplore: "فہرست پر واپس جائیں",
      verbatimHeading: "منشور کی اصل عبارت",
      summaryHeading: "سادہ خلاصہ",
      toggleOtherLang: "انگریزی خلاصہ دیکھیں",
      evidenceRoadTitle: "شواہد کی سڑک",
      evidenceRoadSub: "منشور کے وعدے سے لے کر مستند ذرائع اور آزاد صحافتی منظوری تک۔",
      startMile: "منشور کا وعدہ درج ہوا",
      noEvidenceYet: "ابھی تک تصدیق شدہ شواہد شامل نہیں — حیثیت غیر تصدیق شدہ ہے۔",
      checkpointTitle: "صحافی کی جانچ پڑتال",
      currentStandTitle: "موجودہ حیثیت",
      lastReviewed: "آخری جائزہ",
      verifiedBy: "تصدیق کنندہ",
      deadlineLabel: "مقررہ مدت",
      budgetLabel: "بیان کردہ بجٹ",
      vagueExplain: "غیر واضح قرار دینے کی وجہ:",
      shareWhatsapp: "واٹس ایپ پر شیئر کریں",
      reportError: "ثبوت بھیجیں / غلطی کی نشاندہی",
      relatedTitle: "اس شعبے کے دیگر وعدے",
      correctionsTitle: "تصحیح کا ریکارڈ",
    },
    scorecard: {
      pledgesTracked: "زیرِ نگرانی وعدے",
      sectorBreakdown: "شعبہ وار تفصیل",
      sectorTableTitle: "قابلِ رسائی شعبہ وار ڈیٹا ٹیبل",
      tollPlazaTitle: "مدت کی سڑک اور ٹول پلازہ",
      tollPlazaSub: "تاخیر کا شکار وعدے ٹول پلازہ پر کھڑے ہیں؛ آئندہ اہداف آگے کی شاہراہ پر ہیں۔",
      overdueLane: "ٹول پلازہ قطار (مدت گزر چکی)",
      recentUpdates: "حالیہ اپڈیٹس",
      tableHeaders: {
        sector: "شعبہ",
        total: "کل",
        fulfilled: "پورا ہوا",
        partial: "جزوی",
        unfulfilled: "نہیں ہوا",
        unverified: "غیر تصدیق شدہ",
      },
    },
    compare: {
      title: "حکومتی ذمہ داریوں کا موازنہ",
      subtitle: "وفاق اور خیبر پختونخوا حکومتوں کا یکساں شعبوں اور یکساں معیار پر تقابلی جائزہ۔",
      neutralNote: "غیر جانبدار اصول: ہر جماعت کا جائزہ صرف اسی سطح پر لیا جاتا ہے جہاں وہ برسرِ اقتدار ہے۔",
    },
    notFound: {
      urduHeading: "آگے راستہ بند ہے",
      title: "آگے راستہ بند ہے (404)",
      body: "آپ جس وعدے یا صفحے کو تلاش کر رہے ہیں وہ اس سنگِ میل پر موجود نہیں۔",
      backBtn: "تمام وعدوں پر واپس جائیں",
    },
  },
} as const;
