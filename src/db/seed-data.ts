import { DEFAULT_STATUS_RULES } from "@/lib/workflow";

export const SEED_PARTIES = [
  {
    id: "pmln",
    nameEn: "Pakistan Muslim League (Nawaz)",
    nameUr: "پاکستان مسلم لیگ (ن)",
    shortName: "PML-N",
    monogram: "PML-N",
  },
  {
    id: "pti",
    nameEn: "Pakistan Tehreek-e-Insaf",
    nameUr: "پاکستان تحریکِ انصاف",
    shortName: "PTI",
    monogram: "PTI",
  },
] as const;

export const SEED_GOVERNMENTS = [
  {
    id: "federal",
    nameEn: "Federal Government",
    nameUr: "وفاقی حکومت",
    level: "federal",
    rulingPartyIds: ["pmln"],
    termStart: "2024-03-04",
    termEnd: "2029-03-04",
    inScope: true,
  },
  {
    id: "kp",
    nameEn: "Khyber Pakhtunkhwa Government",
    nameUr: "حکومتِ خیبر پختونخوا",
    level: "provincial",
    rulingPartyIds: ["pti"],
    termStart: "2024-03-02",
    termEnd: "2029-03-02",
    inScope: true,
  },
  {
    id: "punjab",
    nameEn: "Punjab Government",
    nameUr: "حکومتِ پنجاب",
    level: "provincial",
    rulingPartyIds: ["pmln"],
    termStart: "2024-02-26",
    termEnd: "2029-02-26",
    inScope: false,
  },
] as const;

export const SEED_MANIFESTOS = [
  {
    id: "pmln-2024",
    partyId: "pmln",
    electionYear: 2024,
    titleEn: "PML-N Manifesto 2024",
    titleUr: "پاکستان مسلم لیگ (ن) منشور 2024",
    language: "en",
    officialSourceUrl: null,
    archivedUrl: null,
    fileKey: "pmln-2024.pdf",
    pageCount: 51,
  },
  {
    id: "pti-2024",
    partyId: "pti",
    electionYear: 2024,
    titleEn: "PTI Manifesto 2024",
    titleUr: "پاکستان تحریکِ انصاف منشور 2024",
    language: "bilingual",
    officialSourceUrl: null,
    archivedUrl: null,
    fileKey: "pti-2024.pdf",
    pageCount: null,
  },
] as const;

export const SEED_SECTORS = [
  { id: "economy", nameEn: "Economy & Fiscal", nameUr: "معیشت اور مالیات", iconKey: "infrastructure", sortOrder: 1 },
  { id: "employment", nameEn: "Employment & Labour", nameUr: "روزگار اور محنت", iconKey: "youth", sortOrder: 2 },
  { id: "health", nameEn: "Health", nameUr: "صحت", iconKey: "health", sortOrder: 3 },
  { id: "education", nameEn: "Education", nameUr: "تعلیم", iconKey: "education", sortOrder: 4 },
  { id: "energy", nameEn: "Energy & Power", nameUr: "توانائی اور بجلی", iconKey: "energy", sortOrder: 5 },
  { id: "water", nameEn: "Water & Climate", nameUr: "پانی اور موسمیات", iconKey: "water", sortOrder: 6 },
  { id: "agriculture", nameEn: "Agriculture & Food", nameUr: "زراعت اور خوراک", iconKey: "agriculture", sortOrder: 7 },
  { id: "infrastructure", nameEn: "Infrastructure & Transport", nameUr: "انفراسٹرکچر اور ٹرانسپورٹ", iconKey: "infrastructure", sortOrder: 8 },
  { id: "housing", nameEn: "Housing & Urban", nameUr: "رہائش اور شہری ترقی", iconKey: "housing", sortOrder: 9 },
  { id: "digital", nameEn: "Digital & Technology", nameUr: "ڈیجیٹل اور ٹیکنالوجی", iconKey: "digital", sortOrder: 10 },
  { id: "governance", nameEn: "Governance & Accountability", nameUr: "گورننس اور احتساب", iconKey: "justice", sortOrder: 11 },
  { id: "justice", nameEn: "Justice & Rule of Law", nameUr: "انصاف اور قانون کی حکمرانی", iconKey: "justice", sortOrder: 12 },
  { id: "security", nameEn: "Security", nameUr: "سلامتی اور امن", iconKey: "justice", sortOrder: 13 },
  { id: "social_protection", nameEn: "Social Protection", nameUr: "سماجی تحفظ", iconKey: "housing", sortOrder: 14 },
  { id: "women", nameEn: "Women & Gender", nameUr: "خواتین اور صنفی مساوات", iconKey: "women", sortOrder: 15 },
  { id: "youth", nameEn: "Youth & Sports", nameUr: "نوجوان اور کھیل", iconKey: "youth", sortOrder: 16 },
  { id: "minorities", nameEn: "Minorities & Human Rights", nameUr: "اقلیتیں اور انسانی حقوق", iconKey: "women", sortOrder: 17 },
  { id: "merged_districts", nameEn: "Merged Districts (ex-FATA)", nameUr: "ضم شدہ اضلاع", iconKey: "merged_districts", sortOrder: 18 },
  { id: "local_government", nameEn: "Local Government", nameUr: "مقامی حکومتیں", iconKey: "housing", sortOrder: 19 },
  { id: "foreign_policy", nameEn: "Foreign Policy", nameUr: "خارجہ پالیسی", iconKey: "infrastructure", sortOrder: 20 },
  { id: "culture", nameEn: "Culture & Heritage", nameUr: "ثقافت اور ورثہ", iconKey: "housing", sortOrder: 21 },
  { id: "other", nameEn: "Other", nameUr: "دیگر", iconKey: "digital", sortOrder: 22 },
] as const;

export const DEFAULT_SETTINGS = [
  { key: "launch_enabled", value: { enabled: false } },
  { key: "funder_ack_enabled", value: { enabled: false, text_en: "", text_ur: "" } },
  { key: "numeral_style", value: { style: "western" } },
  { key: "whatsapp_channel_url", value: { url: "https://whatsapp.com/channel/PLACEHOLDER" } },
  { key: "status_rules", value: DEFAULT_STATUS_RULES },
  {
    key: "methodology_content",
    value: {
      draft: true,
      note: "DRAFT — awaiting confirmation from The Enlight Lab.",
      statuses: {
        fulfilled: {
          en: "The commitment has been substantially delivered as stated, supported by at least one primary official source and one independent source.",
          ur: "پورا ہوا — بنیادی سرکاری ذریعے اور کم از کم ایک آزاد ذریعے سے عملدرآمد کی تصدیق۔ (TODO-UR-REVIEW)",
        },
        partially_fulfilled: {
          en: "Documented, concrete action towards the commitment (e.g., budget allocated and implementation started, or part of the target met).",
          ur: "جزوی طور پر پورا — وعدے کی جانب دستاویزی عملی پیش رفت شروع ہو چکی ہے۔ (TODO-UR-REVIEW)",
        },
        unfulfilled: {
          en: "Deadline passed without meaningful delivery, or the commitment was officially dropped or reversed.",
          ur: "پورا نہیں ہوا — مقررہ مدت گزرنے کے باوجود عمل نہ ہوا یا وعدہ واپس لے لیا گیا۔ (TODO-UR-REVIEW)",
        },
        unverified: {
          en: "Not enough public evidence yet to rate. This is an honest default, not a failure.",
          ur: "غیر تصدیق شدہ — ابھی درجہ بندی کے لیے کافی عوامی شواہد موجود نہیں ہیں۔ (TODO-UR-REVIEW)",
        },
      },
    },
  },
] as const;
