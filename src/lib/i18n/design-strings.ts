export type Locale = "en" | "ur";

export interface DesignDictionary {
  metaTitle: string;
  badgePhase: string;
  title: string;
  subtitle: string;
  tagline: string;
  footerWink: string;
  controls: {
    language: string;
    english: string;
    urdu: string;
    theme: string;
    light: string;
    dark: string;
    liteMode: string;
    liteOn: string;
    liteOff: string;
    connectionNote: string;
  };
  sections: {
    brand: string;
    brandDesc: string;
    palette: string;
    paletteDesc: string;
    typography: string;
    typographyDesc: string;
    ornaments: string;
    ornamentsDesc: string;
    seals: string;
    sealsDesc: string;
    sectors: string;
    sectorsDesc: string;
    components: string;
    componentsDesc: string;
    loaders: string;
  };
  statuses: {
    fulfilled: { label: string; desc: string };
    partially_fulfilled: { label: string; desc: string };
    unfulfilled: { label: string; desc: string };
    unverified: { label: string; desc: string };
  };
  sampleCard: {
    code: string;
    govLabel: string;
    partyName: string;
    partyMonogram: string;
    sector: string;
    summary: string;
    quote: string;
    quotePage: string;
    deadline: string;
    verifiedBy: string;
    primaryBtn: string;
    whatsappBtn: string;
    vagueTag: string;
  };
  milestoneSample: {
    step1Title: string;
    step1Date: string;
    step1Note: string;
    step2Title: string;
    step2Date: string;
    step2Note: string;
  };
  parrotSample: {
    title: string;
    button: string;
    hint: string;
  };
  neutralityNote: string;
}

export const DESIGN_STRINGS: Record<Locale, DesignDictionary> = {
  en: {
    metaTitle: "Design System — manshoor.pk",
    badgePhase: "PHASE 0 • VISUAL SYSTEM REVIEW",
    title: "Truck-Art Civic Design System",
    subtitle:
      "The frame is loud, the panel is calm. Joyful Pakistani truck-art ornament outside; high-contrast ivory panels and neutral, evidence-backed data inside.",
    tagline: "Promises, on the record.",
    footerWink: "Look, but with evidence.",
    controls: {
      language: "Language / زبان",
      english: "English (LTR)",
      urdu: "اردو (RTL)",
      theme: "Surface Mode",
      light: "Day Panel",
      dark: "Night Truck",
      liteMode: "Lite Mode (2G / Save-Data)",
      liteOn: "Lite ON",
      liteOff: "Lite OFF",
      connectionNote: "Auto-activates on Save-Data or slow-2G/2G",
    },
    sections: {
      brand: "1. Wordmark & Neutral Party Badges",
      brandDesc:
        "Placeholder wordmark SVG (ready for commissioned artwork). Political parties are shown solely with name and identically styled monogram badges — never party colours, logos, or election symbols.",
      palette: "2. Colour Tokens & WCAG 2.2 AA Status Palette",
      paletteDesc:
        "Ornament colours carry joy; inside data panels, only the four semantic status colours carry meaning. Partially Fulfilled text uses #8A5300 on light ivory to exceed 4.5:1 contrast.",
      typography: "3. Bilingual Typography Scale",
      typographyDesc:
        "Self-hosted Bungee + Inter (tabular numerals) for English; Gulzar + Noto Nastaliq Urdu (line-height 2.0) loaded strictly for Urdu routes.",
      ornaments: "4. Modular SVG Ornament Library",
      ornamentsDesc:
        "Inline SVGs styled via CSS variables, mirrored cleanly in RTL, and free of all banned symbols (no tiger, cricket bat, arrow, kite, balance scale, book, or lantern).",
      seals: "5. Status Seals (Colour + Motif + Text)",
      sealsDesc:
        "Status is never conveyed by colour alone. Each seal pairs a unique geometric/floral motif with accessible text and an optional <=400ms brush-stroke stamp reveal.",
      sectors: "6. Hand-Painted Sector Icons",
      sectorsDesc:
        "Custom neutral vector icons following strict symbol rules (e.g., school building instead of book, fluted pillar & seal instead of scale).",
      components: "7. Sample Pledge Card, Buttons, Evidence Milestone & Tota Fāl",
      componentsDesc:
        "Minimum 44x44px touch targets, bidirectional <bdi> isolation for codes inside Urdu prose, and Chamak-Patti shimmer on hover/focus.",
      loaders: "8. Truck-Wheel & Jhalar Loading States",
    },
    statuses: {
      fulfilled: {
        label: "Fulfilled",
        desc: "Substantially delivered, backed by >=1 primary official source and >=1 independent source.",
      },
      partially_fulfilled: {
        label: "Partially Fulfilled",
        desc: "Documented concrete action started or part of the stated target achieved.",
      },
      unfulfilled: {
        label: "Unfulfilled",
        desc: "Deadline passed without meaningful delivery, or officially reversed/dropped.",
      },
      unverified: {
        label: "Unverified",
        desc: "Default state until independent two-tier verification is approved.",
      },
    },
    sampleCard: {
      code: "MNS-FED-0042",
      govLabel: "Federal Government",
      partyName: "Sample Party (Neutral)",
      partyMonogram: "SP",
      sector: "Health",
      summary:
        "Upgrade 200 Rural Health Centres into Model RHCs with 24/7 diagnostics across districts.",
      quote:
        "Upgrade 200 RHCs into Model RHCs with integrated screening desks and 24/7 diagnostics.",
      quotePage: "Manifesto p. 32 • Sample Card",
      deadline: "End of term (2029)",
      verifiedBy: "Manshoor Verification Team",
      primaryBtn: "Inspect Evidence Road",
      whatsappBtn: "Share on WhatsApp",
      vagueTag: "Measurable target",
    },
    milestoneSample: {
      step1Title: "Primary Official Source Added",
      step1Date: "14 Oct 2025",
      step1Note: "Budget allocation verified in PSDP document (p. 118).",
      step2Title: "Journalist Checkpoint Approved",
      step2Date: "19 Oct 2025",
      step2Note: "Two-tier verification completed by independent reviewer.",
    },
    parrotSample: {
      title: "Tota Fāl — Let the parrot pick a promise",
      button: "Draw Random Promise",
      hint: "Neutral discovery: picks evenly across Federal & KP.",
    },
    neutralityNote:
      "DEMO SAMPLE ONLY — Fictional placeholder card for Phase 0 visual review. No real pledge status is assigned here.",
  },
  ur: {
    metaTitle: "ڈیزائن سسٹم — منشور ڈاٹ پی کے",
    badgePhase: "مرحلہ 0 • بصری نظام کا جائزہ",
    title: "ٹرک آرٹ شہری ڈیزائن سسٹم",
    subtitle:
      "فریم رنگا رنگ، پینل پُرسکون۔ باہر پاکستانی ٹرک آرٹ کی دلکش سجاوٹ اور اندر سادہ، واضح اور شواہد پر مبنی معلومات۔",
    tagline: "کیا وعدہ کیا، کتنا نبھایا؟", // TODO-UR-REVIEW
    footerWink: "دیکھ مگر ثبوت سے", // TODO-UR-REVIEW
    controls: {
      language: "زبان / Language",
      english: "English (LTR)",
      urdu: "اردو (RTL)",
      theme: "سطح کا انداز",
      light: "روشن پینل",
      dark: "رات کا ٹرک",
      liteMode: "لائٹ موڈ (کم ڈیٹا)",
      liteOn: "لائٹ موڈ آن",
      liteOff: "لائٹ موڈ آف",
      connectionNote: "سست انٹرنیٹ یا Save-Data پر خودکار فعال",
    },
    sections: {
      brand: "1. علامتی لوگو اور غیر جانبدار جماعتی بیج",
      brandDesc:
        "عارضی لوگو (بعد میں ٹرک آرٹسٹ کے فن پارے سے بدلا جا سکتا ہے۔) سیاسی جماعتوں کے لیے صرف نام اور یکساں مونوگرام استعمال ہوتا ہے — کوئی جماعتی رنگ یا انتخابی نشان نہیں۔",
      palette: "2. رنگوں کے ٹوکن اور قابلِ رسائی اسٹیٹس پیلیٹ",
      paletteDesc:
        "سجاوٹ کے رنگ خوشی کے لیے ہیں؛ ڈیٹا پینل میں صرف چار اسٹیٹس رنگ معنی رکھتے ہیں۔ تمام رنگ WCAG AA معیار کے مطابق جانچے گئے ہیں۔",
      typography: "3. دو لسانی ٹائپوگرافی اسکیل",
      typographyDesc:
        "انگریزی کے لیے Bungee اور Inter؛ اردو صفحات کے لیے Gulzar اور Noto Nastaliq Urdu (لائن ہائٹ 2.0)۔",
      ornaments: "4. ماڈیولر ایس وی جی نقش و نگار",
      ornamentsDesc:
        "CSS متغیرات سے مزین ہلکے پھلکے SVG اجزا، RTL میں درست آئینہ سازی، اور تمام ممنوعہ علامات سے مکمل پاک۔",
      seals: "5. تصدیقی مہریں (رنگ + شکل + متن)",
      sealsDesc:
        "اسٹیٹس صرف رنگ سے ظاہر نہیں ہوتا بلکہ ہر مہر میں منفرد پھول یا زنجیر کی علامت اور واضح عبارت شامل ہے۔",
      sectors: "6. شعبوں کے ہاتھ سے بنے آئیکن",
      sectorsDesc:
        "غیر جانبدار ویکٹر آئیکن جو تمام انتخابی علامات کی پابندیوں کے مطابق تیار کیے گئے ہیں۔",
      components: "7. نمونہ وعدہ کارڈ، بٹن، شواہد کا سنگِ میل اور طوطا فال",
      componentsDesc:
        "کم از کم 44x44 پکسل ٹچ بٹن، اردو جملوں میں انگریزی کوڈز کی درست سمت، اور چمک پٹی جھلک۔",
      loaders: "8. ٹرک پہیہ اور جھالر لوڈنگ اسٹیٹس",
    },
    statuses: {
      fulfilled: {
        label: "پورا ہوا", // TODO-UR-REVIEW
        desc: "بنیادی سرکاری ذریعے اور کم از کم ایک آزاد ذریعے سے مکمل عملدرآمد کی تصدیق۔",
      },
      partially_fulfilled: {
        label: "جزوی طور پر پورا", // TODO-UR-REVIEW
        desc: "دستاویزی عملی پیش رفت شروع ہو چکی ہے یا ہدف کا کچھ حصہ پورا ہوا۔",
      },
      unfulfilled: {
        label: "پورا نہیں ہوا", // TODO-UR-REVIEW
        desc: "مقررہ مدت گزرنے کے باوجود عمل نہ ہوا یا وعدہ باضابطہ واپس لے لیا گیا۔",
      },
      unverified: {
        label: "غیر تصدیق شدہ", // TODO-UR-REVIEW
        desc: "دو سطحی آزاد تصدیق مکمل ہونے تک بنیادی اور دیانتدارانہ حیثیت۔",
      },
    },
    sampleCard: {
      code: "MNS-FED-0042",
      govLabel: "وفاقی حکومت",
      partyName: "نمونہ جماعت (غیر جانبدار)",
      partyMonogram: "SP",
      sector: "صحت",
      summary:
        "ملک بھر میں 200 دیہی مراکزِ صحت کو 24/7 تشخیصی سہولیات کے ساتھ ماڈل مراکز میں تبدیل کرنا۔", // TODO-UR-REVIEW
      quote:
        "Upgrade 200 RHCs into Model RHCs with integrated screening desks and 24/7 diagnostics.",
      quotePage: "منشور صفحہ 32 • نمونہ کارڈ",
      deadline: "مدت کے اختتام تک (2029)",
      verifiedBy: "منشور تصدیقی ٹیم",
      primaryBtn: "شواہد کی سڑک دیکھیں",
      whatsappBtn: "واٹس ایپ پر شیئر کریں",
      vagueTag: "قابلِ پیمائش ہدف",
    },
    milestoneSample: {
      step1Title: "بنیادی سرکاری دستاویز شامل",
      step1Date: "14 اکتوبر 2025",
      step1Note: "ترقیاتی بجٹ دستاویز (صفحہ 118) سے رقم کی تصدیق۔",
      step2Title: "صحافی کی حتمی منظوری",
      step2Date: "19 اکتوبر 2025",
      step2Note: "آزاد ریویوئر نے شواہد کی دو سطحی جانچ مکمل کی۔",
    },
    parrotSample: {
      title: "طوطا فال — طوطے سے ایک وعدہ چنوائیں",
      button: "نیا وعدہ نکالیں",
      hint: "غیر جانبدار دریافت: وفاق اور خیبر پختونخوا سے یکساں انتخاب۔",
    },
    neutralityNote:
      "صرف ڈیزائن کا نمونہ — مرحلہ 0 کے بصری جائزے کے لیے فرضی کارڈ۔ یہاں کوئی حقیقی حیثیت تفویض نہیں کی گئی۔",
  },
};
